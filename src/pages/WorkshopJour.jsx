import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Icone from '../components/Icone.jsx'
import BarreJours from '../components/BarreJours.jsx'
import ReglesOr from '../components/ReglesOr.jsx'
import CartePrompt, { CarteManuelle } from '../components/CartePrompt.jsx'
import VideoRessource from '../components/VideoRessource.jsx'
import { enregistrerAvancement, tempsAvant, useWorkshop } from '../lib/useWorkshop.js'
import { FICHE_VIDE, valeurs } from '../lib/fiche.js'
import { lecteur } from '../lib/lecteur.js'

/**
 * La page d'un jour, toujours dans le même ordre : le titre, la durée et
 * l'objectif ; la vidéo s'il y en a une ; les étapes numérotées ; les prompts,
 * un par carte ; « À vérifier » ; « Si ça ne marche pas » ; « J'ai terminé » ;
 * puis le jour suivant.
 *
 * Tout le contenu vient de la base (`mon_workshop`), qui ne le renvoie que
 * pour un jour ouvert.
 */
export default function WorkshopJour() {
  const { n } = useParams()
  const num = Number(n)
  const { jours, fiche, recharger } = useWorkshop()
  const [cases, setCases] = useState([])
  const [termine, setTermine] = useState(false)
  const [erreur, setErreur] = useState('')

  const j = jours?.find((x) => x.jour === num)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [num])

  // Ce qui est en base fait foi à l'arrivée sur un jour. Ensuite, c'est la
  // page qui mène : chaque clic part de l'état le plus récent (`etat`), et
  // les enregistrements se suivent un par un, sans se croiser.
  const etat = useRef({ cases: [], termine: false })
  const file = useRef(Promise.resolve())
  const charge = j ? j.jour : null
  useEffect(() => {
    if (charge === null) return
    etat.current = { cases: Array.isArray(j.cases) ? j.cases : [], termine: !!j.termine }
    setCases(etat.current.cases)
    setTermine(etat.current.termine)
    setErreur('')
  }, [charge]) // eslint-disable-line react-hooks/exhaustive-deps

  const vals = useMemo(() => valeurs(fiche?.donnees || FICHE_VIDE), [fiche])

  if (!Number.isInteger(num) || num < 0 || num > 7) return <Navigate to="/workshop" replace />
  if (!jours || fiche === undefined) return <p className="text-muted">Chargement…</p>
  if (!j) return <Navigate to="/workshop" replace />

  const precedent = jours.find((x) => x.jour === num - 1)
  const suivant = jours.find((x) => x.jour === num + 1)
  const aVerifier = Array.isArray(j.a_verifier) ? j.a_verifier : []
  const etapes = Array.isArray(j.etapes) ? j.etapes : []
  const prompts = Array.isArray(j.prompts) ? j.prompts : []
  const depannage = Array.isArray(j.depannage) ? j.depannage : []
  const toutCoche = aVerifier.every((_, i) => cases.includes(i))
  const nbPrompts = prompts.filter((x) => x.type !== 'manuel').length

  function sauver(nouvellesCases, nouveauTermine) {
    etat.current = { cases: nouvellesCases, termine: nouveauTermine }
    setCases(nouvellesCases)
    setTermine(nouveauTermine)
    file.current = file.current.then(async () => {
      const { cases: c, termine: t } = etat.current
      const e = await enregistrerAvancement(num, c, t)
      setErreur(e ? `Enregistrement impossible : ${e}` : '')
      if (!e) await recharger()
    })
  }
  const basculer = (i) => {
    const avant = etat.current.cases
    const nouvelles = avant.includes(i) ? avant.filter((c) => c !== i) : [...avant, i].sort((a, b) => a - b)
    // Décocher une case rouvre le jour : « terminé » veut dire « tout est vérifié ».
    sauver(nouvelles, etat.current.termine && aVerifier.every((_, k) => nouvelles.includes(k)))
  }

  return (
    <div className="max-w-[860px]">
      <Link
        to="/workshop"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy"
      >
        <span className="rotate-180"><Icone nom="fleche" taille={15} /></span>
        Tous les jours
      </Link>

      {/* ---------- 1. Le titre, la durée et l'objectif ---------- */}
      <header className="mt-2 flex items-start gap-4">
        <span className={`jour-num ${j.ouvert ? 'atteint' : ''}`}>
          <small>Jour</small>
          <b>{num}</b>
        </span>
        <div className="min-w-0">
          <h1 data-titre-jour className="text-[25px] leading-tight sm:text-[34px]">
            Jour {num} · {j.titre}
          </h1>
          {j.duree && (
            <p className="mt-2 inline-flex items-center gap-2 text-[13.5px] font-semibold text-muted">
              <Icone nom="cible" taille={15} />
              {j.duree}
            </p>
          )}
        </div>
      </header>
      {j.objectif && (
        <p data-objectif className="mt-4 max-w-[68ch] text-[15.5px] leading-relaxed text-navy">
          <b className="font-semibold text-accent">Objectif : </b>
          {j.objectif}
        </p>
      )}

      <BarreJours jours={jours} actuel={num} fiche={fiche} />

      {!j.ouvert ? (
        <div data-jour-ferme className="ligne-video verrou mt-5">
          <Icone nom="cadenas" taille={18} className="flex-none text-muted" />
          <p className="min-w-0 flex-1 text-[14.5px] text-navy">
            {tempsAvant(j.ouvre_le) ? `Le Jour ${num} s'ouvre dans ${tempsAvant(j.ouvre_le)}.` : `Le Jour ${num} n'est pas encore ouvert.`}
          </p>
        </div>
      ) : (
        <>
          <ReglesOr rappel={num > 0} />

          {num > 0 && precedent && !precedent.termine && (
            <p data-ordre className="mt-4 rounded-[14px] border border-dashed border-line-strong bg-panel p-4 text-[14.5px] leading-relaxed text-navy">
              Tu n'as pas encore terminé le Jour {num - 1}. Fais les jours dans l'ordre : chaque prompt s'appuie sur
              le précédent.{' '}
              <Link to={`/workshop/jour/${num - 1}`} className="font-bold text-accent underline underline-offset-2">
                Retourner au Jour {num - 1}
              </Link>
            </p>
          )}

          {/* ---------- 2. La vidéo ---------- */}
          {j.video_url && (
            <section data-video className="mt-6">
              <h2 className="text-[19px] sm:text-[21px]">La vidéo du jour</h2>
              <div className="mt-3">
                {j.video_url.startsWith('ressource:') ? (
                  <VideoRessource cle={j.video_url.slice('ressource:'.length)} titre={`Vidéo du Jour ${num}`} />
                ) : (
                  <div className="aspect-video overflow-hidden rounded-[14px] border border-line bg-black">
                    <iframe src={lecteur(j.video_url)} title={`Vidéo du Jour ${num}`} allow="fullscreen" allowFullScreen className="h-full w-full border-0" />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ---------- 3. Les étapes ---------- */}
          {!!etapes.length && (
            <section data-etapes className="mt-7">
              <h2 className="text-[19px] sm:text-[21px]">Les étapes</h2>
              <ol className="mt-3 rounded-[16px] border border-line bg-surface p-4 sm:p-5">
                {etapes.map((texte, i) => (
                  <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {i < etapes.length - 1 && (
                      <span aria-hidden="true" className="absolute bottom-0 left-[16px] top-8 w-px bg-line-strong" />
                    )}
                    <span className="num-video !h-[30px] !w-[34px] !text-[13px]">{i + 1}</span>
                    <p className="min-w-0 flex-1 pt-[4px] text-[14.5px] leading-relaxed text-navy">{texte}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* ---------- 4. Les prompts ---------- */}
          {!!prompts.length && (
            <section data-prompts className="mt-7">
              <h2 className="text-[19px] sm:text-[21px]">{prompts.length > 1 ? 'Tes prompts du jour' : 'Ton prompt du jour'}</h2>
              {prompts.map((p) =>
                p.type === 'manuel' ? (
                  <CarteManuelle key={p.ordre} prompt={p} numero={`${num}.${p.ordre}`}>
                    {num === 7 && (
                      <Link to="/outils" className="btn-ghost mt-4 w-full sm:w-auto">
                        <Icone nom="ressources" taille={18} />
                        Ouvrir « Outils et ressources »
                      </Link>
                    )}
                  </CarteManuelle>
                ) : (
                  <CartePrompt
                    key={p.ordre}
                    prompt={p}
                    numero={`${num}.${p.ordre}`}
                    rang={nbPrompts > 1 ? `Prompt ${prompts.filter((x) => x.type !== 'manuel' && x.ordre <= p.ordre).length} sur ${nbPrompts}` : null}
                    vals={vals}
                    ficheRequise={num > 0}
                    ficheComplete={!!fiche?.complete}
                  />
                ),
              )}
            </section>
          )}

          {num === 0 && (
            <section data-appel-fiche className="mt-4 rounded-[16px] border border-accent/45 bg-surface p-4 sm:p-5">
              <h3 className="text-[17px] font-bold">Ta fiche studio</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink">
                Elle personnalise tous les prompts des jours suivants. Tu la remplis une seule fois, en 5 minutes.
              </p>
              <Link to="/workshop/fiche" className={`${fiche?.complete ? 'btn-ghost' : 'btn'} mt-3 w-full sm:w-auto`}>
                {fiche?.complete ? 'Voir ou modifier ma fiche studio' : 'Remplir ma fiche studio'}
                <Icone nom="fleche" taille={18} />
              </Link>
            </section>
          )}

          {/* ---------- 5. À vérifier ---------- */}
          {!!aVerifier.length && (
            <section data-verifier className="mt-7">
              <h2 className="text-[19px] sm:text-[21px]">À vérifier avant de continuer</h2>
              <ul className="mt-3 space-y-2">
                {aVerifier.map((texte, i) => {
                  const coche = cases.includes(i)
                  return (
                    <li key={i}>
                      <label
                        className={`flex min-h-[52px] cursor-pointer items-center gap-3.5 rounded-[14px] border px-4 py-3 transition ${
                          coche ? 'border-accent/50 bg-accent-pastel' : 'border-line bg-surface'
                        }`}
                      >
                        <input type="checkbox" className="peer sr-only" checked={coche} onChange={() => basculer(i)} />
                        <span
                          aria-hidden="true"
                          className={`grid h-6 w-6 flex-none place-items-center rounded-[7px] border-2 peer-focus-visible:ring-4 peer-focus-visible:ring-accent/30 ${
                            coche ? 'border-transparent bg-grad text-on-accent' : 'border-line-strong'
                          }`}
                        >
                          {coche && <Icone nom="valide" taille={15} epaisseur={2.8} />}
                        </span>
                        <span className="min-w-0 text-[14.5px] leading-relaxed text-navy">{texte}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {/* ---------- 6. Si ça ne marche pas ---------- */}
          <details data-depannage className="group mt-7 rounded-[14px] border border-line bg-surface">
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-3 px-4 text-[15.5px] font-bold text-navy sm:px-5">
              <Icone nom="outil" taille={18} className="text-muted" />
              <span className="flex-1">Si ça ne marche pas</span>
              <span className="rotate-90 text-muted transition group-open:-rotate-90">
                <Icone nom="fleche" taille={16} />
              </span>
            </summary>
            <div className="px-4 pb-4 sm:px-5">
              {depannage.length ? (
                depannage.map((d, i) => (
                  <CartePrompt
                    key={i}
                    numero={`${num}.sos${i + 1}`}
                    prompt={{ titre: d.titre, texte: d.texte, consigne: d.consigne, a_coller_dans: d.a_coller_dans }}
                    vals={vals}
                    ficheRequise={num > 0}
                    ficheComplete={!!fiche?.complete}
                  />
                ))
              ) : (
                <p className="text-[14.5px] leading-relaxed text-muted">
                  Rien ici pour l'instant. Les solutions de ce jour arrivent bientôt.
                </p>
              )}
            </div>
          </details>

          {/* ---------- 7. J'ai terminé ---------- */}
          <section data-terminer className="mt-7">
            {termine ? (
              <div className="flex flex-wrap items-center gap-3 rounded-[16px] border border-accent/50 bg-accent-pastel p-4 sm:p-5">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-grad text-on-accent">
                  <Icone nom="valide" taille={20} epaisseur={2.6} />
                </span>
                <p className="min-w-0 flex-1 font-title text-[15.5px] font-bold text-navy">Jour {num} terminé</p>
                <button type="button" onClick={() => sauver(etat.current.cases, false)} className="min-h-[44px] text-[13px] font-semibold text-muted underline underline-offset-2 hover:text-navy">
                  Annuler
                </button>
              </div>
            ) : (
              <>
                <button type="button" disabled={!toutCoche} onClick={() => sauver(etat.current.cases, true)} className="btn min-h-[56px] w-full text-[16px]">
                  <Icone nom="valide" taille={20} epaisseur={2.2} />
                  J'ai terminé le Jour {num}
                </button>
                {!toutCoche && (
                  <p className="mt-2 text-center text-[13px] text-muted">Coche d'abord chaque point de « À vérifier ».</p>
                )}
              </>
            )}
            {erreur && <p className="mt-2 text-sm font-semibold text-red-600">{erreur}</p>}
          </section>

          {/* ---------- 8. Le jour suivant ---------- */}
          {suivant && <JourSuivant jour={suivant} />}
        </>
      )}
    </div>
  )
}

function JourSuivant({ jour }) {
  const [reste, setReste] = useState(() => tempsAvant(jour.ouvre_le))
  useEffect(() => {
    setReste(tempsAvant(jour.ouvre_le))
    const t = setInterval(() => setReste(tempsAvant(jour.ouvre_le)), 30000)
    return () => clearInterval(t)
  }, [jour.ouvre_le])

  const corps = (
    <>
      <span className={`jour-num !h-12 !w-12 ${jour.ouvert ? '' : 'opacity-70'}`}>
        <small>Jour</small>
        <b className="!text-[19px]">{jour.jour}</b>
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">Le jour suivant</span>
        <b className="mt-0.5 block font-title text-[15px] font-bold leading-snug text-navy">{jour.titre}</b>
        {!jour.ouvert && (
          <span data-compte className="mt-0.5 block text-[13px] text-muted">
            {reste ? `Le Jour ${jour.jour} s'ouvre dans ${reste}` : `Le Jour ${jour.jour} s'ouvre bientôt`}
          </span>
        )}
      </span>
      <Icone nom={jour.ouvert ? 'fleche' : 'cadenas'} taille={18} className={jour.ouvert ? 'text-navy' : 'text-muted'} />
    </>
  )
  return jour.ouvert ? (
    <Link data-suivant to={`/workshop/jour/${jour.jour}`} className="ligne-video mt-7">{corps}</Link>
  ) : (
    <div data-suivant className="ligne-video verrou mt-7">{corps}</div>
  )
}
