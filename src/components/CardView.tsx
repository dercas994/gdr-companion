import { DomainSigil } from './DomainSigil'
import type { ReactNode } from 'react'
import type { DomainCard } from '../data'
import { cardName, cardText, DOMAIN_COLOR, domainName, IT } from '../data'

const TYPE_ICON: Record<DomainCard['type'], JSX.Element> = {
  spell: <path d="M8 1.5 L9.6 6.4 L14.5 8 L9.6 9.6 L8 14.5 L6.4 9.6 L1.5 8 L6.4 6.4 Z" />,
  ability: <path d="M3 13.5 L6.5 6 L9 10 L11 7.5 L13.5 13.5 Z M10.5 4.5 a1.6 1.6 0 1 0 0.01 0" />,
  grimoire: <path d="M2.5 3.5 Q5.5 2.5 8 4 Q10.5 2.5 13.5 3.5 V13 Q10.5 12 8 13.5 Q5.5 12 2.5 13 Z M8 4 V13.5" />,
}

export function DomainCardView({ card, selected, onClick, action, dim }: {
  card: DomainCard; selected?: boolean; onClick?: () => void; action?: ReactNode; dim?: boolean
}) {
  const Tag = onClick ? 'button' : 'article'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick}
      className={`dcard t-${card.type} ${selected ? 'sel' : ''} ${dim ? 'dim' : ''}`} style={{ ['--dom' as any]: DOMAIN_COLOR[card.domain] }}
      aria-pressed={onClick ? !!selected : undefined}>
      <header className="dcard-art">
        <span className="dcard-gem" title={`Livello ${card.level}`}><b>{card.level}</b></span>
        <DomainSigil domain={card.domain} className="dcard-art-sig" />
        <span className="dcard-recall" title={`Richiamo: ${card.recall} Stress`}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 1 L3.5 9 H7.5 L6.5 15 L12.5 7 H8.5 Z" /></svg>{card.recall}
        </span>
        <span className="dcard-domain">{domainName(card.domain)}</span>
      </header>
      <div className="dcard-type">
        <svg viewBox="0 0 16 16" aria-hidden="true">{TYPE_ICON[card.type]}</svg>
        {IT.cardType[card.type]}
      </div>
      <h4 className="dcard-name">{cardName(card)}</h4>
      <div className="dcard-text">{cardText(card).split('\n').map((p, i) => <p key={i}>{p}</p>)}</div>
      {action && <div className="dcard-action">{action}</div>}
    </Tag>
  )
}

export function FeatureList({ items, extra }: { items: { name: string; text: string }[]; extra?: (f: { name: string; text: string }) => ReactNode }) {
  return (
    <dl className="features">
      {items.map((f, i) => (
        <div key={i}>
          {f.name && <dt>{f.name}</dt>}
          <dd>{f.text.split('\n').map((p, j) => <p key={j}>{p}</p>)}{extra?.(f)}</dd>
        </div>
      ))}
    </dl>
  )
}
