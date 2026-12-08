import { useEffect, useMemo, useRef, useState } from 'react'
import { prepareImage } from '../lib/image'
import type { Backend, GmNote, GmNoteKind } from '../lib/types'
import { Spinner, useToast } from './ui'
import { Generators } from './Generators'
import { MentionArea, MentionLinks, RichText, useMentions } from './Mentions'

export const NOTE_KIND: Record<GmNoteKind, { name: string; many: string; title: string; body: string }> = {
  sessione: { name: 'Sessione', many: 'Sessioni', title: 'Sessione 4: il ritorno a Haven', body: 'Cosa preparare, scene possibili, cosa è successo davvero, cosa lasciare in sospeso…' },
  png: { name: 'PNG', many: 'PNG', title: 'Mastro Orsolo, il locandiere', body: 'Chi è, cosa vuole, cosa sa, come parla.\nFrasi tipiche:\n“…”' },
  luogo: { name: 'Luogo', many: 'Luoghi', title: 'La Locanda del Corvo Zoppo', body: 'Com’è, chi ci si trova, cosa nasconde.' },
  fazione: { name: 'Fazione', many: 'Fazioni', title: 'La Gilda delle Lanterne', body: 'Chi ne fa parte, cosa vuole, chi sono i suoi nemici.' },
  oggetto: { name: 'Oggetto', many: 'Oggetti', title: 'La Lama di Brina', body: 'Aspetto, storia, chi la cerca.' },
  trama: { name: 'Trama', many: 'Trame', title: 'Il patto del barone', body: 'Il segreto, chi lo conosce, gli indizi, cosa succede se i giocatori non intervengono.' },
  nota: { name: 'Nota', many: 'Note', title: 'Idee sparse', body: 'Qualsiasi cosa.' },
}
const KINDS = Object.keys(NOTE_KIND) as GmNoteKind[]
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Appunti del master: PNG, luoghi, trame, sessioni. Si salvano da soli mentre scrivi. */
export function GmNotes({ be, campaignId, game = 'daggerheart' }: { be: Backend; campaignId: string; game?: 'daggerheart' | 'wildsea' | 'totem' | 'kob' }) {
  const [gens, setGens] = useState(false)
  const toast = useToast()
  const [notes, setNotes] = useState<GmNote[] | null>(null)
  const [filter, setFilter] = useState<GmNoteKind | 'tutti' | 'fissati' | 'mondo'>('tutti')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => { be.listGmNotes(campaignId).then(setNotes).catch(e => { toast({ text: e.message, tone: 'error' }); setNotes([]) }) }, [be, campaignId])

  const list = useMemo(() => {
    if (!notes) return []
    const n = norm(q.trim())
    return notes
      .filter(x => filter === 'tutti' || (filter === 'fissati' ? x.pinned : filter === 'mondo' ? x.shared : x.kind === filter))
      .filter(x => !n || norm(`${x.title} ${x.body}`).includes(n))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated_at.localeCompare(a.updated_at))
  }, [notes, filter, q])

  async function add(kind: GmNoteKind) {
    try {
      const n = await be.saveGmNote(campaignId, { kind, title: '', body: '' })
      setNotes(xs => [n, ...(xs ?? [])])
      setOpen(n.id)
      setFilter(f => (f === 'tutti' || f === kind ? f : 'tutti'))
    } catch (e) { toast({ text: e instanceof Error ? e.message : String(e), tone: 'error' }) }
  }
  const update = (n: GmNote) => setNotes(xs => (xs ?? []).map(x => (x.id === n.id ? n : x)))
  async function remove(n: GmNote) {
    if (!confirm(`Eliminare “${n.title || NOTE_KIND[n.kind].name}”?`)) return
    try { await be.deleteGmNote(n.id); setNotes(xs => (xs ?? []).filter(x => x.id !== n.id)); setOpen(null) }
    catch (e) { toast({ text: e instanceof Error ? e.message : String(e), tone: 'error' }) }
  }

  if (!notes) return <Spinner />
  return (
    <div className="gm-notes">
      <div className="section-head">
        <h2>Appunti <small>li vedi solo tu, tranne le pagine che metti nel Mondo</small></h2>
        <button className="btn btn-hope small" onClick={() => setGens(true)}>Generatori</button>
      </div>
      <Generators open={gens} onClose={() => setGens(false)} game={game} onSave={async (kind, title, body) => {
        try { const n = await be.saveGmNote(campaignId, { kind, title, body }); setNotes(xs => [n, ...(xs ?? [])]) }
        catch (e) { toast({ text: e instanceof Error ? e.message : String(e), tone: 'error' }); throw e }
      }} />
      <div className="gn-add" role="group" aria-label="Nuovo appunto">
        {KINDS.map(k => <button key={k} type="button" className="btn btn-ghost small" onClick={() => add(k)}>+ {NOTE_KIND[k].name}</button>)}
      </div>
      {notes.length > 0 && <div className="gn-tools">
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Cerca negli appunti" aria-label="Cerca negli appunti" />
        <div className="chip-grid">
          {(['tutti', 'fissati', 'mondo', ...KINDS] as const).map(k => {
            const n = k === 'tutti' ? notes.length : k === 'fissati' ? notes.filter(x => x.pinned).length : k === 'mondo' ? notes.filter(x => x.shared).length : notes.filter(x => x.kind === k).length
            // i filtri vuoti non servono: restano solo quelli con qualcosa dentro (e quello attivo)
            if (k !== 'tutti' && n === 0 && filter !== k) return null
            return (
              <button key={k} type="button" className={`chip ${filter === k ? 'sel' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {k === 'tutti' ? 'Tutti' : k === 'fissati' ? 'Fissati' : k === 'mondo' ? 'Nel Mondo' : NOTE_KIND[k].many}
                <span className="chip-n">{n}</span>
              </button>
            )
          })}
        </div>
      </div>}
      {notes.length === 0 && <p className="empty">Ancora nessun appunto. Prepara la prossima sessione, segnati i PNG con il loro modo di parlare, i luoghi, i segreti della trama.</p>}
      {notes.length > 0 && list.length === 0 && <p className="empty">Nessun appunto con questi filtri.</p>}
      <div className="gn-list">
        {list.map(n => open === n.id
          ? <NoteEditor key={n.id} be={be} campaignId={campaignId} note={n} onChange={update} onClose={() => setOpen(null)} onDelete={() => remove(n)} />
          : (
            <button key={n.id} type="button" className={`gn-card k-${n.kind} ${n.pinned ? 'pinned' : ''} ${n.image_url ? 'has-img' : ''}`} onClick={() => setOpen(n.id)}>
              {n.image_url && <img className="gn-thumb" src={n.image_url} alt="" loading="lazy" />}
              <span className="gn-kind">{[NOTE_KIND[n.kind].name, n.pinned && 'fissato', n.shared && 'nel Mondo'].filter(Boolean).join(', ')}</span>
              <b>{n.title || <em>Senza titolo</em>}</b>
              {n.body && <span className="gn-snip">{n.body.replace(/@\[([^\]]+)\]/g, '$1').slice(0, 140)}{n.body.length > 140 ? '…' : ''}</span>}
            </button>
          ))}
      </div>
    </div>
  )
}

function NoteEditor({ be, campaignId, note, onChange, onClose, onDelete }: {
  be: Backend; campaignId: string; note: GmNote; onChange: (n: GmNote) => void; onClose: () => void; onDelete: () => void
}) {
  const toast = useToast()
  const [n, setN] = useState(note)
  const [state, setState] = useState<'saved' | 'dirty' | 'saving'>('saved')
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const latest = useRef(n)
  latest.current = n
  const area = useRef<HTMLTextAreaElement>(null)
  const secretArea = useRef<HTMLTextAreaElement>(null)
  const mentions = useMentions()
  const indexed = useRef(`${note.title}|${note.shared}|${note.kind}`)

  async function flush() {
    clearTimeout(timer.current)
    const x = latest.current
    setState('saving')
    try {
      const saved = await be.saveGmNote(campaignId, { id: x.id, kind: x.kind, title: x.title, body: x.body, pinned: x.pinned, shared: !!x.shared, secret: x.secret ?? '', image_url: x.image_url ?? null })
      onChange(saved)
      // il nome o la visibilità cambiano cosa si può menzionare
      const key = `${saved.title}|${saved.shared}|${saved.kind}`
      if (key !== indexed.current) { indexed.current = key; mentions?.reload() }
      setState(s => (latest.current === x ? 'saved' : s))
    } catch (e) { setState('dirty'); toast({ text: e instanceof Error ? e.message : String(e), tone: 'error' }) }
  }
  function edit(p: Partial<GmNote>, now = false) {
    setN(x => ({ ...x, ...p }))
    setState('dirty')
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, now ? 0 : 900)
  }
  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); flush() } }, [])
  // il testo cresce mentre scrivi
  useEffect(() => { const a = area.current; if (a) { a.style.height = 'auto'; a.style.height = Math.max(180, a.scrollHeight + 4) + 'px' } }, [n.body])
  useEffect(() => { const a = secretArea.current; if (a) { a.style.height = 'auto'; a.style.height = Math.max(90, a.scrollHeight + 4) + 'px' } }, [n.secret, n.shared])

  const k = NOTE_KIND[n.kind]
  return (
    <article className={`gn-editor k-${n.kind}`}>
      <div className="gn-ed-head">
        <select value={n.kind} onChange={e => edit({ kind: e.target.value as GmNoteKind }, true)} aria-label="Tipo di appunto">
          {KINDS.map(x => <option key={x} value={x}>{NOTE_KIND[x].name}</option>)}
        </select>
        <label className="toggle small"><input type="checkbox" checked={n.pinned} onChange={e => edit({ pinned: e.target.checked }, true)} /> Fissa sul Tavolo</label>
        {n.kind !== 'sessione' && <label className="toggle small"><input type="checkbox" checked={!!n.shared} onChange={e => edit({ shared: e.target.checked }, true)} /> Nel Mondo</label>}
        <span className={`gn-state ${state}`} aria-live="polite">{state === 'saved' ? 'Salvato' : state === 'saving' ? 'Salvataggio…' : 'Modificato'}</span>
      </div>
      <input className="gn-title" value={n.title} maxLength={120} placeholder={k.title} onChange={e => edit({ title: e.target.value })} autoFocus={!n.title} aria-label="Titolo" />
      <NoteImage be={be} campaignId={campaignId} url={n.image_url} onChange={image_url => edit({ image_url }, true)} />
      {n.shared && <p className="hint gn-world-hint">Questa pagina la vedono anche i giocatori nel Mondo. Quello che vuoi tenere per te scrivilo sotto, in Segreti.</p>}
      <MentionArea areaRef={area} className="gn-body" value={n.body} maxLength={20000} placeholder={`${k.body}\nScrivi @ per collegare un PNG, un luogo, un personaggio o un avversario.`} onValue={v => edit({ body: v })} aria-label="Testo" />
      {n.shared && <>
        <p className="field-title gn-secret-title">Segreti <small>li vedi solo tu</small></p>
        <MentionArea areaRef={secretArea} className="gn-body gn-secret" value={n.secret ?? ''} maxLength={20000} placeholder="Quello che i giocatori non devono sapere: vere intenzioni, indizi, colpi di scena." onValue={v => edit({ secret: v })} aria-label="Segreti" />
      </>}
      <MentionLinks text={`${n.body}\n${n.shared ? n.secret ?? '' : ''}`} />
      <div className="btn-row">
        <button className="btn btn-primary small" onClick={async () => { await flush(); onClose() }}>Chiudi</button>
        <button className="btn btn-danger small" onClick={onDelete}>Elimina</button>
      </div>
    </article>
  )
}

/** Immagine di un appunto (la vedono anche i giocatori se la pagina è nel Mondo). */
function NoteImage({ be, campaignId, url, onChange }: { be: Backend; campaignId: string; url?: string | null; onChange: (u: string | null) => void }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  async function choose(f?: File | null) {
    if (!f) return
    setBusy(true)
    try {
      const blob = await prepareImage(f, 1200, 0.85)
      onChange(await be.uploadMedia(campaignId, blob, `pagina.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`))
    } catch (e) { toast({ text: e instanceof Error ? e.message : String(e), tone: 'error' }) }
    finally { setBusy(false) }
  }
  return (
    <div className={`gn-image ${url ? 'set' : ''}`}>
      {url && <img src={url} alt="" />}
      <div className="btn-row">
        <label className={`btn btn-ghost small ${busy ? 'busy' : ''}`}>
          {busy ? 'Caricamento…' : url ? 'Cambia immagine' : 'Aggiungi un’immagine'}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={e => { choose(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        {url && <button className="btn btn-ghost small" onClick={() => onChange(null)}>Togli</button>}
      </div>
    </div>
  )
}

/** Appunti fissati, da tenere sott'occhio sul Tavolo del master. */
export function PinnedNotes({ be, campaignId, href }: { be: Backend; campaignId: string; href: string }) {
  const [notes, setNotes] = useState<GmNote[]>([])
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => { be.listGmNotes(campaignId).then(x => setNotes(x.filter(n => n.pinned))).catch(() => {}) }, [be, campaignId])
  if (!notes.length) return null
  return (
    <section className="panel gn-pinned">
      <div className="section-head"><h2>Appunti fissati</h2><a className="btn-link" href={href}>Tutti gli appunti</a></div>
      {notes.map(n => (
        <details key={n.id} open={open === n.id} onToggle={e => { if ((e.target as HTMLDetailsElement).open) setOpen(n.id) }}>
          <summary><span className="gn-kind">{NOTE_KIND[n.kind].name}</span> {n.title || 'Senza titolo'}</summary>
          <RichText text={n.body} />
        </details>
      ))}
    </section>
  )
}
