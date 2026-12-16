import { Link } from 'react-router-dom'
import Icone from '../components/Icone.jsx'
import Anneau from '../components/Anneau.jsx'
import Compte from '../components/CompteJour.jsx'
import { useEtatWorkshop } from '../components/ProgrammeVerrouille.jsx'
import { useWorkshop } from '../lib/useWorkshop.js'
import { lecteur } from '../lib/lecteur.js'
import { COMMENT_CA_MARCHE, JOURS } from '../lib/atelier.js'
import { JOURS_WORKSHOP, NOM_APP } from '../lib/marque'

/**
 * « Ton outil Régie, en 7 jours » : l'accueil du parcours, puis une page par
 * jour (`WorkshopJour.jsx`) et la page « Si ça ne marche pas »
 * (`WorkshopSecours.jsx`).
 *
 * Un jour s'ouvre à minuit chez l'élève. C'est la base qui le décide
 * (`mon_workshop`), pas le navigateur : le prompt d'un jour à venir n'est
 * tout simplement pas renvoyé. Changer l'heure de son ordinateur ne donne
 * rien.
 *
 * Le jour 1 s'ouvre dès l'inscription. Le jour 0 est ouvert à tous : il se
 * fait en général pendant l'appel, mais certains ne l'ont pas fait ou
 * doivent recommencer.
 */
