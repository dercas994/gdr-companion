/** Disegni per armi e armature: un glifo per famiglia d'arma, la portata a tacche, il danno in grande. */

export type GearKind = 'sword' | 'dagger' | 'axe' | 'hammer' | 'spear' | 'scythe' | 'bow' | 'gun' | 'staff' | 'wand' | 'rune' | 'shield' | 'fist' | 'whip' | 'chakram' | 'wheel' | 'cloak' | 'claw' | 'armor' | 'bag' | 'spark' | 'potion' | 'paw' | 'drop' | 'compass' | 'cog' | 'jar' | 'wisp' | 'map' | 'torch' | 'book' | 'key' | 'eye' | 'cross' | 'lantern' | 'broom' | 'harpoon' | 'knot' | 'crown' | 'horde' | 'banner' | 'figure' | 'mask'

const RULES: [GearKind, RegExp][] = [
  ['wheel', /wheelchair|carrozzina|sedia/i],
  ['shield', /shield|buckler|aegis|scudo|brocchiere|egida|targa|pavese|rotella/i],
  ['cloak', /cloak|mantello/i],
  ['gun', /pistol|rifle|revolver|cannon|arquebus|blunderbuss|serpentine|gunblade|pistola|fucile|archibugio|trombone|cannone|rivoltella/i],
  ['bow', /bow|arbalest|sling|arco|balestra|fionda/i],
  ['scythe', /scythe|falce/i],
  ['harpoon', /harpoon|arpion|fiocina/i],
  ['spear', /spear|lance|pike|halberd|polearm|javelin|corbin|dart|trident|lancia|picca|alabarda|giavellott|dardo|asta/i],
  ['axe', /axe|labrys|hatchet|ascia|accetta|scure/i],
  ['hammer', /hammer|mace|maul|flail|baton|shillelagh|pick|club|martello|mazza|mazzafrusto|piccone|randello|manganello/i],
  ['dagger', /dagger|knife|knives|scalpel|razor|needle|pugnale|coltell|bisturi|rasoio|ago/i],
  ['fist', /gauntlet|knuckle|gloves|grappler|vambrace|guant|tirapugni|bracciale/i],
  ['claw', /claw|talon|artigl/i],
  ['whip', /whip|rope|chain|wire|tendril|frusta|corda|catena|filo|viticcio/i],
  ['chakram', /chakram|fan|star|bladeshards|ventaglio|stella/i],
  ['wand', /wand|scepter|bacchetta|scettro/i],
  ['staff', /staff|bastone|verga/i],
  ['rune', /rune|ring|gem|orb|shard|bangle|lute|focus|anell|gemma|sfera|scheggia|liuto/i],
  ['sword', /sword|blade|saber|sabre|katana|rapier|estoc|scimitar|cutlass|falchion|zweih|edge|spada|lama|sciabola|stocco|scimitarra/i],
]

/** Oggetto generico dello zaino: pozione, borsa o simile. */
export function itemKind(name: string): GearKind {
  const t: [GearKind, RegExp][] = [
    ['potion', /pozion|pozz|elisir|tonic|fiala|potion|filtro|unguento|boccett|liquore|veleno|antidoto/i],
    ['mask', /maschera|cappuccio|velo/i],
    ['torch', /torcia|fiaccola|candel|fiammifer/i],
    ['lantern', /lanterna|lume/i],
    ['book', /libro|diario|tomo|quaderno|taccuino|grimorio|bibbia|lettera|pergamena/i],
    ['key', /chiave|grimaldell/i],
    ['cross', /rosario|croce|crocifiss|santino|reliquia/i],
    ['map', /mappa|carta nautica|pianta/i],
    ['compass', /bussola|sestante/i],
    ['rune', /rune|runa|gemma|anell|amulet|talisman|ciondol|pietra|cristall|medaglion/i],
    ['eye', /occhi|lente|cannocchiale|specchio/i],
    ['knot', /corda|fune|catena/i],
  ]
  for (const [k, re] of t) if (re.test(name)) return k
  return RULES.some(([, re]) => re.test(name)) ? gearKind(name) : 'bag'
}

export function gearKind(name: string, nameEn?: string): GearKind {
  for (const [k, re] of RULES) if (re.test(nameEn ?? '') ) return k
  for (const [k, re] of RULES) if (re.test(name)) return k
  return 'sword'
}

