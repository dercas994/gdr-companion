import { useKobEntries, type KbSheet } from '../../lib/kob'
import { Avatar } from '../Portrait'
import { SchoolCrest } from './Crest'

/** Tessera da studente: in cima alla scheda di Kids on Brooms. */
export function StudentCard({ campaignId, id, name, s, grado }: { campaignId: string; id: string; name: string; s: KbSheet; grado?: string }) {
  const { items } = useKobEntries(campaignId)
  const school = items.find(e => e.kind === 'scuola' && e.slot === 'nome')?.text?.trim() || 'Scuola di magia'
  const num = (parseInt(id.replace(/\D/g, '').slice(0, 6) || '0', 10) % 9000) + 1000
  return (
    <header className="kb-student">
      <div className="kbs-top">
        <SchoolCrest name={school} size={40} />
        <div><b>{school}</b><small>Tessera dello studente</small></div>
      </div>
      <div className="kbs-body">
        <div className="kbs-photo"><Avatar url={s.portrait_url} name={name} accent={s.accent} accent2={s.accent2} size={92} /></div>
        <dl>
          <div className="wide"><dt>Nome</dt><dd><h1 className="char-name">{name}</h1></dd></div>
          {s.tipo && <div><dt>Tipo</dt><dd>{s.tipo}</dd></div>}
          {grado && <div><dt>Grado</dt><dd>{grado}</dd></div>}
          {s.eta && <div><dt>Età</dt><dd>{s.eta} anni</dd></div>}
          {s.pronomi && <div><dt>Pronomi</dt><dd>{s.pronomi}</dd></div>}
          {s.scopa?.nome && <div><dt>Scopa</dt><dd>“{s.scopa.nome}”</dd></div>}
        </dl>
      </div>
      <div className="kbs-foot">
        <span className="kbs-code" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ width: ((num * (i + 3)) % 3) + 1 }} />)}</span>
        <span className="kbs-num">N. {num}</span>
        <span className="kbs-stamp" aria-hidden="true">Valida</span>
      </div>
    </header>
  )
}
