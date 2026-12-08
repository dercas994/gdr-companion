import { useState, type ReactNode } from 'react'
import { packCount, packText, parsePack, type PackItem } from '../lib/pack'
import { GearGlyph, itemKind } from './GearArt'
import { Sheet, useToast } from './ui'

type Gold = { handfuls: number; bags: number; chests: number }
const GOLD: [keyof Gold, string][] = [['handfuls', 'Manciate'], ['bags', 'Sacchi'], ['chests', 'Forzieri']]

/** Lo zaino chiuso nella scheda: si apre (con l'animazione) e mostra il contenuto in un pannello. */
export function Backpack({ text, gold, canEdit, onText, onGold, extra, extraCount = 0, addButtons }: {
  text: string; gold: Gold; canEdit: boolean
  onText: (t: string) => void; onGold: (g: Gold) => void
  /** oggetti homebrew (carte) da mostrare dentro lo zaino */
  extra?: ReactNode; extraCount?: number; addButtons?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [opening, setOpening] = useState(false)
  const items = parsePack(text)
  const n = packCount(items) + extraCount
  const coins = gold.handfuls + gold.bags * 10 + gold.chests * 100
  function show() { setOpening(true); setTimeout(() => { setOpen(true); setOpening(false) }, 380) }
  return (
    <>
      <button type="button" className={`pack-btn ${opening ? 'opening' : ''}`} onClick={show} aria-haspopup="dialog">
        <PackArt />
        <span className="pack-sum">
          <b>Zaino</b>
          <span>{n ? `${n} ${n === 1 ? 'oggetto' : 'oggetti'}` : 'vuoto'}{coins ? `, ${goldLine(gold)}` : ''}</span>
        </span>
        <span className="pack-open" aria-hidden="true">Apri</span>
      </button>
      {open && <PackSheet items={items} gold={gold} canEdit={canEdit} onClose={() => setOpen(false)}
        onItems={l => onText(packText(l))} onGold={onGold} extra={extra} addButtons={addButtons} />}
    </>
  )
}

const ONE: Record<keyof Gold, string> = { handfuls: 'manciata', bags: 'sacco', chests: 'forziere' }
const goldLine = (g: Gold) => GOLD.filter(([k]) => g[k]).map(([k, l]) => `${g[k]} ${g[k] === 1 ? ONE[k] : l.toLowerCase()}`).join(', ')

function PackSheet({ items, gold, canEdit, onClose, onItems, onGold, extra, addButtons }: {
  items: PackItem[]; gold: Gold; canEdit: boolean; onClose: () => void
  onItems: (l: PackItem[]) => void; onGold: (g: Gold) => void; extra?: ReactNode; addButtons?: ReactNode
}) {
  const toast = useToast()
  const [list, setList] = useState(items)
  const [name, setName] = useState('')
  const [qty, setQty] = useState(1)
  const [editing, setEditing] = useState<number | null>(null)
  const commit = (l: PackItem[]) => { setList(l); onItems(l) }
  function change(i: number, p: Partial<PackItem>) { commit(list.map((x, j) => (j === i ? { ...x, ...p } : x))) }
  function use(i: number) {
    const it = list[i]
    if (it.qty > 1) { change(i, { qty: it.qty - 1 }); return }
    const before = list
    commit(list.filter((_, j) => j !== i))
    toast({ text: <>{it.name}: finito <button type="button" className="toast-undo" onClick={() => commit(before)}>Annulla</button></> })
  }
  function add() {
    const t = name.trim()
    if (!t) return
    const same = list.findIndex(x => x.name.toLowerCase() === t.toLowerCase())
    if (same >= 0) change(same, { qty: list[same].qty + qty })
    else commit([...list, { qty, name: t.charAt(0).toUpperCase() + t.slice(1), note: '' }])
    setName(''); setQty(1)
  }
  return (
    <Sheet open onClose={onClose} title="Zaino">
      <div className="pack-gold">
        {GOLD.map(([k, l]) => (
          <div key={k} className={`pg g-${k}`}>
            <span className="gold-ico" aria-hidden="true" />
            <span className="pg-l">{l}</span>
            {canEdit
              ? <span className="pg-step"><button type="button" aria-label={`Meno ${l}`} onClick={() => onGold({ ...gold, [k]: Math.max(0, gold[k] - 1) })}>−</button><b>{gold[k]}</b><button type="button" aria-label={`Più ${l}`} onClick={() => onGold({ ...gold, [k]: Math.min(10, gold[k] + 1) })}>+</button></span>
              : <b>{gold[k]}</b>}
          </div>
        ))}
      </div>

      {list.length === 0 && !extra && <p className="empty">Lo zaino è vuoto.</p>}
      <ul className="pack-list">
        {list.map((it, i) => (
          <li key={i} className={editing === i ? 'editing' : ''}>
            <GearGlyph kind={itemKind(it.name)} />
            {editing === i && canEdit
              ? <span className="pack-edit">
                  <input value={it.name} aria-label="Nome" autoFocus onChange={e => setList(list.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} onBlur={() => onItems(list)} />
                  <input value={it.note} placeholder="Nota (effetto, da dove viene…)" aria-label="Nota" onChange={e => setList(list.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)))} onBlur={() => onItems(list)} />
                  <button type="button" className="btn btn-ghost small" onClick={() => { onItems(list); setEditing(null) }}>Fatto</button>
                </span>
              : <button type="button" className="pack-name" disabled={!canEdit} onClick={() => setEditing(i)}>
                  <b>{it.name}</b>{it.note && <small>{it.note}</small>}
                </button>}
            <span className="pack-qty">
              {canEdit && <button type="button" aria-label={`Usa ${it.name}`} title="Usa o togli uno" onClick={() => use(i)}>−</button>}
              <b aria-label={`Quantità ${it.qty}`}>{it.qty}</b>
              {canEdit && <button type="button" aria-label={`Aggiungi ${it.name}`} onClick={() => change(i, { qty: Math.min(999, it.qty + 1) })}>+</button>}
            </span>
          </li>
        ))}
      </ul>

      {canEdit && (
        <form className="pack-add" onSubmit={e => { e.preventDefault(); add() }}>
          <input type="number" min={1} max={999} value={qty} aria-label="Quantità" onChange={e => setQty(Math.max(1, Math.min(999, +e.target.value || 1)))} />
          <input value={name} placeholder="Aggiungi un oggetto: pozione di cura, corda…" aria-label="Nuovo oggetto" onChange={e => setName(e.target.value)} />
          <button className="btn btn-primary small" disabled={!name.trim()}>Metti</button>
        </form>
      )}

      {(extra || addButtons) && <>
        <div className="section-head pack-hb-head"><h3>Armi, armature e homebrew</h3>{addButtons}</div>
        {extra}
      </>}
    </Sheet>
  )
}

/** Disegno dello zaino: la patta si solleva quando lo apri. */
function PackArt() {
  return (
    <svg className="pack-art" viewBox="0 0 64 64" aria-hidden="true">
      <path className="strap" d="M22 14 Q22 6 32 6 Q42 6 42 14" />
      <path className="body" d="M14 22 Q14 16 20 16 H44 Q50 16 50 22 V52 Q50 58 44 58 H20 Q14 58 14 52 Z" />
      <path className="pocket" d="M22 40 H42 V50 Q42 53 39 53 H25 Q22 53 22 50 Z" />
      <path className="pocket-line" d="M22 44 H42" />
      <g className="glow"><circle cx="32" cy="24" r="10" /></g>
      <g className="flap">
        <path d="M13 23 Q13 15 21 15 H43 Q51 15 51 23 V31 Q32 38 13 31 Z" />
        <rect className="buckle" x="29" y="30" width="6" height="6" rx="1.2" />
      </g>
    </svg>
  )
}
