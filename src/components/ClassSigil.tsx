import { DOMAIN_COLOR, getClass } from '../data'

/** Emblemi delle classi, disegnati a tratti (32×32). */
const S: Record<string, JSX.Element> = {
  assassin: <><path d="M20 4 L18.5 9.5 L10 18 L8 16 L16.5 7.5 Z" /><path d="M6 14 L12 20 M9 19 L5 23" /><path d="M27 18 A8 8 0 1 1 18.5 26 A6.5 6.5 0 0 0 27 18 Z" /></>,
  bard: <><path d="M9 6 Q6 14 10 20 Q13 25 16 27 Q19 25 22 20 Q26 14 23 6" /><path d="M9 6 Q16 9 23 6" /><path d="M13 9.5 V23 M16 10 V25 M19 9.5 V23" opacity=".75" /></>,
  brawler: <><path d="M8 12 H22 a3 3 0 0 1 3 3 V19 a7 7 0 0 1 -7 7 H13 a6 6 0 0 1 -6 -6 V13 a1 1 0 0 1 1 -1 Z" /><path d="M12 12 V16.5 M16 12 V16.5 M20 12 V16.5" /><path d="M5 6 L8 9 M16 3 V7 M27 6 L24 9" opacity=".7" /></>,
  druid: <><path d="M16 28 V14" /><path d="M16 22 Q6 22 6 12 Q14 11 16 18 Q18 11 26 12 Q26 22 16 22" /><path d="M11 9 L9 4 M11 9 L7 7 M21 9 L23 4 M21 9 L25 7" /></>,
  guardian: <><path d="M16 3 L27 7 V16 C27 23 22 27 16 29 C10 27 5 23 5 16 V7 Z" /><path d="M5 13 H27" /><path d="M16 13 V29" opacity=".7" /></>,
  ranger: <><path d="M6 6 Q18 8 26 26" /><path d="M6 6 L26 26" opacity=".5" /><path d="M4 22 L22 4 M18 4 H22 V8" /><path d="M8 20 L6 18 M10 18 L8 16" opacity=".7" /></>,
  rogue: <><path d="M4 13 Q16 7 28 13 Q27 20 21 20 Q18 20 16 17 Q14 20 11 20 Q5 20 4 13 Z" /><path d="M9 14 Q11 12.5 13 14 M19 14 Q21 12.5 23 14" /><path d="M16 22 V28 M13 25 H19" opacity=".7" /></>,
  seraph: <><ellipse cx="16" cy="6" rx="5" ry="1.8" /><path d="M16 11 V27" /><path d="M16 14 Q10 8 3 10 Q6 18 16 20 M16 14 Q22 8 29 10 Q26 18 16 20" /></>,
  sorcerer: <><path d="M16 28 C9 28 6 23 7 18 C8 13 13 12 13 7 C16 9 17 12 16.5 15 C18.5 13 19 11 19 9 C24 13 26 18 24 22 C22.5 26 19.5 28 16 28 Z" /><path d="M16 23 a3 3 0 1 0 0.01 0" opacity=".8" /></>,
  warlock: <><path d="M16 4 L28 26 H4 Z" /><path d="M9.5 19 Q16 12 22.5 19 Q16 25 9.5 19 Z" /><circle cx="16" cy="19" r="1.7" /></>,
  warrior: <><path d="M6 4 L22 20 M26 4 L10 20" /><path d="M18 22 L24 16 M8 16 L14 22" /><path d="M20 24 L24 28 M12 24 L8 28" /></>,
  witch: <><path d="M6 18 H26 L24 25 Q16 29 8 25 Z" /><path d="M9 18 Q9 13 13 13 M23 18 Q23 13 19 13" opacity=".7" /><path d="M14 9 Q16 6 14 3 M18 10 Q20 7 18.5 4.5" /><path d="M9 25 L7 29 M23 25 L25 29" /></>,
  wizard: <><path d="M4 9 Q10 7 16 10 Q22 7 28 9 V26 Q22 24 16 27 Q10 24 4 26 Z" /><path d="M16 10 V27" /><path d="M23 13 L24 16 L27 17 L24 18 L23 21 L22 18 L19 17 L22 16 Z" /></>,
}

/** Colori della classe: i due domini. */
export function classColors(id?: string): [string, string] {
  const doms = id ? getClass(id)?.domains ?? [] : []
  return [DOMAIN_COLOR[doms[0]] ?? '#E9B949', DOMAIN_COLOR[doms[1]] ?? DOMAIN_COLOR[doms[0]] ?? '#9A6BE0']
}

export function ClassSigil({ id, size = 24, className = '' }: { id?: string; size?: number; className?: string }) {
  const d = (id && S[id]) || <><path d="M16 4 L26 16 L16 28 L6 16 Z" /><circle cx="16" cy="16" r="3" /></>
  return (
    <svg className={`class-sigil ${className}`} viewBox="0 0 32 32" width={size} height={size} aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
  )
}
