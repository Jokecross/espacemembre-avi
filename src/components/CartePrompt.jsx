import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icone from './Icone.jsx'
import { copierTexte } from '../lib/copier.js'
import { remplir } from '../lib/fiche.js'

/** Une couleur par outil : on voit d'un coup d'œil où coller. */
function couleurOutil(outil = '') {
  if (outil.startsWith('Base44')) return '#74DDA6'
  if (outil.startsWith('ChatGPT ou Claude')) return '#E8A6E6'
  if (outil.startsWith('ChatGPT')) return '#B9A6F5'
  if (outil.startsWith('Nano Banana')) return '#F2C879'
  if (outil.startsWith('Google Flow')) return '#F0977C'
  return '#8E9692'
}

function Etiquette({ outil }) {
  if (!outil) return null
  const c = couleurOutil(outil)
  return (
    <span
      className="inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold leading-tight"
      style={{ color: c, borderColor: `${c}66`, background: `${c}14` }}
    >
      <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full" style={{ background: c }} />
      <span className="min-w-0">À coller dans : {outil}</span>
    </span>
  )
}

/** Une consigne qui commence par « Ensuite » se lit après le prompt. */
const estApres = (consigne) => /^ensuite\b/i.test((consigne || '').trim())

/**
 * Une carte par prompt : l'étiquette de l'outil, le titre, la consigne, le
 * prompt déjà rempli avec la fiche studio, et le bouton « Copier le prompt ».
 *
 * Le texte du prompt n'est jamais retouché : seules les {{variables}} sont
 * remplacées. Ce qui s'affiche est, au caractère près, ce que le bouton copie.
 */
export default function CartePrompt({ prompt, numero, rang, vals, ficheRequise, ficheComplete }) {
  const [copie, setCopie] = useState(false)
  const [echec, setEchec] = useState(false)
  const [entier, setEntier] = useState(false)
  const minuteur = useRef(null)
  useEffect(() => () => clearTimeout(minuteur.current), [])

  const rendu = useMemo(() => remplir(prompt.texte || '', vals), [prompt.texte, vals])
  const attendFiche = ficheRequise && !ficheComplete
  const avant = prompt.consigne && !estApres(prompt.consigne) ? prompt.consigne : null
  const apres = prompt.consigne && estApres(prompt.consigne) ? prompt.consigne : null

  async function copier() {
    const ok = await copierTexte(rendu.final)
    setEchec(!ok)
    if (!ok) return
    setCopie(true)
    clearTimeout(minuteur.current)
    minuteur.current = setTimeout(() => setCopie(false), 2000)
  }

  return (
    <section data-prompt={numero} className="mt-4 rounded-[16px] border border-line-strong bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Etiquette outil={prompt.a_coller_dans} />
        {rang && <span data-rang className="text-[12px] font-semibold uppercase tracking-[.12em] text-muted">{rang}</span>}
      </div>
      <h3 className="mt-3 text-[17px] font-bold leading-snug sm:text-[18px]">{prompt.titre}</h3>
      {avant && <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink">{avant}</p>}

      {attendFiche ? (
        <div className="mt-4 rounded-[12px] border border-dashed border-accent/50 bg-panel p-4 text-center">
          <p className="text-[14.5px] font-semibold text-navy">Complète ta fiche studio pour voir ton prompt</p>
          <Link to="/workshop/fiche" className="btn mt-3 w-full sm:w-auto">
            Ma fiche studio
            <Icone nom="fleche" taille={18} />
          </Link>
        </div>
      ) : !rendu.propre ? (
        <p className="mt-4 rounded-[12px] border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-600">
          Ce prompt n'a pas pu être préparé avec ta fiche studio. Préviens l'équipe : on le corrige.
        </p>
      ) : (
        <>
          <div className="relative mt-4">
            <pre
              data-prompt-texte
              tabIndex={0}
              className={`whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas p-4 font-mono text-[12.5px] leading-[1.6] text-ink ${
                entier ? '' : 'max-h-[calc(1.6em*6+2rem+2px)] overflow-hidden'
              }`}
            >
              {rendu.morceaux.map((m, i) =>
                m.perso ? (
                  <mark key={i} className="rounded-[4px] bg-accent/20 px-[2px] font-semibold text-accent">{m.t}</mark>
                ) : (
                  <span key={i}>{m.t}</span>
                ),
              )}
            </pre>
            {!entier && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-px bottom-px h-10 rounded-b-xl"
                style={{ background: 'linear-gradient(180deg, rgb(var(--rgb-bg) / 0), rgb(var(--rgb-bg)))' }}
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setEntier(!entier)}
            className="mt-1 min-h-[44px] text-sm font-bold text-navy underline underline-offset-2"
          >
            {entier ? 'Réduire' : 'Afficher tout'}
          </button>

          <button type="button" onClick={copier} aria-live="polite" className="btn mt-1 min-h-[56px] w-full text-[16px]">
            <Icone nom={copie ? 'valide' : 'copier'} taille={20} epaisseur={copie ? 2.2 : 1.6} />
            {copie ? 'Copié' : 'Copier le prompt'}
          </button>
          {echec && (
            <p className="mt-2 text-sm font-semibold text-red-600">
              Ton navigateur a bloqué la copie. Clique sur « Afficher tout », sélectionne le texte et copie-le à la main.
            </p>
          )}
        </>
      )}

      {apres && (
        <p className="mt-4 flex gap-2.5 border-t border-line pt-3.5 text-[14.5px] leading-relaxed text-ink">
          <Icone nom="fleche" taille={17} className="mt-[3px] text-accent" />
          <span className="min-w-0">{apres}</span>
        </p>
      )}
    </section>
  )
}

/** Une étape à faire à la main : pas de prompt, pas de bouton Copier. */
export function CarteManuelle({ prompt, numero, children }) {
  const lignes = (prompt.texte || '').split('\n').map((l) => l.trim()).filter(Boolean)
  return (
    <section data-manuel={numero} className="mt-4 rounded-[16px] border border-line-strong bg-surface p-4 sm:p-5">
      <Etiquette outil={prompt.a_coller_dans} />
      <h3 className="mt-3 text-[17px] font-bold leading-snug sm:text-[18px]">{prompt.titre}</h3>
      {prompt.consigne && <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink">{prompt.consigne}</p>}
      <ul className="mt-4 space-y-3">
        {lignes.map((l, i) => (
          <li key={i} className="flex gap-3 text-[14.5px] leading-relaxed text-navy">
            <span aria-hidden="true" className="mt-[9px] h-[6px] w-[6px] flex-none rounded-full bg-accent" />
            <span className="min-w-0 flex-1">{l}</span>
          </li>
        ))}
      </ul>
      {children}
    </section>
  )
}
