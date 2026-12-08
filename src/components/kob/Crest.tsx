import { GLYPHS, type GearKind } from '../GearArt'

const PAIRS = [['#6B2D3C', '#D9A441'], ['#1F4E5F', '#C9B37E'], ['#3E2A5C', '#8FB8D9'], ['#2F5233', '#E3C565'], ['#5A3A22', '#9FC2A0'], ['#24345C', '#E08E6D']]
const CHARGES: GearKind[] = ['book', 'key', 'wand', 'broom', 'eye', 'crown', 'lantern', 'spark']
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h }

/** Stemma della scuola: colori e simbolo nascono dal nome, così ogni scuola ha il suo. */
export function SchoolCrest({ name, size = 64 }: { name: string; size?: number }) {
  const h = hash(name.trim().toLowerCase() || 'scuola')
  const [a, b] = PAIRS[h % PAIRS.length]
  const charge = CHARGES[(h >> 4) % CHARGES.length]
  const id = `cr${h % 100000}`
  return (
    <svg className="school-crest" viewBox="0 0 64 76" width={size} height={size * 76 / 64} aria-hidden="true">
      <defs>
        <clipPath id={id}><path d="M6 6 H58 V36 C58 54 46 64 32 70 C18 64 6 54 6 36 Z" /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x="0" y="0" width="64" height="76" fill={a} />
        <path d={(h >> 8) % 2 ? 'M0 0 L64 76 H64 V0 Z' : 'M32 0 H64 V76 H32 Z'} fill={b} opacity="0.92" />
        <path d="M0 52 H64" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      </g>
      <path d="M6 6 H58 V36 C58 54 46 64 32 70 C18 64 6 54 6 36 Z" fill="none" stroke="#E9C46A" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="14" fill="rgba(10,8,18,0.55)" stroke="#E9C46A" strokeWidth="1.4" />
      <g transform="translate(20 20) scale(0.75)" fill="none" stroke="#F6E7B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[charge]}</g>
      <path d="M2 62 Q32 54 62 62 L58 70 Q32 63 6 70 Z" fill="#E9C46A" stroke="#7A5A1E" strokeWidth="1" />
      <text x="32" y="66.5" textAnchor="middle" fontSize="6.4" fontFamily="var(--f-display, serif)" fill="#3A2708">{initials(name)}</text>
    </svg>
  )
}

function initials(name: string) {
  const w = name.replace(/^(accademia|scuola|istituto|collegio|liceo)\s+(di|del|della|dei|degli)?\s*/i, '').split(/\s+/).filter(x => x.length > 2)
  return (w.map(x => x[0]).join('').slice(0, 4) || name.slice(0, 3)).toUpperCase().split('').join('·')
}
