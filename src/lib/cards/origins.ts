/**
 * Privilegi di origine (stirpe) e comunità giocabili.
 * Chiave: "cls:" + nome italiano del privilegio, come per quelli di classe.
 */
import type { CardAction, CardDef } from '../cardEffects'
import { magP, N, phy, phyP, use } from './h'

const adv = (label = 'Tira con vantaggio'): CardAction[] => [use({ label, bonus: { adv: true } })]
const always = (passive: string): CardDef => ({ actions: [], passive })

export const ORIGIN_FEATURES: Record<string, CardAction[] | CardDef> = {
  // ── Stirpi ──
  'cls:Aura Benedetta': [use({ label: 'Trasforma in Speranza', per: 'longRest', note: 'L’alleato entro Ravvicinata che ha tirato con Paura conta il tiro come con Speranza. ' + N.ally })],
  'cls:Ali Celestiali': [use({ label: 'Speranza invece di Armatura', hope: 1, note: 'Una volta per scena, mentre voli: invece di segnare una Casella Armatura.' })],
  'cls:Scopo Preciso': always('Già calcolato: +1 all’Esperienza scelta.'),
  'cls:Scaglie': [use({ label: '1 PF in meno', stress: 1, note: 'Quando stai per subire un danno Grave.' })],
  'cls:Soffio Elementale': [{ id: 'roll', label: 'Soffia', roll: 'instinct', damage: magP('d8'), note: 'Un bersaglio o un gruppo entro Prossima.' }],
  'cls:Pelle Dura': [use({ label: '2 Stress invece di 1 PF', stress: 2, self: { hp: -1 }, note: 'Con un danno Minore: toglie il PF che hai appena segnato.' })],
  'cls:Resistenza Aumentata': [use({ label: 'Dimezza il danno fisico', hope: 3 })],
  'cls:Pelle di Pietra': always('Già calcolato: +1 al Punteggio Armatura e alle soglie.'),
  'cls:Avvampare': [use({ label: 'Arma in fiamme', stress: 1, bonus: { dmg: '1d6' }, note: 'Fino alla fine della scena l’arma primaria fa +1d6 ai danni: il bonus vale per il prossimo tiro, ricordalo per i successivi.' })],
  'cls:Forza della Burrasca': [use({ label: 'Raffica di vento', stress: 1, note: 'Porta te o un alleato entro Prossima fino a Remota.' })],
  'cls:Occhio del Ciclone': [use({ label: '+1 Evasione', hope: 2, note: 'A te o a un alleato in Mischia, finché non subisce un danno Grave.' })],
  'cls:Sorgente Vitale': [
    use({ label: 'Cura te stesso', stress: 1, per: 'rest', self: { hp: -1 }, note: 'Serve un po’ d’acqua.' }, 'self'),
    use({ label: 'Cura un alleato', stress: 1, per: 'rest', note: 'Serve un po’ d’acqua. ' + N.ally }, 'ally'),
  ],
  'cls:Reazione Istintiva': [use({ label: 'Vantaggio alla reazione', stress: 1, bonus: { adv: true } })],
  'cls:Portafortuna': [use({ label: 'Ritira i Dadi Dualità', hope: 3, note: 'Una volta per sessione, anche per un alleato entro Ravvicinata.' })],
  'cls:Ali': [use({ label: '+2 Evasione', stress: 1, note: 'Mentre voli, contro l’attacco appena dichiarato.' })],
  'cls:Calcio': [use({ label: 'Calcio', stress: 1, bonus: { dmg: '2d6' }, note: 'Dopo un attacco riuscito in Mischia: +2d6 ai danni e spingi te o il bersaglio fino a Prossima.' })],
  'cls:Carica': [use({ label: 'Carica', stress: 1, damage: phy('1d12', { to: 'a tutti i bersagli in Mischia' }), note: 'Dopo un Tiro Agilità riuscito per arrivare in Mischia da Lontana o Remota.' })],
  'cls:Irremovibile': [use({ label: 'Tira il d6', dice: { dice: '1d6', label: 'Irremovibile' }, note: 'Quando stai per segnare uno Stress: con un 6 non lo segni.' })],
  'cls:Cerchio dei Fungril': [{ id: 'roll', label: 'Contatta i Fungril', roll: 'instinct', difficulty: 12 }],
  'cls:Connessione con i Morti': [use({ label: 'Leggi un ricordo', stress: 1 })],
  'cls:Guscio': always('Già calcolato: la Competenza si somma alle soglie.'),
  'cls:Rinchiudersi': [use({ label: 'Rinchiuditi', stress: 1, note: 'Resistenza ai danni fisici, svantaggio ai tiri azione, non puoi muoverti.' })],
  'cls:Resistenza': always('Già calcolato: una casella Punti Ferita in più.'),
  'cls:Dita Agili': [use({ label: 'Ritira il Dado Speranza', hope: 2, note: 'Dopo un Tiro Astuzia.' })],
  'cls:Passo Sfuggente': [use({ label: 'Teletrasportati', note: 'Una volta per scena, in un punto che vedi entro Lontana.' })],
  'cls:Senso del Pericolo': [use({ label: 'Fai ripetere l’attacco', stress: 1, per: 'rest' })],
  'cls:Quadrifoglio': [use({ label: 'Inizio sessione: +1 Speranza', self: { hope: 1 }, note: 'Anche ogni alleato guadagna una Speranza. ' + N.ally })],
  'cls:Vigore': always('Già calcolato: una casella Stress in più.'),
  'cls:Versatilità': [use({ label: 'Ritira (con un’Esperienza)', stress: 1 })],
  'cls:Senzapaura': [use({ label: 'Paura diventa Speranza', stress: 2 })],
  'cls:Volto Spaventoso': adv('Intimidisci con vantaggio'),
  'cls:Istinti Felini': [use({ label: 'Ritira il Dado Speranza', hope: 2, note: 'Dopo un Tiro Agilità.' })],
  'cls:Artigli Retrattili': [{ id: 'roll', label: 'Graffia', roll: 'agility', note: 'Se riesci il bersaglio in Mischia diventa temporaneamente Vulnerabile.' }],
  'cls:Zanne': [use({ label: 'Zanne', hope: 1, bonus: { dmg: '1d6' }, note: 'Dopo un attacco riuscito in Mischia.' })],
  'cls:Lingualunga': [{ id: 'roll', label: 'Colpisci con la lingua', roll: 'finesse', stress: 1, damage: phyP('d12'), note: 'Arma a distanza Ravvicinata.' }],
  'cls:Scalatore Naturale': adv('Equilibrio o arrampicata con vantaggio'),
  'cls:Scioltezza': always('Già calcolato: +1 all’Evasione.'),
  // ── Comunità ──
  'cls:Senza Vincoli': [use({ label: 'Paura diventa Speranza', note: 'Una volta per sessione.' })],
  'cls:Temprata': [use({ label: 'Riposo: −1 PF', self: { hp: -1 } })],
  'cls:Coesa': [use({ label: 'Dona Speranze', per: 'longRest', scale: { by: 'hope', what: 'Speranze (le riceve l’alleato)' }, note: N.ally })],
  'cls:Privilegio': adv(),
  'cls:Acculturato': adv(),
  'cls:Dedizione': [use({ label: 'd20 come Dado Speranza', per: 'rest', note: 'Descrivi come incarni uno dei tuoi principi.' })],
  'cls:Nuova Famiglia': [use({ label: 'Usa l’Esperienza di un alleato', hope: 1, per: 'rest' })],
  'cls:Costanza': adv(),
  'cls:Furfante': adv(),
  'cls:Vivere nel Crepuscolo': adv('Nell’ombra: tira con vantaggio'),
  'cls:Sacca da Viaggio': [use({ label: 'Tira fuori qualcosa', hope: 1, note: 'Una volta per sessione: un oggetto comune utile, deciso con il master.' })],
  'cls:Espressione Coraggiosa': [use({ label: 'Speranza invece di Stress', hope: 1, self: { stress: -1 }, note: 'Una volta per sessione: toglie lo Stress che stavi per segnare.' })],
  'cls:Piè Leggero': adv('Muoviti in silenzio con vantaggio'),
  'cls:Sentire la Marea': {
    tokens: true,
    actions: [
      use({ label: 'Spendi gettoni', scale: { by: 'tokens', what: 'gettoni (+1 al tiro ciascuno)' }, bonusFn: (_c, n) => ({ roll: n }) }, 'spend'),
    ],
  },
}
