import { useCallback, useEffect, useRef, useState } from 'react'
import type { Backend } from '../../lib/types'
import {
  applyBonus, CREW_KIND, DESIGN_PARTS, MODULE_KINDS, newId, RATINGS, ratingDice, shipOf, sizeTrack, spentFunds, type CrewKind, type WsShip,
} from '../../lib/wildsea'
import { Sheet, Spinner, Stepper, useToast } from '../ui'
import { useWsContent, type ShipCat, type ShipPart } from '../../lib/wsContent'
import { BlurArea, BlurInput } from './bits'
import { Track } from './Track'

/** Nave della ciurma, sincronizzata in tempo reale tra tutti i membri. */
export function useShip(be: Backend, campaignId: string) {
  const [ship, setShip] = useState<WsShip | null>(null)
  const ref = useRef<WsShip | null>(null)
  ref.current = ship
  useEffect(() => {
    let alive = true
    be.getShip(campaignId).then(d => alive && setShip(shipOf(d as Partial<WsShip>))).catch(() => alive && setShip(shipOf(null)))
    const off = be.subscribe(campaignId, { onShip: d => setShip(shipOf(d as Partial<WsShip>)) })
    return () => { alive = false; off() }
  }, [be, campaignId])
  const save = useCallback(async (p: Partial<WsShip>) => {
    const next = { ...(ref.current ?? shipOf(null)), ...p }
    setShip(next)
    await be.saveShip(campaignId, next as unknown as Record<string, unknown>)
  }, [be, campaignId])
  return { ship, save }
}

