import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import Icone from '../components/Icone.jsx'
import Anneau from '../components/Anneau.jsx'
import CarteAction from '../components/CarteAction.jsx'
import BandeOutils from '../components/BandeOutils.jsx'
import CarteAccompagnement from '../components/CarteAccompagnement.jsx'
import ProgrammeVerrouille, { useEtatWorkshop } from '../components/ProgrammeVerrouille.jsx'
import { chargerProgramme } from '../lib/programme.js'
import { JOURS_WORKSHOP } from '../lib/marque.js'

/**
 * La page d'accueil de l'élève.
 *
 * L'ordre suit la priorité, pas l'historique des ajouts : où j'en suis, quoi
 * faire maintenant, le coach, mes outils, mon programme, le reste. Un seul
 * bloc porte le poids visuel — la carte d'action — et tout le reste
 * s'efface derrière.
 */
export default function Modules({ member }) {
  const [modules, setModules] = useState(null)
  const [ouvert, setOuvert] = useState(null)
  const etat = useEtatWorkshop(true)

  const charger = useCallback(() => {
    // my_modules() renvoie déjà le pourcentage et l'état du verrou, calculés
    // côté base ; chargerProgramme y ajoute les modules des autres offres.
    chargerProgramme().then(({ modules: data }) => {
      setModules(data)
      const suite = data.filter((m) => !m.is_intro && !m.is_bonus && !m.hors_formule)
      const prochain = suite.find((m) => m.unlocked && m.completion < 1)
      setOuvert((avant) => avant ?? prochain?.id ?? suite[0]?.id ?? null)
    })
  }, [])

  useEffect(() => {
    charger()
  }, [charger])

  if (!modules) return <p className="text-muted">Chargement du programme…</p>

  const intros = modules.filter((m) => m.is_intro)
  const programme = modules.filter((m) => !m.is_intro && !m.is_bonus)
  // Les modules de la formule de l'élève : eux seuls comptent dans sa
  // progression. Les autres sont affichés, fermés, avec leur offre.
  const parcours = programme.filter((m) => !m.hors_formule)
  const bonus = modules.filter((m) => m.is_bonus)
  // Pourquoi un module de la formule est fermé : le jour de déblocage pas
  // encore atteint.
  const raison =
    etat && !etat.equipe && !etat.dispense && etat.jour < etat.jour_deblocage
      ? `S'ouvre au jour ${etat.jour_deblocage} de ton lancement`
      : 'Pas encore ouvert'
  const faits = parcours.filter((m) => m.completion >= 1).length
  const termine = parcours.length > 0 && faits === parcours.length
  const avancement = parcours.length ? faits / parcours.length : 0
  const workshopOuvert = etat && !etat.equipe && etat.jour >= JOURS_WORKSHOP

  const resteDuProgramme =
    etat && !etat.dispense && !etat.equipe && etat.jour < etat.jour_deblocage

  const premierHors = programme.findIndex((m) => m.hors_formule)

  return (
    <>
      {/* ---------- Où j'en suis ---------- */}
      <div className="flex items-center gap-4 sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{dateDuJour()}</p>
          <h1 className="mt-2 text-[30px] sm:text-[40px]">
            Bonjour{member?.first_name ? <> <span className="mot-cle">{member.first_name}</span></> : ''}
          </h1>
        </div>

        {/* Sur téléphone : un seul anneau à côté du titre. Sur ordinateur :
            les deux compteurs, détaillés. */}
        <Anneau
          valeur={avancement}
          taille={58}
          texte={`${Math.round(avancement * 100)}%`}
          className="sm:hidden"
        />

        <div className="hidden items-center gap-6 sm:flex">
          <Compteur
            valeur={avancement}
            titre="Programme"
            detail={`${faits} / ${parcours.length} modules`}
            texte={`${Math.round(avancement * 100)}%`}
          />
          {etat && !etat.dispense && !etat.equipe && (
            <>
              <span className="h-10 w-px bg-line" />
              <Compteur
                valeur={etat.jour / JOURS_WORKSHOP}
                titre="Ton lancement"
                detail={etat.jour >= JOURS_WORKSHOP ? 'Tous les jours ouverts' : `Jour ${etat.jour} / ${JOURS_WORKSHOP}`}
                texte={`${etat.jour}/${JOURS_WORKSHOP}`}
              />
            </>
          )}
        </div>
      </div>

      {/* Deux tuiles chiffrées, seulement sur téléphone */}
      <div className="mt-4 flex gap-2.5 sm:hidden">
        <TuileChiffre titre="Programme" valeur={faits} total={parcours.length} />
        {etat && !etat.dispense && !etat.equipe && (
          <TuileChiffre titre="Lancement" valeur={`J${etat.jour}`} total={JOURS_WORKSHOP} />
        )}
      </div>

      {/* ---------- Quoi faire maintenant ---------- */}
      <CarteAction
        etat={etat}
        intros={intros}
        parcours={parcours}
        introFaite
        onOuvrirModule={(id) => {
          document.getElementById(`module-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }}
      />

      {/* ---------- Les outils ---------- */}
      <BandeOutils />

      {/* ---------- Ouvert dès l'arrivée ---------- */}
      {bonus.length > 0 && (
        <section className="mt-10">
          <p className="eyebrow">Ouvert dès maintenant</p>
          <h2 className="mt-1.5 text-[20px]">À regarder en parallèle de ton workshop</h2>
          <p className="mt-1 text-[13.5px] text-muted">
            Ces vidéos sont ouvertes dès ton arrivée, sans attendre les jours suivants.
          </p>

          <div className="mt-4 flex flex-col gap-3">
            {bonus.map((m) =>
              m.unlocked ? (
                <section key={m.id} id={`module-${m.id}`} className="card overflow-hidden">
                  <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-grad text-on-accent">
                      <Icone nom="lecture" taille={15} epaisseur={2.2} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block font-display text-[16px] font-bold text-navy">{m.title}</b>
                      <span className="text-[12.5px] text-muted">
                        {m.lesson_count} vidéo{m.lesson_count > 1 ? 's' : ''}
                      </span>
                    </span>
                  </div>
                  <div className="pt-2.5">
                    <ListeLecons moduleId={m.id} />
                  </div>
                </section>
              ) : (
                <div key={m.id} className="ligne-video verrou">
                  <span className="grid h-[38px] w-[38px] flex-none place-items-center rounded-xl bg-panel text-muted">
                    <Icone nom="cadenas" taille={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block font-title text-[15px] font-bold text-muted">
                      {m.lesson_count} vidéo{m.lesson_count > 1 ? 's' : ''} bonus
                    </b>
                    <span className="text-[13px] text-muted">{raison}</span>
                  </span>
                </div>
              ),
            )}

      {/* ---------- Le programme ---------- */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Ton espace</p>
            <h2 className="mt-1.5 text-[24px] sm:text-[28px]">
              Ton <span className="mot-cle">programme</span>
            </h2>
          </div>
          <p className="text-[13px] text-muted">
            <b className="font-display text-navy">{faits}</b> / {parcours.length} modules terminés
          </p>
        </div>

        {resteDuProgramme && (
          <div className="mt-4">
            <ProgrammeVerrouille etat={etat} />
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {programme.map((m, i) => (
            <div key={m.id} className="contents">
              {i === premierHors && <SeparateurOffres />}
              <CarteModule
                id={`module-${m.id}`}
                module={m}
                numero={i + 1}
                raison={raison}
                prochaine={ouvert === m.id}
              />
            </div>
          ))}
        </div>
      </section>

          </div>
        </section>
      )}

      <CarteAccompagnement visible={termine || workshopOuvert} />
    </>
  )
}

/** Entre les modules de la formule et ceux des autres offres. */
function SeparateurOffres() {
  return (
    <div className="col-span-full mt-4 flex items-center gap-3 px-1">
      <span className="barres" aria-hidden="true" />
      <p className="text-[13px] font-semibold text-navy">
        Dans les autres offres
        <span className="ml-2 font-normal text-muted">Ces modules ne sont pas dans ta formule.</span>
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function Compteur({ valeur, titre, detail, texte, couleur }) {
  return (
    <div className="flex items-center gap-3">
      <Anneau valeur={valeur} taille={52} texte={texte} couleur={couleur} />
      <span className="text-[13px] leading-tight text-muted">
        {titre}
        <b className="block font-title text-[15px] font-semibold text-navy">{detail}</b>
      </span>
    </div>
  )
}

function TuileChiffre({ titre, valeur, total }) {
  return (
    <div className="card flex-1 px-3.5 py-3">
      <p className="eyebrow">{titre}</p>
      <p className="mt-1 font-display text-[19px] font-bold text-navy">
        {valeur}
        <span className="text-[13px] text-muted"> / {total}</span>
      </p>
    </div>
  )
}

function CarteModule({ id, module: m, numero, raison, prochaine }) {
  const part = Number(m.completion) || 0
  const fini = part >= 1
  const navigate = useNavigate()
  const total = Number(m.lesson_count) || 0
  const num = String(numero).padStart(2, '0')

  // Un appui ouvre la première vidéo pas encore vue du module (la première
  // s'il est fini) : le lecteur enchaîne ensuite les suivantes.
  async function ouvrir() {
    const [{ data: lecons }, { data: vues }] = await Promise.all([
      supabase.from('lessons').select('id').eq('module_id', m.id).order('position'),
      supabase.from('lesson_progress').select('lesson_id'),
    ])
    const deja = new Set((vues || []).map((v) => v.lesson_id))
    const cible = (lecons || []).find((l) => !deja.has(l.id)) || lecons?.[0]
    if (cible) navigate(`/lecon/${cible.id}`)
  }

  const videos = `${total} vidéo${total > 1 ? 's' : ''}`

  if (!m.unlocked) {
    // Un module d'une autre offre : on dit laquelle le débloque.
    const pourquoi = m.hors_formule
      ? m.offre
        ? <>Inclus dans l'offre <b className="font-semibold text-ink">{m.offre}</b></>
        : 'Pas dans ta formule'
      : raison
    return (
      <div id={id} className="tuile verrou">
        <div className="couverture">
          <span className="numero">{num}</span>
          {total > 0 && <span className="coin pill pill-muted">{videos}</span>}
          <span className="action rond-etat border border-line-strong text-muted">
            <Icone nom="cadenas" taille={16} />
          </span>
        </div>
        <div className="flex-1 px-4 py-3.5">
          <b className="block font-title text-[15px] font-semibold leading-snug text-muted">{m.title}</b>
          <span className="mt-1 block text-[13px] text-muted">{pourquoi}</span>
        </div>
      </div>
    )
  }

  const etat = fini
    ? 'Terminé'
    : prochaine
    ? total > 1 && m.done_count > 0
      ? `Ta prochaine vidéo · ${m.done_count} sur ${total}`
      : 'Ta prochaine vidéo'
    : m.done_count > 0
    ? `${m.done_count} sur ${total} vues`
    : 'À regarder'

  return (
    <button id={id} onClick={ouvrir} className={`tuile ${prochaine && !fini ? 'prochaine' : ''}`}>
      <div className={`couverture ${fini ? 'fait' : ''}`}>
        <span className="numero">{num}</span>
        <span className={`coin pill ${fini ? 'pill-success' : 'pill-muted'}`}>
          {fini ? <><Icone nom="valide" taille={12} epaisseur={2.6} /> Vu</> : videos}
        </span>
        <span
          className={`action rond-etat ${
            prochaine && !fini ? 'bg-grad text-on-accent' : 'border border-line-strong bg-canvas text-navy'
          }`}
        >
          <Icone nom="lecture" taille={15} epaisseur={2.2} />
        </span>
        {part > 0 && <span className="progres" style={{ width: `${Math.round(part * 100)}%` }} />}
      </div>
      <div className="flex-1 px-4 py-3.5">
        <b className="block font-title text-[15px] font-semibold leading-snug text-navy">{m.title}</b>
        <span className={`mt-1 block text-[13px] ${prochaine && !fini ? 'font-semibold text-accent-light' : 'text-muted'}`}>
          {etat}
        </span>
      </div>
    </button>
  )
}

function ListeLecons({ moduleId }) {
  const [lignes, setLignes] = useState(null)

  useEffect(() => {
    let vivant = true
    Promise.all([
      supabase
        .from('lessons')
        .select('id, position, title, duration_seconds')
        .eq('module_id', moduleId)
        .order('position'),
      supabase.from('lesson_progress').select('lesson_id'),
    ]).then(([lecons, progres]) => {
      if (!vivant) return
      const vues = new Set((progres.data || []).map((p) => p.lesson_id))
      setLignes((lecons.data || []).map((l) => ({ ...l, vue: vues.has(l.id) })))
    })
    return () => {
      vivant = false
    }
  }, [moduleId])

  if (!lignes) return <p className="px-5 pb-5 text-sm text-muted">Chargement…</p>

  // La leçon à reprendre : la première non vue.
  const suivante = lignes.find((l) => !l.vue)?.id

  return (
    <div className="px-2.5 pb-3 sm:px-3">
      {lignes.map((l, i) => {
        const active = l.id === suivante
        return (
          <Link
            key={l.id}
            to={`/lecon/${l.id}`}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
              active ? 'bg-accent-pastel' : 'hover:bg-panel'
            }`}
          >
            <span
              className={`grid h-6 w-6 flex-none place-items-center rounded-full ${
                l.vue ? 'bg-success-bg text-success' : active ? 'bg-grad text-on-accent' : 'bg-canvas text-muted'
              }`}
            >
              {l.vue ? (
                <Icone nom="valide" taille={13} epaisseur={2.4} />
              ) : active ? (
                <Icone nom="lecture" taille={13} />
              ) : (
                <span className="text-[11px] font-bold">{i + 1}</span>
              )}
            </span>

            <span
              className={`min-w-0 flex-1 text-[14px] ${
                active ? 'font-bold text-navy' : l.vue ? 'text-ink' : 'text-muted'
              }`}
            >
              {l.title}
            </span>

            {l.duration_seconds > 0 && (
              <span className="flex-none text-xs text-muted">
                {Math.round(l.duration_seconds / 60)} min
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
}

function dateDuJour() {
  return new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}