export const GLYPHS: Record<GearKind, JSX.Element> = {
  sword: <><path d="M26 6 L24.5 11.5 L13.5 22 L10 18.5 L20.5 7.5 Z" /><path d="M8.5 16.5 L15.5 23.5" /><path d="M11.5 20.5 L6.5 25.5" /><circle cx="5.5" cy="26.5" r="1.6" /></>,
  dagger: <><path d="M23 9 L21.5 14 L15 20 L12 17 L18 10.5 Z" /><path d="M10.5 15.5 L16.5 21.5" /><path d="M13.5 18.5 L8.5 23.5" /><circle cx="7.5" cy="24.5" r="1.6" /></>,
  axe: <><path d="M9 28 L21 6" /><path d="M17.5 9.5 Q26 4 28 13.5 Q22.5 12.5 19.5 15.5 Z" /></>,
  hammer: <><path d="M9 28 L19 12" /><path d="M13.5 9.5 L21.5 4.5 L26.5 12.5 L18.5 17.5 Z" /></>,
  spear: <><path d="M6 27 L21 12" /><path d="M19.5 12.5 L27 5 L24.5 15 Z" /><path d="M8.5 21.5 L11 24" /></>,
  scythe: <><path d="M11 28 L20 5" /><path d="M19.5 6 Q9 3 4.5 12.5 Q11 8.5 18.5 10" /></>,
  bow: <><path d="M10 4 Q25 16 10 28" /><path d="M10 4 L10 28" /><path d="M5 16 L25 16" /><path d="M22 13 L25 16 L22 19" /></>,
  gun: <><path d="M5 11 H25 V15.5 H15 L13 24 H8.5 L10 15.5 H5 Z" /><path d="M25 12.5 H28" /><path d="M14 15.5 Q15 19 17.5 18.5" /></>,
  staff: <><path d="M9 28 L19 9" /><circle cx="21" cy="7" r="3.6" /><path d="M21 3.4 V2 M24.6 7 H26 M18.5 4.5 L17.5 3.5" /></>,
  wand: <><path d="M7 26 L19 14" /><path d="M23 5 V13 M19 9 H27" /><path d="M20.3 6.3 L25.7 11.7 M25.7 6.3 L20.3 11.7" opacity=".6" /></>,
  rune: <><circle cx="16" cy="16" r="10" /><path d="M16 8.5 L11.5 16 L16 23.5 L20.5 16 Z" /><path d="M11.5 16 H20.5" /></>,
  shield: <><path d="M16 4 L26 8 V15 C26 22 21.5 26 16 28 C10.5 26 6 22 6 15 V8 Z" /><path d="M16 9 V23 M10.5 14 H21.5" /></>,
  fist: <><path d="M8.5 13 H23 a3 3 0 0 1 3 3 V20 a7 7 0 0 1 -7 7 H13.5 a6 6 0 0 1 -6 -6 V14 a1 1 0 0 1 1 -1 Z" /><path d="M12.5 13 V17.5 M16.5 13 V17.5 M20.5 13 V17.5" /><path d="M9 8 H23" opacity=".6" /></>,
  claw: <><path d="M7 26 Q9 14 17 8" /><path d="M12 27 Q14 16 22 10" /><path d="M17 28 Q19 18 27 13" /></>,
  whip: <><path d="M7 27 L11 21" /><path d="M11 21 Q27 23 24.5 11 Q22 4 13 8.5" /></>,
  chakram: <><circle cx="16" cy="16" r="9" /><circle cx="16" cy="16" r="4" /><path d="M16 3 V7 M16 25 V29 M3 16 H7 M25 16 H29" /></>,
  wheel: <><circle cx="15" cy="17" r="9.5" /><path d="M15 7.5 V26.5 M5.5 17 H24.5 M8.3 10.3 L21.7 23.7 M21.7 10.3 L8.3 23.7" opacity=".7" /><path d="M24.5 17 L28 27" /></>,
  cloak: <><path d="M11 5 H21 L26 27 Q16 24 6 27 Z" /><path d="M13 5 Q16 11 19 5" /></>,
  bag: <><path d="M11 10 Q9 5 13 4 H19 Q23 5 21 10" /><path d="M8 12 Q6 10 9 10 H23 Q26 10 24 12 L26 24 Q26 28 22 28 H10 Q6 28 6 24 Z" /><path d="M13 16 H19" /></>,
  spark: <><path d="M16 3 L18.6 13.4 L29 16 L18.6 18.6 L16 29 L13.4 18.6 L3 16 L13.4 13.4 Z" /></>,
  potion: <><path d="M13 4 H19 M14 4 V11 L8 21 Q6 28 13 28 H19 Q26 28 24 21 L18 11 V4" /><path d="M9.5 19 H22.5" opacity=".6" /></>,
  paw: <><circle cx="16" cy="21" r="5.5" /><circle cx="8.5" cy="13" r="2.6" /><circle cx="13" cy="8" r="2.6" /><circle cx="19" cy="8" r="2.6" /><circle cx="23.5" cy="13" r="2.6" /></>,
  drop: <><path d="M16 4 Q24 15 24 20 A8 8 0 0 1 8 20 Q8 15 16 4 Z" /><path d="M12.5 20.5 A3.5 3.5 0 0 0 16 24" opacity=".6" /></>,
  compass: <><circle cx="16" cy="16" r="11" /><path d="M16 8 L19 16 L16 24 L13 16 Z" /><path d="M16 3 V5 M16 27 V29 M3 16 H5 M27 16 H29" opacity=".6" /></>,
  cog: <><circle cx="16" cy="16" r="4" /><path d="M16 4 V8 M16 24 V28 M4 16 H8 M24 16 H28 M7.5 7.5 L10.3 10.3 M21.7 21.7 L24.5 24.5 M24.5 7.5 L21.7 10.3 M10.3 21.7 L7.5 24.5" /><circle cx="16" cy="16" r="8.5" /></>,
  jar: <><path d="M11 4 H21 M12 4 V8 Q7 10 7 16 V25 Q7 28 10 28 H22 Q25 28 25 25 V16 Q25 10 20 8 V4" /><path d="M13 22 Q16 15 19 22 Q16 20 13 22 Z" /></>,
  wisp: <><path d="M16 27 Q8 22 12 15 Q14 11 12 6 Q20 9 20 15 Q22 12 21 9 Q27 15 23 22 Q21 26 16 27 Z" /><path d="M15 21 Q14 18 16 16" opacity=".6" /></>,
  map: <><path d="M4 8 L11 5 L21 8 L28 5 V24 L21 27 L11 24 L4 27 Z" /><path d="M11 5 V24 M21 8 V27" opacity=".6" /><path d="M14 14 L17 17 M17 14 L14 17" /></>,
  torch: <><path d="M13 14 H19 L17.5 28 H14.5 Z" /><path d="M16 12 Q11 9 14 4 Q15 7 17 7 Q16 4 18 3 Q22 9 16 12 Z" /></>,
  book: <><path d="M5 6 Q10 4 16 7 Q22 4 27 6 V26 Q22 24 16 27 Q10 24 5 26 Z" /><path d="M16 7 V27" /><path d="M8.5 11 Q11 10 13 11 M8.5 15 Q11 14 13 15" opacity=".6" /></>,
  key: <><circle cx="10" cy="11" r="5.5" /><path d="M14 15 L27 28 M22 23 L25 20 M19 20 L21.5 17.5" /></>,
  eye: <><path d="M3 16 Q16 4 29 16 Q16 28 3 16 Z" /><circle cx="16" cy="16" r="4.5" /><circle cx="16" cy="16" r="1.4" /></>,
  cross: <><path d="M16 3 V29 M9 10 H23" /><circle cx="16" cy="10" r="1.5" opacity=".6" /></>,
  lantern: <><path d="M12 6 H20 M13 6 Q16 2 19 6" /><path d="M10 9 H22 L21 25 H11 Z" /><path d="M9 25 H23" /><path d="M16 13 Q13.5 17 16 21 Q18.5 17 16 13 Z" /></>,
  broom: <><path d="M25 4 L13 18" /><path d="M13 18 Q8 18 5 26 Q3 29 6 28 Q14 26 15 21 Z" /><path d="M8 24 L11 21 M10 26 L13 22.5" opacity=".6" /></>,
  harpoon: <><path d="M6 27 L24 9" /><path d="M24 9 L28 4 M24 9 L21 6 M24 9 L27 12" /><path d="M9 21 Q5 17 8 13" opacity=".7" /></>,
  knot: <><path d="M8 24 Q4 16 12 12 Q20 8 20 16 Q20 24 12 20 Q4 16 12 8 M20 16 Q24 22 28 18" /></>,
  crown: <><path d="M5 24 L4 10 L10.5 16 L16 6 L21.5 16 L28 10 L27 24 Z" /><path d="M6 28 H26" /><circle cx="16" cy="19" r="1.6" /></>,
  horde: <><circle cx="9" cy="10" r="3" /><circle cx="23" cy="10" r="3" /><circle cx="16" cy="13" r="3.4" /><path d="M3.5 22 Q4 15 9 15 Q12 15 13 17 M28.5 22 Q28 15 23 15 Q20 15 19 17 M9 27 Q9 19 16 19 Q23 19 23 27" /></>,
  banner: <><path d="M8 29 V4" /><path d="M8 5 H25 L21 11 L25 17 H8" /><circle cx="15" cy="11" r="2" /></>,
  figure: <><circle cx="16" cy="8" r="3.5" /><path d="M10 28 L12 18 L9 16 Q12 12 16 12 Q20 12 23 16 L20 18 L22 28" /></>,
  mask: <><path d="M5 9 Q16 4 27 9 Q27 22 16 27 Q5 22 5 9 Z" /><path d="M9 13 Q11.5 11 14 13 Q11.5 15 9 13 Z M18 13 Q20.5 11 23 13 Q20.5 15 18 13 Z" /><path d="M12 20 Q16 23 20 20" /></>,
  armor: <><path d="M10 5 L16 8 L22 5 L27 9 L24 15 V27 H8 V15 L5 9 Z" /><path d="M16 8 V27" opacity=".6" /></>,
}

