import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { useApp } from '../App'
import { loadBestiary } from '../lib/adversaries'
import { normName, splitMentions, typingMention } from '../lib/mentions'
import { go } from '../lib/router'
import type { Adversary, Character, GmNote, WorldPage } from '../lib/types'
import { className } from '../data'
import { AdversaryStat } from './Encounter'
import { NOTE_KIND } from './GmNotes'
import { Sheet } from './ui'

type Entry =
  | { k: 'pagina'; name: string; page: GmNote | WorldPage }
  | { k: 'pg'; name: string; char: Character }
  | { k: 'avversario'; name: string; adv: Adversary }

const KLABEL = (e: Entry) => (e.k === 'pagina' ? NOTE_KIND[e.page.kind]?.name ?? 'Pagina' : e.k === 'pg' ? 'Personaggio' : 'Avversario')

interface Ctx { entries: Entry[]; find: (name: string) => Entry | undefined; open: (name: string) => void; reload: () => void; gm: boolean }
const MentionCtx = createContext<Ctx | null>(null)
export const useMentions = () => useContext(MentionCtx)

/** Indice di cosa si può menzionare in una campagna: pagine del Mondo (o tutti gli appunti per il master), personaggi, avversari. */
export function MentionsProvider({ campaignId, gm, game = 'daggerheart', children }: { campaignId: string; gm: boolean; game?: string; children: ReactNode }) {
  const { be } = useApp()
  const [entries, setEntries] = useState<Entry[]>([])
  const [shown, setShown] = useState<Entry[]>([])
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    Promise.all([
      (gm ? be.listGmNotes(campaignId) : be.listWorldPages(campaignId)).catch(() => [] as (GmNote | WorldPage)[]),
      be.listCharacters(campaignId).catch(() => [] as Character[]),
      gm && game === 'daggerheart' ? loadBestiary().catch(() => [] as Adversary[]) : Promise.resolve([] as Adversary[]),
    ]).then(([pages, chars, advs]) => {
      if (!alive) return
      setEntries([
        ...pages.filter(p => p.title.trim() && p.kind !== 'sessione').map(p => ({ k: 'pagina' as const, name: p.title.trim(), page: p })),
        ...chars.filter(c => c.name.trim()).map(c => ({ k: 'pg' as const, name: c.name.trim(), char: c })),
        ...advs.map(a => ({ k: 'avversario' as const, name: a.name, adv: a })),
      ])
    })
    return () => { alive = false }
  }, [be, campaignId, gm, game, tick])
  const byName = useMemo(() => { const m = new Map<string, Entry>(); for (const e of entries) if (!m.has(normName(e.name))) m.set(normName(e.name), e); return m }, [entries])
  const find = useCallback((name: string) => byName.get(normName(name)), [byName])
  const open = useCallback((name: string) => { const e = byName.get(normName(name)); if (e) setShown(s => [...s, e]) }, [byName])
  const ctx = useMemo(() => ({ entries, find, open, reload: () => setTick(t => t + 1), gm }), [entries, find, open, gm])
  const top = shown[shown.length - 1]
  return (
    <MentionCtx.Provider value={ctx}>
      {children}
      {top && <MentionSheet e={top} back={shown.length > 1} onBack={() => setShown(s => s.slice(0, -1))} onClose={() => setShown([])} gm={gm} />}
    </MentionCtx.Provider>
  )
}