export default function Workshop() {
  const { jours, reglages } = useWorkshop()
  const etat = useEtatWorkshop(true)

  if (!jours) return <p className="text-muted">Chargement…</p>

  const faits = jours.filter((j) => j.ouvert).length
  const parJour = new Map(jours.map((j) => [j.jour, j]))

  // L'introduction n'est pas vue : c'est elle qui retient tout. On le dit
  // ici, en grand.
  const introAFaire = etat && !etat.intro_ok && !etat.dispense && !etat.equipe

  return (
    <>
      <p className="eyebrow">Ton lancement</p>
      <h1 className="mt-2 text-[30px] sm:text-[40px]">
        Ton outil {NOM_APP}, <span className="mot-cle">en {JOURS_WORKSHOP} jours</span>
      </h1>
      <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed">
        Un jour après l'autre, tu construis avec l'IA ton outil de travail de créateur : tes
        idées de contenus, tes prompts et ton coach, tes tarifs, la fiche de ton avatar, tes
        clients, ton calendrier de publication, puis ton tableau de bord.
      </p>

      {/* ---------- Comment ça marche : trois gestes, puis les règles ---------- */}
      <section className="mt-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GESTES.map((g, i) => (
            <div key={g.titre} className="card flex items-start gap-3.5 p-4 sm:flex-col sm:gap-3 sm:p-5">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-[12px] bg-accent-pastel text-accent-light">
                <Icone nom={g.icone} taille={19} />
              </span>
              <span className="min-w-0">
                <b className="block font-display text-[16px] font-bold text-navy">
                  <span className="mot-cle">{i + 1}.</span> {g.titre}
                </b>
                <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted">{g.texte}</span>
              </span>
            </div>
          ))}
        </div>

        <details className="group mt-3 rounded-[14px] border border-line bg-surface">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center gap-3 px-4 text-[14px] font-semibold text-navy sm:px-5">
            <span className="flex-1">Les règles du parcours</span>
            <span className="rotate-90 text-muted transition group-open:-rotate-90">
              <Icone nom="fleche" taille={16} />
            </span>
          </summary>
          <ul className="space-y-2.5 px-4 pb-4 sm:px-5">
            {COMMENT_CA_MARCHE.map((point) => (
              <li key={point} className="flex gap-3 text-[14px] leading-relaxed text-ink">
                <span aria-hidden="true" className="mt-[9px] h-[5px] w-[5px] flex-none rounded-full bg-accent" />
                <span className="min-w-0">{point}</span>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {introAFaire ? (
        <section className="carte-phare mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="text-[20px] sm:text-[22px]">Regarde ton introduction</h2>
              <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed">
                Quelques minutes de vidéo pour bien démarrer ton lancement.
              </p>
            </div>
            <Link to="/" className="btn whitespace-nowrap">
              Regarder l'introduction
              <Icone nom="fleche" taille={18} />
            </Link>
          </div>
        </section>
      ) : (
        <div className="card mt-6 flex flex-wrap items-center gap-4 p-5">
          <Anneau valeur={faits / JOURS_WORKSHOP} taille={48} texte={faits} />
          <p className="min-w-0 flex-1 text-sm">
            <b className="block font-title text-[15px] font-bold text-navy">
              {faits >= JOURS_WORKSHOP
                ? 'Tes jours sont tous ouverts'
                : `Tu en es au jour ${faits} / ${JOURS_WORKSHOP}`}
            </b>
            <span className="text-muted">
              {faits >= JOURS_WORKSHOP
                ? 'Tu peux avancer à ton rythme.'
                : 'Le jour suivant s’ouvre cette nuit, à minuit.'}
            </span>
          </p>
        </div>
      )}

      {reglages?.video_systeme_url && <VideoSysteme url={reglages.video_systeme_url} />}

      <ol className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {JOURS.map((page) => {
          const j = parJour.get(page.jour)
          return (
            <CarteJour
              key={page.jour}
              page={page}
              ouvert={page.jour === 0 || !!j?.ouvert}
              ouvreLe={j?.ouvre_le}
              capture={!!j?.capture_faite}
              phare={page.jour === faits}
            />
          )
        })}
      </ol>

      <Link to="/workshop/si-ca-ne-marche-pas" className="ligne-video mt-8">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-panel text-accent">
          <Icone nom="prompt" taille={20} />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block font-title text-[15px] font-bold text-navy">Si ça ne marche pas</b>
          <span className="text-[13px] text-muted">De quoi te débloquer seul, à tout moment.</span>
        </span>
        <Icone nom="fleche" taille={18} className="flex-none text-navy" />
      </Link>

    </>
  )
}

function CarteJour({ page, ouvert, ouvreLe, capture, phare }) {
  const couverture = (
    <div className={`couverture ${capture ? 'fait' : ''}`}>
      <span className="numero">
        <small>J</small>
        {page.jour}
      </span>
      {capture ? (
        <span className="coin pill pill-success">
          <Icone nom="valide" taille={12} epaisseur={2.6} /> Validé
        </span>
      ) : !ouvert ? (
        <span className="coin">
          <Compte ouvreLe={ouvreLe} />
        </span>
      ) : null}
      <span
        className={`action rond-etat ${
          !ouvert ? 'border border-line-strong text-muted' : phare ? 'bg-grad text-on-accent' : 'border border-line-strong bg-canvas text-navy'
        }`}
      >
        <Icone nom={ouvert ? 'fleche' : 'cadenas'} taille={16} />
      </span>
    </div>
  )
  const texte = (
    <div className="flex-1 px-4 py-3.5">
      <b className={`block font-title text-[15px] font-bold leading-snug ${ouvert ? 'text-navy' : 'text-muted'}`}>
        {page.titre}
      </b>
      <span className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{page.construit}</span>
    </div>
  )

  return (
    <li>
      {ouvert ? (
        <Link to={`/workshop/jour/${page.jour}`} className={`tuile ${phare ? 'prochaine' : ''}`}>
          {couverture}
          {texte}
        </Link>
      ) : (
        <div className="tuile verrou">
          {couverture}
          {texte}
        </div>
      )}
    </li>
  )
}

/** Les trois gestes de chaque jour. */
const GESTES = [
  { icone: 'copier', titre: 'Copie', texte: 'Le prompt du jour, avec le bouton de la page du jour.' },
  { icone: 'prompt', titre: 'Colle', texte: `Dans le chat de ton app ${NOM_APP}, puis attends la fin.` },
  { icone: 'valide', titre: 'Montre', texte: 'Sers-toi de ta nouvelle page, puis dépose ta capture.' },
]

/** La vidéo à regarder avant le jour 1 : elle explique le système. */
function VideoSysteme({ url }) {
  return (
    <section className="carte-phare mt-6">
      <span className="pill pill-accent">
        <Icone nom="lecture" taille={14} /> À regarder d'abord
      </span>
      <h2 className="mt-3 text-[19px] sm:text-[22px]">Comment se passe ton lancement</h2>
      <div className="mt-4 aspect-video overflow-hidden rounded-[12px] bg-black">
        <iframe
          src={lecteur(url)}
          title="Vidéo : comment se passe ton lancement"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </section>
  )
}