/** Medaglione con il glifo della famiglia d'arma. */
export function GearGlyph({ kind, className = '' }: { kind: GearKind; className?: string }) {
  return (
    <span className={`gear-glyph g-${kind} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[kind]}</svg>
    </span>
  )
}

const RANGES = ['Melee', 'Very Close', 'Close', 'Far', 'Very Far'] as const
const RANGE_IT: Record<string, string> = { Melee: 'Mischia', 'Very Close': 'Prossima', Close: 'Ravvicinata', Far: 'Lontana', 'Very Far': 'Remota' }

/** Portata a cinque tacche: Mischia, Prossima, Ravvicinata, Lontana, Remota. */
export function RangeGauge({ range }: { range: string }) {
  const n = RANGES.indexOf(range as typeof RANGES[number])
  return (
    <span className="range-gauge" title={RANGE_IT[range] ?? range}>
      <span className="rg-bars" aria-hidden="true">{RANGES.map((_, i) => <i key={i} className={i <= n ? 'on' : ''} />)}</span>
      <span className="rg-label">{RANGE_IT[range] ?? range}</span>
    </span>
  )
}

/** Danno in grande: "2d8+3" e il tipo (fisico o magico). */
export function DamageBig({ text }: { text: string }) {
  const m = /^(\S+)\s*(.*)$/.exec(text.trim())
  const dice = m?.[1] ?? text
  const type = (m?.[2] ?? '').trim()
  const mag = /mag/.test(type) && !/fis/.test(type)
  const both = /fis\/mag/.test(type)
  return (
    <span className={`dmg-big ${both ? 'both' : mag ? 'mag' : 'phy'}`}>
      <b>{dice}</b>
      <small>{both ? 'fisico o magico' : mag ? 'magico' : type ? 'fisico' : ''}</small>
    </span>
  )
}

/** Mani occupate: una o due. */
export function Burden({ two }: { two: boolean }) {
  return (
    <span className="burden" title={two ? 'Due mani' : 'Una mano'}>
      <svg viewBox="0 0 20 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 14 V7 a1.3 1.3 0 0 1 2.6 0 V9 M4.6 9 V4 a1.3 1.3 0 0 1 2.6 0 V9 M7.2 8.5 V5.5 a1.3 1.3 0 0 1 2.6 0 V11 Q9.8 14 7 14 H4" opacity={1} />
        {two && <path d="M18 14 V7 a1.3 1.3 0 0 0 -2.6 0 V9 M15.4 9 V4 a1.3 1.3 0 0 0 -2.6 0 V9 M12.8 8.5 V5.5 a1.3 1.3 0 0 0 -1 -1.2" />}
      </svg>
      {two ? 'Due mani' : 'Una mano'}
    </span>
  )
}

/** Scudo con il punteggio d'armatura dentro. */
export function ArmorBadge({ score, plus }: { score: number; plus?: boolean }) {
  return (
    <span className={`armor-badge ${plus ? 'plus' : ''}`} aria-label={plus ? `${score > 0 ? '+' : ''}${score} al Punteggio Armatura` : `Punteggio armatura ${score}`}>
      <svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 L37 8 V21 C37 33 29 40 20 44 C11 40 3 33 3 21 V8 Z" /></svg>
      <b>{plus && score > 0 ? `+${score}` : score}</b>
    </span>
  )
}

const ADV_GLYPH: Record<string, GearKind> = { Solo: 'crown', Bruiser: 'fist', Horde: 'horde', Leader: 'banner', Minion: 'figure', Ranged: 'bow', Skulk: 'dagger', Social: 'mask', Standard: 'sword', Support: 'staff' }
/** Glifo del tipo di avversario (Solitario, Orda, Comandante…). */
export const advKind = (type: string): GearKind => ADV_GLYPH[type] ?? 'sword'