function MentionSheet({ e, back, onBack, onClose, gm }: { e: Entry; back: boolean; onBack: () => void; onClose: () => void; gm: boolean }) {
  return (
    <Sheet open onClose={onClose} title={e.name} wide={e.k === 'avversario'}>
      {e.k === 'pagina' && e.page.image_url && <img className="mention-img" src={e.page.image_url} alt="" />}
      <p className="mention-kind">{KLABEL(e)}{e.k === 'pagina' && gm && ('shared' in e.page) && (e.page.shared ? ', nel Mondo' : ', solo tuo')}</p>
      {e.k === 'pagina' && <>
        {e.page.body ? <RichText text={e.page.body} /> : <p className="empty">Pagina ancora vuota.</p>}
        {gm && 'secret' in e.page && e.page.secret && <div className="mention-secret"><p className="field-title">Segreti <small>li vedi solo tu</small></p><RichText text={e.page.secret} /></div>}
      </>}
      {e.k === 'pg' && <div className="mention-pg">
        <p>{[e.char.data?.class_id ? className(e.char.data.class_id) : '', e.char.level ? `livello ${e.char.level}` : ''].filter(Boolean).join(', ')}</p>
        <button className="btn btn-primary" onClick={() => { onClose(); go(`/pg/${e.char.id}`) }}>Apri la scheda</button>
      </div>}
      {e.k === 'avversario' && <AdversaryStat a={e.adv} />}
      {back && <button className="btn btn-ghost small" onClick={onBack}>Indietro</button>}
    </Sheet>
  )
}

/** Una menzione: cliccabile se esiste, altrimenti solo il nome. */
export function Mention({ name }: { name: string }) {
  const m = useMentions()
  const e = m?.find(name)
  return e
    ? <button type="button" className={`mention m-${e.k}`} onClick={ev => { ev.stopPropagation(); m!.open(name) }}>{name}</button>
    : <span className="mention missing" title="Nessuna pagina con questo nome">{name}</span>
}

/** Testo con a capo e menzioni cliccabili. */
export function RichText({ text, className = 'pre' }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {splitMentions(text).map((s, i) => (s.t === 'text' ? s.s : <Mention key={i} name={s.name} />))}
    </p>
  )
}