export function ShipTab({ be, campaignId, onRollRating }: { be: Backend; campaignId: string; onRollRating: (label: string, dice: number) => void }) {
  const { ship, save } = useShip(be, campaignId)
  const toast = useToast()
  const [edit, setEdit] = useState(false)
  const [yard, setYard] = useState<ShipCat | null>(null)
  const content = useWsContent(be)
  if (!ship) return <Spinner />
  const set = (p: Partial<WsShip>) => save(p).catch(e => toast({ text: e.message, tone: 'error' }))
  function pick(x: ShipPart) {
    const details = [x.desc, ...x.bullets].filter(Boolean).join(' · ')
    const ratings = applyBonus(ship!.ratings, x.bonus, 1)
    if (DESIGN_PARTS.some(p => p.id === x.cat)) set({ parts: [...ship!.parts, { id: newId(), cat: x.cat, name: x.name, details, cost: x.cost, bonus: x.bonus }], ratings })
    else if (x.cat === 'ufficiale' || x.cat === 'squadra' || x.cat === 'animali') {
      const n = x.track && /^\d$/.test(x.track) ? +x.track : 3
      set({ crew: [...ship!.crew, { id: newId(), name: x.name, kind: x.cat as CrewKind, details, track: Array(n).fill(0), cost: x.cost, bonus: x.bonus }], ratings })
    } else set({ modules: [...ship!.modules, { id: newId(), kind: x.cat, name: x.name, details, cost: x.cost, bonus: x.bonus }], ratings })
    toast({ text: `${x.name} aggiunto alla nave` })
    setYard(null)
  }

  return (
    <div className="ws-ship">
      <header className="ws-ship-head">
        <ShipMark />
        <BlurInput className="ws-ship-name" value={ship.name ?? ''} placeholder="Nome della nave" maxLength={60} aria-label="Nome della nave" onCommit={v => set({ name: v })} />
        <button className="btn btn-ghost small" onClick={() => setEdit(!edit)}>{edit ? 'Fatto' : 'Modifica caselle'}</button>
      </header>

      <ShipDiagram ship={ship} />

      <section>
        <h2>Tracciati base</h2>
        <ul className="ws-ratings">
          {RATINGS.map(r => {
            const t = ship.ratings[r.id]
            const dice = ratingDice(t)
            return (
              <li key={r.id}>
                <span className="ws-rating-name"><b>{r.name}</b><small>{r.short}</small></span>
                <Track label={r.name} track={t} onChange={tt => set({ ratings: { ...ship.ratings, [r.id]: tt } })} />
                {edit
                  ? <Stepper value={t.length} min={1} max={6} onChange={n => set({ ratings: { ...ship.ratings, [r.id]: sizeTrack(t, n) } })} />
                  : <button className="btn btn-ghost small" disabled={!dice} onClick={() => onRollRating(r.name, dice)}>Tira {dice}d6</button>}
              </li>
            )
          })}
        </ul>
        <p className="hint">Si tirano tanti d6 quante le caselle libere. Un danno segna una casella.</p>
      </section>

      <section>
        <div className="section-head">
          <h2>Design</h2>
          <span className={`ws-funds-pill ${spentFunds(ship) > ship.funds.total && ship.funds.total > 0 ? 'over' : ''}`}>{ship.funds.total ? `Fondi ${spentFunds(ship)} di ${ship.funds.total}` : `${spentFunds(ship)} fondi spesi`}</span>
        </div>
        <div className="ws-design">
          {DESIGN_PARTS.map(p => {
            const list = ship.parts.filter(x => x.cat === p.id)
            return (
              <div key={p.id} className="ws-design-row">
                <span className="ws-design-k">{p.name}</span>
                <div className="ws-design-v">
                  {list.map(x => (
                    <span key={x.id} className="ws-part" title={x.details}>
                      <b>{x.name}</b><small>{bonusText(x.bonus)}{x.cost ? ` · ${x.cost} ${x.cost === 1 ? 'fondo' : 'fondi'}` : ''}</small>
                      <button className="ws-x" aria-label={`Togli ${x.name}`} onClick={() => set({ parts: ship.parts.filter(y => y.id !== x.id), ratings: applyBonus(ship.ratings, x.bonus, -1) })}>×</button>
                    </span>
                  ))}
                  {ship.design[p.id] && !list.length && <span className="ws-part"><b>{ship.design[p.id]}</b></span>}
                  {(p.id === 'scafo' || !list.length) && <button className="btn-link" onClick={() => setYard(p.id as ShipCat)}>{list.length ? 'Aggiungi' : 'Scegli'}</button>}
                </div>
              </div>
            )
          })}
        </div>
        <p className="hint">Ogni tracciato base parte da una casella: le scelte del cantiere ne aggiungono. Fondi di partenza: 6 più 3 per ogni giocatore.</p>
      </section>

      <section>
        <h2>Moduli</h2>
        {MODULE_KINDS.map(k => {
          const list = ship.modules.filter(m => m.kind === k.id)
          return (
            <div key={k.id} className="ws-mod-group">
              <h3>{k.name}</h3>
              {list.map(m => (
                <div key={m.id} className="ws-mod">
                  <BlurInput value={m.name} placeholder="Nome" maxLength={60} aria-label={`${k.name}: nome`} onCommit={v => set({ modules: ship.modules.map(x => (x.id === m.id ? { ...x, name: v } : x)) })} />
                  <BlurInput value={m.details} placeholder="Effetto" maxLength={200} aria-label={`${k.name}: effetto`} onCommit={v => set({ modules: ship.modules.map(x => (x.id === m.id ? { ...x, details: v } : x)) })} />
                  {m.cost ? <small className="ws-cost">{m.cost}F</small> : null}
                  <button className="ws-x" aria-label={`Togli ${m.name}`} onClick={() => set({ modules: ship.modules.filter(x => x.id !== m.id), ratings: applyBonus(ship.ratings, m.bonus, -1) })}>×</button>
                </div>
              ))}
              <div className="btn-row">
                {content && <button className="btn-link" onClick={() => setYard(k.id as ShipCat)}>Dal cantiere</button>}
                <button className="btn-link" onClick={() => set({ modules: [...ship.modules, { id: newId(), kind: k.id, name: '', details: '' }] })}>Scrivi a mano</button>
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <h2>Ciurma</h2>
        {ship.crew.length === 0 && <p className="empty">Ufficiali, squadre e animali di bordo.</p>}
        <div className="ws-cards">
          {ship.crew.map(m => (
            <article key={m.id} className="ws-card">
              <div className="ws-card-row">
                <BlurInput value={m.name} placeholder="Nome" maxLength={60} aria-label="Nome" onCommit={v => set({ crew: ship.crew.map(x => (x.id === m.id ? { ...x, name: v } : x)) })} />
                <select value={m.kind} aria-label="Tipo" onChange={e => set({ crew: ship.crew.map(x => (x.id === m.id ? { ...x, kind: e.target.value as CrewKind } : x)) })}>
                  {(Object.keys(CREW_KIND) as CrewKind[]).map(k => <option key={k} value={k}>{CREW_KIND[k]}</option>)}
                </select>
              </div>
              <div className="ws-card-row">
                <Track label={m.name || 'Ciurma'} track={m.track} onChange={t => set({ crew: ship.crew.map(x => (x.id === m.id ? { ...x, track: t } : x)) })} />
                {edit && <Stepper value={m.track.length} min={1} max={6} onChange={n => set({ crew: ship.crew.map(x => (x.id === m.id ? { ...x, track: sizeTrack(x.track, n) } : x)) })} />}
              </div>
              <BlurArea rows={2} value={m.details} placeholder="Dettagli" onCommit={v => set({ crew: ship.crew.map(x => (x.id === m.id ? { ...x, details: v } : x)) })} />
              <button className="btn-link danger" onClick={() => set({ crew: ship.crew.filter(x => x.id !== m.id), ratings: applyBonus(ship.ratings, m.bonus, -1) })}>Togli dalla ciurma</button>
            </article>
          ))}
        </div>
        <div className="btn-row">
          {content && <button className="btn btn-ghost" onClick={() => setYard('squadra')}>Ingaggia dal manuale</button>}
          <button className="btn btn-ghost" onClick={() => set({ crew: [...ship.crew, { id: newId(), name: '', kind: 'ufficiale', details: '', track: [0, 0, 0] }] })}>Aggiungi a mano</button>
        </div>
      </section>

      <section>
        <h2>Carico e passeggeri</h2>
        {ship.cargo.map(m => (
          <div key={m.id} className="ws-mod">
            <BlurInput value={m.name} placeholder="Cosa o chi" maxLength={60} aria-label="Carico" onCommit={v => set({ cargo: ship.cargo.map(x => (x.id === m.id ? { ...x, name: v } : x)) })} />
            <BlurInput value={m.details} placeholder="Dettagli" maxLength={200} aria-label="Dettagli" onCommit={v => set({ cargo: ship.cargo.map(x => (x.id === m.id ? { ...x, details: v } : x)) })} />
            <button className="ws-x" aria-label={`Togli ${m.name}`} onClick={() => set({ cargo: ship.cargo.filter(x => x.id !== m.id) })}>×</button>
          </div>
        ))}
        <button className="btn-link" onClick={() => set({ cargo: [...ship.cargo, { id: newId(), name: '', details: '' }] })}>Aggiungi carico o passeggero</button>
      </section>

      <section className="two-col">
        <div>
          <h2>Fondi</h2>
          <div className="ws-funds">
            <span>Spesi</span><b>{spentFunds(ship)}</b>
            <span>Totali</span><Stepper value={ship.funds.total} min={0} max={99} onChange={n => set({ funds: { ...ship.funds, total: n } })} />
          </div>
        </div>
        <div>
          <h2>Reputazione</h2>
          {ship.reputation.map(r => (
            <div key={r.id} className="ws-mod rep">
              <BlurInput value={r.name} placeholder="Fazione o porto" maxLength={50} aria-label="Con chi" onCommit={v => set({ reputation: ship.reputation.map(x => (x.id === r.id ? { ...x, name: v } : x)) })} />
              <Stepper value={r.value} min={-5} max={5} onChange={n => set({ reputation: ship.reputation.map(x => (x.id === r.id ? { ...x, value: n } : x)) })} />
              <button className="ws-x" aria-label={`Togli ${r.name}`} onClick={() => set({ reputation: ship.reputation.filter(x => x.id !== r.id) })}>×</button>
            </div>
          ))}
          <button className="btn-link" onClick={() => set({ reputation: [...ship.reputation, { id: newId(), name: '', value: 0 }] })}>Aggiungi reputazione</button>
        </div>
      </section>

      {yard && content && <Shipyard parts={content.ship} start={yard} onClose={() => setYard(null)} onPick={pick} />}

      <section>
        <h2>Condizioni</h2>
        <BlurArea rows={2} value={ship.conditions} placeholder="Falla a prua, motore che tossisce…" onCommit={v => set({ conditions: v })} />
        <h2>Appunti</h2>
        <BlurArea rows={4} value={ship.notes} placeholder="Rotte, debiti, porti amici" onCommit={v => set({ notes: v })} />
      </section>
    </div>
  )
}

const RATING_NAME: Record<string, string> = Object.fromEntries(RATINGS.map(r => [r.id, r.name]))
export function bonusText(b?: Record<string, number>) {
  return Object.entries(b ?? {}).map(([k, v]) => `${RATING_NAME[k] ?? k} ${v > 0 ? '+' : ''}${v}`).join(', ')
}

const YARD: { id: ShipCat; name: string }[] = [
  { id: 'taglia', name: 'Taglia' }, { id: 'profilo', name: 'Profilo' }, { id: 'scafo', name: 'Scafo' }, { id: 'mordente', name: 'Mordente' }, { id: 'motore', name: 'Motore' },
  { id: 'funzione', name: 'Funzione' }, { id: 'aggiuntivo', name: 'Aggiuntivi' }, { id: 'cabina', name: 'Cabine' }, { id: 'armamento', name: 'Armamenti' }, { id: 'battistrada', name: 'Battistrada' },
  { id: 'ufficiale', name: 'Ufficiali' }, { id: 'squadra', name: 'Squadre' }, { id: 'animali', name: 'Animali' },
]

/** Il cantiere: le parti della nave del manuale, con costo e bonus. */
function Shipyard({ parts, start, onClose, onPick }: { parts: ShipPart[]; start: ShipCat; onClose: () => void; onPick: (x: ShipPart) => void }) {
  const [cat, setCat] = useState<ShipCat>(start)
  const list = parts.filter(p => p.cat === cat)
  return (
    <Sheet open onClose={onClose} title="Cantiere" wide>
      <div className="chip-grid ws-yard-tabs">
        {YARD.map(y => <button key={y.id} type="button" className={`chip ${cat === y.id ? 'sel' : ''}`} aria-pressed={cat === y.id} onClick={() => setCat(y.id)}>{y.name}</button>)}
      </div>
      <div className="ws-cards">
        {list.map(x => (
          <article key={x.id} className="ws-card cat">
            <header className="ws-card-head"><h3>{x.name}</h3><span className="ws-kind">{x.cost} {x.cost === 1 ? 'fondo' : 'fondi'}</span></header>
            <p className="ws-card-text">{x.desc}</p>
            {x.bullets.length > 0 && <ul className="ws-bullets">{x.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}
            <div className="ws-cat-foot"><small>{bonusText(x.bonus)}</small><button className="btn btn-ghost small" onClick={() => onPick(x)}>Aggiungi</button></div>
          </article>
        ))}
      </div>
    </Sheet>
  )
}

/** Sagoma della nave: uno scafo che fende le chiome, con le ruote-battistrada. */
function ShipMark() {
  return (
    <svg className="ws-ship-mark" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true">
      <path className="sea" d="M0 31 q6 -5 12 0 t12 0 t12 0 t12 0 t16 0 V40 H0z" />
      <path className="hull" d="M8 22 h46 l-6 9 H14z" />
      <path className="mast" d="M30 22 V4 M30 6 l14 8 H30" />
      <circle className="wheel" cx="20" cy="30" r="3.2" />
      <circle className="wheel" cx="42" cy="30" r="3.2" />
    </svg>
  )
}

/** La nave disegnata di fianco: ogni tracciato base sta sulla sua parte e si arrossa con i danni. */
const SPOTS: { id: string; x: number; y: number; part: string; lx: number; ly: number; anchor?: 'start' | 'end' | 'middle' }[] = [
  { id: 'rostro', part: 'p-ram', x: 330, y: 112, lx: 352, ly: 70, anchor: 'end' },
  { id: 'armatura', part: 'p-hull', x: 205, y: 120, lx: 205, ly: 172, anchor: 'middle' },
  { id: 'guarnizioni', part: 'p-seal', x: 115, y: 140, lx: 30, ly: 172, anchor: 'start' },
  { id: 'velocita', part: 'p-engine', x: 66, y: 102, lx: 8, ly: 60, anchor: 'start' },
  { id: 'manovrabilita', part: 'p-helm', x: 106, y: 70, lx: 96, ly: 22, anchor: 'start' },
  { id: 'furtivita', part: 'p-sail', x: 235, y: 52, lx: 290, ly: 22, anchor: 'end' },
]

export function ShipDiagram({ ship }: { ship: WsShip }) {
  const dmg = (id: string) => { const t = ship.ratings[id] ?? []; return t.length ? t.filter(b => b > 0).length / t.length : 0 }
  return (
    <figure className="ws-ship-diagram">
      <svg viewBox="0 0 360 190" role="img" aria-label="La nave e lo stato delle sue parti">
        <defs>
          <linearGradient id="wsd-canopy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2d5a3a" /><stop offset="1" stopColor="#14301f" /></linearGradient>
        </defs>
        {/* la chioma su cui naviga */}
        <path className="canopy" d="M0 160 q15 -14 30 -4 q12 -16 28 -6 q14 -14 30 -2 q16 -14 32 -2 q14 -12 30 -2 q16 -16 34 -2 q14 -12 30 -1 q16 -14 32 -2 q14 -12 30 -2 q16 -14 34 -2 q14 -10 30 0 q10 -8 22 -2 V190 H0 Z" fill="url(#wsd-canopy)" />
        <g className={`part p-seal`} style={{ ['--d' as string]: dmg('guarnizioni') }}><path d="M70 128 H300 L282 146 H96 Z" /></g>
        <g className={`part p-hull`} style={{ ['--d' as string]: dmg('armatura') }}><path d="M52 92 H318 L300 128 H70 Z" /><path className="plate" d="M110 92 V128 M160 92 V128 M210 92 V128 M260 92 V128" /></g>
        <g className={`part p-ram`} style={{ ['--d' as string]: dmg('rostro') }}><path d="M318 92 L350 112 L300 128 Z" /></g>
        <g className={`part p-engine`} style={{ ['--d' as string]: dmg('velocita') }}><rect x="40" y="80" width="34" height="34" rx="5" /><path className="stack" d="M50 80 V60 H62 V80" /><path className="smoke" d="M56 56 q-8 -8 0 -14 q8 -6 2 -14" /></g>
        <g className={`part p-helm`} style={{ ['--d' as string]: dmg('manovrabilita') }}><path d="M92 92 V66 H128 V92" /><circle cx="110" cy="74" r="6" /><path d="M110 66 V82 M102 74 H118" /></g>
        <g className={`part p-sail`} style={{ ['--d' as string]: dmg('furtivita') }}><path className="mast" d="M200 92 V14" /><path d="M204 18 Q262 40 204 86 Z" /><path d="M196 24 Q160 46 196 80 Z" /></g>
        {/* battistrada */}
        {[96, 150, 204, 258].map(x => <circle key={x} className="wheel" cx={x} cy="150" r="9" />)}
        {ship.name && <text className="ship-name" x="185" y="114" textAnchor="middle">{ship.name}</text>}
        {SPOTS.map(s => {
          const r = RATINGS.find(x => x.id === s.id)!
          const t = ship.ratings[s.id] ?? []
          return (
            <g key={s.id} className={`spot ${t.length && t.every(b => b > 0) ? 'broken' : ''}`}>
              <path className="leader" d={`M${s.x} ${s.y} L${s.lx + (s.anchor === 'start' ? 0 : s.anchor === 'end' ? 0 : 0)} ${s.ly + 4}`} />
              <circle className="dot" cx={s.x} cy={s.y} r="3.5" />
              <text x={s.lx} y={s.ly} textAnchor={s.anchor}>{r.name}</text>
              <g transform={`translate(${s.anchor === 'end' ? s.lx - t.length * 9 : s.anchor === 'middle' ? s.lx - t.length * 4.5 : s.lx} ${s.ly + 5})`}>
                {t.map((b, i) => <rect key={i} className={`box b${b}`} x={i * 9} y="0" width="7" height="7" rx="1.5" />)}
              </g>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
