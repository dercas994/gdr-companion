/** Lo zaino è salvato come testo (una riga per oggetto) per restare compatibile con il bottino degli scontri. */
export interface PackItem { qty: number; name: string; note: string }

const UNIT = /^(metri|metro|m|cm|km|kg|g|litri|litro|l|giorni|ore|minuti|piedi|braccia)\b/i

/** Divide su virgole fuori dalle parentesi. */
function splitCommas(line: string) {
  const out: string[] = []; let depth = 0, cur = ''
  for (const ch of line) {
    if (ch === '(') depth++
    if (ch === ')') depth = Math.max(0, depth - 1)
    if ((ch === ',' || ch === ';') && depth === 0) { out.push(cur); cur = '' } else cur += ch
  }
  out.push(cur)
  return out.map(s => s.trim()).filter(Boolean)
}

export function parsePack(text: string): PackItem[] {
  const items: PackItem[] = []
  for (const line of (text ?? '').split('\n')) {
    for (const raw of splitCommas(line.replace(/^[-•*]\s*/, ''))) {
      let s = raw, qty = 1, note = ''
      const n = /\(([^)]*)\)\s*$/.exec(s)
      if (n) { note = n[1].trim(); s = s.slice(0, n.index).trim() }
      const m = /^(\d{1,3})\s*[x×]?\s+(.+)$/i.exec(s)
      if (m && !UNIT.test(m[2])) { qty = +m[1]; s = m[2] }
      else s = s.replace(/^(?:(?:una|uno|un)\s+|un['’]\s*)/i, '')
      s = s.charAt(0).toUpperCase() + s.slice(1)
      if (s) items.push({ qty, name: s, note })
    }
  }
  return items
}

export function packText(items: PackItem[]) {
  return items.filter(i => i.name.trim() && i.qty > 0)
    .map(i => `${i.qty > 1 ? `${i.qty} ` : ''}${i.name.trim()}${i.note.trim() ? ` (${i.note.trim()})` : ''}`).join('\n')
}

export const packCount = (items: PackItem[]) => items.reduce((n, i) => n + i.qty, 0)