/** Textarea con il suggeritore: scrivi @ e scegli cosa collegare. */
export function MentionArea({ value, onValue, areaRef, ...rest }: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  value: string; onValue: (v: string) => void; areaRef?: React.RefObject<HTMLTextAreaElement>
}) {
  const m = useMentions()
  const own = useRef<HTMLTextAreaElement>(null)
  const ref = areaRef ?? own
  const [typing, setTyping] = useState<{ start: number; q: string } | null>(null)
  const [at, setAt] = useState(0)
  const [sel, setSel] = useState(0)
  const hits = useMemo(() => {
    if (!typing || !m) return []
    const q = normName(typing.q)
    const all = m.entries.filter(e => !q || normName(e.name).includes(q))
    all.sort((a, b) => Number(!normName(a.name).startsWith(q)) - Number(!normName(b.name).startsWith(q)) || ['pagina', 'pg', 'avversario'].indexOf(a.k) - ['pagina', 'pg', 'avversario'].indexOf(b.k) || a.name.localeCompare(b.name))
    return all.slice(0, 7)
  }, [typing, m])
  function check(el: HTMLTextAreaElement) {
    const t = typingMention(el.value.slice(0, el.selectionStart))
    setTyping(t); setSel(0)
    if (t) setAt(caretTop(el, el.selectionStart))
  }
  function pick(e: Entry) {
    const el = ref.current
    if (!el || !typing) return
    const end = el.selectionStart
    const ins = `@[${e.name}] `
    const v = value.slice(0, typing.start) + ins + value.slice(end)
    onValue(v)
    setTyping(null)
    requestAnimationFrame(() => { el.focus(); const p = typing.start + ins.length; el.setSelectionRange(p, p) })
  }
  return (
    <div className="mention-area">
      <textarea {...rest} ref={ref} value={value}
        onChange={e => { onValue(e.target.value); check(e.target) }}
        onKeyDown={e => {
          if (!hits.length) return
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => (s + 1) % hits.length) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => (s - 1 + hits.length) % hits.length) }
          else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(hits[sel]) }
          else if (e.key === 'Escape') { e.preventDefault(); setTyping(null) }
        }}
        onClick={e => check(e.currentTarget)}
        onBlur={() => setTimeout(() => setTyping(null), 150)} />
      {typing && hits.length > 0 && (
        <ul className="mention-pop" role="listbox" aria-label="Collega" style={{ top: at }}>
          {hits.map((h, i) => (
            <li key={h.k + h.name} role="option" aria-selected={i === sel}>
              <button type="button" className={i === sel ? 'sel' : ''} onMouseDown={ev => { ev.preventDefault(); pick(h) }}>
                <span>{h.name}</span><small>{KLABEL(h)}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {typing && hits.length === 0 && typing.q.length > 1 && <p className="mention-pop-empty">Niente con questo nome. Puoi creare una pagina negli appunti.</p>}
    </div>
  )
}

/** Elenco dei collegamenti presenti in un testo (sotto l'editor). */
export function MentionLinks({ text }: { text: string }) {
  const m = useMentions()
  const names = [...new Set(splitMentions(text).filter(s => s.t === 'at').map(s => (s as { name: string }).name))]
  if (!m || !names.length) return null
  return (
    <p className="mention-links"><span>Collegati:</span> {names.map(n => m.find(n)
      ? <button key={n} type="button" className="mention" onClick={() => m.open(n)}>{n}</button>
      : <span key={n} className="mention missing">{n}</span>)}</p>
  )
}

/** Il Mondo visto dai giocatori: le pagine che il master ha reso visibili. */
export function WorldPages({ campaignId }: { campaignId: string }) {
  const m = useMentions()
  const [q, setQ] = useState('')
  void campaignId
  const pages = (m?.entries ?? []).filter((e): e is Extract<Entry, { k: 'pagina' }> => e.k === 'pagina')
  if (!pages.length) return null
  const n = normName(q)
  const shown = pages.filter(p => !n || normName(`${p.name} ${p.page.body}`).includes(n))
  const kinds = [...new Set(shown.map(p => p.page.kind))]
  return (
    <section className="world">
      <div className="section-head"><h2>Il Mondo <small>scritto dal master</small></h2></div>
      {pages.length > 6 && <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Cerca nel Mondo" aria-label="Cerca nel Mondo" />}
      {kinds.map(k => (
        <div key={k} className="world-group">
          <h3>{NOTE_KIND[k]?.many ?? 'Pagine'}</h3>
          <div className="world-grid">
            {shown.filter(p => p.page.kind === k).map(p => (
              <button key={p.page.id} type="button" className={`world-card k-${k} ${p.page.image_url ? 'has-img' : ''}`} onClick={() => m!.open(p.name)}>
                {p.page.image_url && <img src={p.page.image_url} alt="" loading="lazy" />}
                <b>{p.name}</b>
                {p.page.body && <span>{p.page.body.replace(/@\[([^\]]+)\]/g, '$1').slice(0, 110)}{p.page.body.length > 110 ? '…' : ''}</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
      {shown.length === 0 && <p className="empty">Niente con questa ricerca.</p>}
    </section>
  )
}

/** Distanza verticale (px, dal bordo del textarea) della riga sotto il cursore: copia il testo in un div gemello. */
function caretTop(el: HTMLTextAreaElement, pos: number) {
  const cs = getComputedStyle(el)
  const d = document.createElement('div')
  for (const k of ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'borderRightWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'wordSpacing', 'tabSize'] as const) (d.style as any)[k] = cs[k]
  d.style.position = 'absolute'; d.style.visibility = 'hidden'; d.style.whiteSpace = 'pre-wrap'; d.style.overflowWrap = 'break-word'; d.style.top = '0'; d.style.left = '-9999px'
  d.textContent = el.value.slice(0, pos)
  const mark = document.createElement('span'); mark.textContent = '\u200b'; d.appendChild(mark)
  document.body.appendChild(d)
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4
  const top = mark.offsetTop + lh - el.scrollTop + 6
  d.remove()
  return Math.max(0, Math.min(top, el.clientHeight + 6))
}
