/** Menzioni negli appunti: si scrivono come @[Nome] e diventano collegamenti. */
export type Seg = { t: 'text'; s: string } | { t: 'at'; name: string }

const RE = /@\[([^\]\n]{1,120})\]/g

export function splitMentions(text: string): Seg[] {
  const out: Seg[] = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    if (m.index! > last) out.push({ t: 'text', s: text.slice(last, m.index) })
    out.push({ t: 'at', name: m[1].trim() })
    last = m.index! + m[0].length
  }
  if (last < text.length) out.push({ t: 'text', s: text.slice(last) })
  return out
}

export const normName = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim()

/** Il pezzo di menzione che si sta scrivendo prima del cursore ("@Orso" o "@[Orso P"), o null. */
export function typingMention(before: string): { start: number; q: string } | null {
  const m = /(?:^|[\s(“"'])@(\[?)([^\s@\]\n][^@\]\n]{0,40}|)$/.exec(before)
  if (!m) return null
  const q = m[2]
  // senza parentesi quadra la ricerca si ferma al primo spazio: niente popup per una @ lasciata lì
  if (!m[1] && /\s/.test(q)) return null
  return { start: before.length - q.length - m[1].length - 1, q }
}
