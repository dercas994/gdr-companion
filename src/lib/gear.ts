import { getArmor, getWeapon } from './rules'
import type { SheetData } from './types'

export type Slot = 'primary' | 'secondary' | 'armor'
const KEY = { primary: 'primary_weapon_id', secondary: 'secondary_weapon_id', armor: 'armor_id' } as const

/**
 * Mette (o toglie, con id vuoto) un pezzo d'equipaggiamento in uno slot.
 * Quello che c'era finisce nello zaino; un'arma a due mani libera la secondaria (anche lei nello zaino).
 */
export function equipPatch(d: SheetData, slot: Slot, id: string): Partial<SheetData> {
  const invW = [...(d.inventory_weapon_ids ?? [])]
  const invA = [...(d.inventory_armor_ids ?? [])]
  const stash = (x: string | undefined, armor = false) => { if (x && !x.startsWith('hb:') && x !== 'beast') (armor ? invA : invW).push(x) }
  const take = (x: string, armor = false) => { const l = armor ? invA : invW; const i = l.indexOf(x); if (i >= 0) l.splice(i, 1) }
  const out: Partial<SheetData> = {}
  if (slot === 'armor') {
    stash(d.armor_id, true)
    if (id) take(id, true)
    out.armor_id = id
  } else {
    stash(d[KEY[slot]])
    if (id) take(id)
    out[KEY[slot]] = id
    if (slot === 'primary' && id && getWeapon(id, d)?.burden === 'Two-Handed' && d.secondary_weapon_id) {
      stash(d.secondary_weapon_id)
      out.secondary_weapon_id = ''
    }
  }
  out.inventory_weapon_ids = invW
  out.inventory_armor_ids = invA
  return out
}

/** Cosa si può mettere in uno slot: armi e armature nello zaino (del manuale o homebrew). */
export function slotOptions(d: SheetData, slot: Slot) {
  const worn = [d.primary_weapon_id, d.secondary_weapon_id, d.armor_id]
  if (slot === 'armor') {
    const srd = (d.inventory_armor_ids ?? []).map(id => getArmor(id, d)).filter(Boolean)
    const hb = (d.homebrew ?? []).filter(h => h.kind === 'armor' && !worn.includes('hb:' + h.id)).map(h => getArmor('hb:' + h.id, d)).filter(Boolean)
    return [...srd, ...hb].map(a => ({ id: a!.id, name: a!.name, sub: `Armatura ${a!.score}, soglie ${a!.thresholds[0]}/${a!.thresholds[1]}` }))
  }
  const srd = (d.inventory_weapon_ids ?? []).map(id => getWeapon(id, d)).filter(w => w && (w.category ?? 'primary') === slot)
  const hb = (d.homebrew ?? []).filter(h => h.kind === 'weapon' && (h.category ?? 'primary') === slot && !worn.includes('hb:' + h.id)).map(h => getWeapon('hb:' + h.id, d)).filter(Boolean)
  return [...srd, ...hb].map(w => ({ id: w!.id, name: w!.name, sub: `${w!.damage.replace(/\bphy\b/, 'fisico').replace(/\bmag\b/, 'magico')}, ${w!.burden === 'Two-Handed' ? 'due mani' : 'una mano'}` }))
}
