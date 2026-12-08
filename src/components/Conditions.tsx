/** Condizioni con un simbolo e un colore, riconoscibili a colpo d'occhio. */

export const CONDITIONS = ['Vulnerabile', 'Trattenuto', 'Nascosto', 'Distratto', 'Stordito', 'Avvelenato', 'In fiamme'] as const

const META: Record<string, { c: string; tip: string; d: JSX.Element }> = {
  Vulnerabile: { c: '#E0625A', tip: 'Chi lo attacca tira con vantaggio', d: <><path d="M12 2.5 L20 5.5 V11.5 C20 16.5 16.5 19.8 12 21.5 C7.5 19.8 4 16.5 4 11.5 V5.5 Z" /><path d="M12.5 6 L10 11 L13.5 12.5 L11 18" /></> },
  Trattenuto: { c: '#C98E5B', tip: 'Non può muoversi, ma può ancora agire', d: <><rect x="3" y="9" width="8" height="6" rx="3" /><rect x="13" y="9" width="8" height="6" rx="3" /><path d="M9 12 H15" /></> },
  Nascosto: { c: '#8E9BB5', tip: 'Chi lo attacca tira con svantaggio', d: <><path d="M3 12 Q12 4 21 12 Q12 20 3 12 Z" /><circle cx="12" cy="12" r="2.6" /><path d="M4 20 L20 4" /></> },
  Distratto: { c: '#C9B458', tip: 'Svantaggio fino a quando non si riprende', d: <><path d="M12 12 m0 0 a1.5 1.5 0 0 1 1.5 1.5 a3 3 0 0 1 -3 3 a4.5 4.5 0 0 1 -4.5 -4.5 a6 6 0 0 1 6 -6 a7.5 7.5 0 0 1 7.5 7.5" /></> },
  Stordito: { c: '#9A6BE0', tip: 'Non può usare reazioni né agire', d: <><path d="M12 3 L13.6 8.4 L19 10 L13.6 11.6 L12 17 L10.4 11.6 L5 10 L10.4 8.4 Z" /><path d="M5 20 Q12 17 19 20" /></> },
  Avvelenato: { c: '#7DC46B', tip: 'Subisce danni o penalità finché dura', d: <><path d="M12 3 Q18 11 18 14.5 A6 6 0 0 1 6 14.5 Q6 11 12 3 Z" /><circle cx="10" cy="14" r="1" /><circle cx="14" cy="15.5" r="1" /></> },
  'In fiamme': { c: '#F08A3C', tip: 'Brucia: subisce danni finché non si spegne', d: <><path d="M12 21.5 C7 21.5 5 18 5 15 C5 11 9 9 9 5 C11.5 6.5 12.5 8.5 12.5 10.5 C13.5 9.5 14 8 14 6.5 C17.5 9 19 12 19 15 C19 18.5 16.5 21.5 12 21.5 Z" /><path d="M12 21.5 C10 21.5 9 20 9 18.5 C9 16.5 11 15.5 12 14 C13 15.5 15 16.5 15 18.5 C15 20 14 21.5 12 21.5 Z" /></> },
}

export const condMeta = (k: string) => META[k] ?? { c: '#A8A0BC', tip: '', d: <circle cx="12" cy="12" r="7" /> }

export function CondIcon({ k, size = 22 }: { k: string; size?: number }) {
  const m = condMeta(k)
  return (
    <svg className="cond-ico" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ color: m.c }}
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{m.d}</svg>
  )
}

/** Le condizioni attive come gettoni (solo lettura). */
export function CondBadges({ list, small }: { list?: string[]; small?: boolean }) {
  if (!list?.length) return null
  return (
    <span className={`cond-badges ${small ? 'small' : ''}`}>
      {list.map(k => (
        <span key={k} className="cond-badge" style={{ ['--cc' as string]: condMeta(k).c }} title={`${k}${condMeta(k).tip ? `: ${condMeta(k).tip}` : ''}`}>
          <CondIcon k={k} size={small ? 15 : 18} /><span>{k}</span>
        </span>
      ))}
    </span>
  )
}

/** Interruttori delle condizioni. */
export function CondToggles({ list, onChange, disabled, compact }: { list: string[]; onChange: (l: string[]) => void; disabled?: boolean; compact?: boolean }) {
  return (
    <div className={`cond-toggles ${compact ? 'compact' : ''}`}>
      {CONDITIONS.map(k => {
        const on = list.includes(k)
        return (
          <button key={k} type="button" disabled={disabled} aria-pressed={on} className={`cond-t ${on ? 'on' : ''}`} style={{ ['--cc' as string]: condMeta(k).c }}
            title={condMeta(k).tip} onClick={() => onChange(on ? list.filter(x => x !== k) : [...list, k])}>
            <CondIcon k={k} size={compact ? 18 : 22} />
            {!compact && <span>{k}</span>}
            {compact && <span className="sr-only">{k}</span>}
          </button>
        )
      })}
    </div>
  )
}
