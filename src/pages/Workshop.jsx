import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icone from '../components/Icone.jsx'
import BarreJours from '../components/BarreJours.jsx'
import { useEtatWorkshop } from '../components/ProgrammeVerrouille.jsx'
import { tempsAvant, useWorkshop } from '../lib/useWorkshop.js'

/**
 * L'accueil du workshop : la progression J0 → J7, la fiche studio, puis la
 * liste des jours. Une page par jour ensuite (`WorkshopJour.jsx`).
 *
 * Le J0 est ouvert dès la création du compte, puis un jour de plus toutes les
 * 24 h. C'est la base qui le décide (`mon_workshop`), pas le navigateur.
 */
export default function Workshop() {
  const { jours, fiche } = useWorkshop()
  const etat = useEtatWorkshop(true)
  const [, tic] = useState(0)

  // Les comptes à rebours avancent sans recharger la page.
  useEffect(() => {
    const t = setInterval(() => tic((x) => x + 1), 30000)
    return () => clearInterval(t)
  }, [])

  if (!jours) return <p className="text-muted">Chargement…</p>

  const introAFaire = etat && !etat.intro_ok && !etat.dispense && !etat.equipe
  // Le jour à faire : le premier jour ouvert qui n'est pas terminé.
  const aFaire = jours.find((j) => j.ouvert && !j.termine)

  return (
    <>
      <p className="eyebrow">Ton lancement · le workshop</p>
      <h1 className="mt-2 text-[30px] sm:text-[40px]">
        Ton studio de création IA, <span className="mot-cle">en 7 jours</span>
      </h1>
      <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed">
        Un jour = un module. Chaque jour, tu copies un ou plusieurs prompts déjà personnalisés et tu les colles
        dans le bon outil. Un nouveau jour s'ouvre toutes les 24 heures, et un jour ouvert le reste.
      </p>

      <BarreJours jours={jours} fiche={fiche} />

      {/* ---------- Comment ça marche : trois gestes, dans l'ordre ---------- */}
      <section data-comment className="mt-5 rounded-[16px] border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-[17px] sm:text-[19px]">Comment ça marche</h2>
        <ol className="mt-3.5 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {GESTES.map((g, i) => (
            <li key={g.titre} className="flex gap-3 sm:flex-col sm:gap-2.5">
              <span className="num-video !h-[30px] !w-[34px] !text-[13px]">{i + 1}</span>
              <span className="min-w-0">
                <b className="block font-title text-[14.5px] font-bold text-navy">{g.titre}</b>
                <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted">{g.texte}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-line pt-3.5 text-[13.5px] leading-relaxed text-ink">
          <b className="text-navy">Les outils du parcours : </b>
          Base44 pour ton site, ChatGPT pour ton logo, Nano Banana Pro et Google Flow pour tes images et tes
          vidéos. Chaque carte te dit dans lequel coller son prompt.
        </p>
      </section>

      {introAFaire && (
        <section className="carte-phare mt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="text-[20px] sm:text-[22px]">Regarde ton introduction</h2>
              <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed">
                Quelques minutes de vidéo pour bien démarrer.
              </p>
            </div>
            <Link to="/" className="btn whitespace-nowrap">
              Regarder l'introduction
              <Icone nom="fleche" taille={18} />
            </Link>
          </div>
        </section>
      )}

      {fiche !== undefined && !fiche?.complete && (
        <section data-appel-fiche className="mt-5 flex flex-col gap-3 rounded-[16px] border border-accent/45 bg-surface p-4 sm:flex-row sm:items-center sm:p-5">
          <p className="min-w-0 flex-1 text-[14.5px] leading-relaxed text-ink">
            <b className="block font-title text-[15.5px] font-bold text-navy">Remplis ta fiche studio</b>
            Juste après le J0, en 5 minutes. Elle personnalise tous les prompts des jours 1 à 7.
          </p>
          <Link to="/workshop/fiche" className="btn w-full sm:w-auto">
            Remplir ma fiche
            <Icone nom="fleche" taille={18} />
          </Link>
        </section>
      )}

      <ol className="mt-6 space-y-2.5">
        {jours.map((j) => (
          <LigneJour key={j.jour} j={j} phare={aFaire?.jour === j.jour} />
        ))}
      </ol>
    </>
  )
}

/** Ce que l'élève fait, dans l'ordre. */
const GESTES = [
  { titre: 'Remplis ta fiche studio', texte: 'Une seule fois, juste après le J0. Tes prompts se remplissent tout seuls avec tes infos.' },
  { titre: 'Copie, puis colle', texte: 'Chaque jour, suis les étapes : tu copies un prompt et tu le colles dans l’outil écrit sur sa carte.' },
  { titre: 'Vérifie et termine', texte: 'Coche chaque point de « À vérifier », puis clique sur « J’ai terminé ».' },
]

function LigneJour({ j, phare }) {
  const reste = tempsAvant(j.ouvre_le)
  const corps = (
    <>
      <span className={`jour-num ${j.termine || phare ? 'atteint' : ''}`}>
        <small>Jour</small>
        <b>{j.jour}</b>
      </span>
      <span className="min-w-0 flex-1">
        <b className={`block font-title text-[15.5px] font-bold leading-snug ${j.ouvert ? 'text-navy' : 'text-muted'}`}>
          {j.titre}
        </b>
        {j.duree && <span className="mt-0.5 block text-[13px] text-muted">{j.duree}</span>}
        {!j.ouvert && (
          <span className="mt-1 block text-[13px] font-semibold text-muted sm:hidden">
            {reste ? `S'ouvre dans ${reste}` : 'Bientôt'}
          </span>
        )}
      </span>
      {j.termine ? (
        <span className="pill pill-success">
          <Icone nom="valide" taille={12} epaisseur={2.6} /> Terminé
        </span>
      ) : j.ouvert ? (
        <span className={`rond-etat ${phare ? 'bg-grad text-on-accent' : 'border border-line-strong text-navy'}`}>
          <Icone nom="fleche" taille={16} />
        </span>
      ) : (
        <>
          <span className="hidden text-right text-[12px] font-semibold text-muted sm:block">
            {reste ? (
              <>
                s'ouvre dans
                <b className="block font-title text-[13.5px] text-navy">{reste}</b>
              </>
            ) : (
              'Bientôt'
            )}
          </span>
          <span className="rond-etat border border-line-strong text-muted">
            <Icone nom="cadenas" taille={15} />
          </span>
        </>
      )}
    </>
  )
  return (
    <li data-jour={j.jour} data-ouvert={j.ouvert ? 'oui' : 'non'}>
      {j.ouvert ? (
        <Link to={`/workshop/jour/${j.jour}`} className={`ligne-video ${phare ? '!border-accent/60' : ''}`}>
          {corps}
        </Link>
      ) : (
        <div className="ligne-video verrou">{corps}</div>
      )}
    </li>
  )
}
