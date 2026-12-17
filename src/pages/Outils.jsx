import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import Icone from '../components/Icone.jsx'
import VideoRessource from '../components/VideoRessource.jsx'

/**
 * « Outils et ressources » : la vidéo « Ta clé Google Maps » (Jour 6), les
 * fichiers de l'agent IA à télécharger (Jour 7), puis les outils recommandés.
 *
 * Les fichiers sont dans un seau privé : on demande une adresse signée au
 * moment du clic, valable une heure.
 */
export default function Outils() {
  const [tools, setTools] = useState(null)
  const [ressources, setRessources] = useState(null)
  const [copied, setCopied] = useState(null)
  const [enCours, setEnCours] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    supabase
      .from('tools')
      .select('id, name, description, promo_code, url')
      .order('position')
      .then(({ data }) => setTools(data || []))
    supabase
      .from('resources')
      .select('id, cle, kind, title, description, file_path, file_name')
      .order('position')
      .then(({ data }) => setRessources(data || []))
  }, [])

  function copy(tool) {
    navigator.clipboard.writeText(tool.promo_code)
    setCopied(tool.id)
    setTimeout(() => setCopied(null), 2500)
  }

  async function telecharger(r) {
    setEnCours(r.id)
    setErreur('')
    const { data, error } = await supabase.storage
      .from('videos')
      .createSignedUrl(r.file_path, 3600, { download: r.file_name || true })
    setEnCours(null)
    if (error || !data?.signedUrl) return setErreur(`Le fichier « ${r.title} » ne se télécharge pas. Réessaie dans un instant.`)
    window.location.assign(data.signedUrl)
  }

  if (!tools || !ressources) return <p className="text-muted">Chargement…</p>

  const videos = ressources.filter((r) => r.kind === 'video' && r.file_path)
  const fichiers = ressources.filter((r) => r.kind === 'fichier' && r.file_path)

  return (
    <>
      <Link to="/workshop" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-muted transition hover:text-navy">
        Retour au workshop
      </Link>

      <p className="eyebrow mt-4">Ton workshop</p>
      <h1 className="mt-2 text-[28px] sm:text-[38px]">Outils et <span className="mot-cle">ressources</span></h1>
      <p className="mt-2 max-w-[62ch] text-sm">
        La vidéo du Jour 6 et les fichiers à donner à ton agent IA au Jour 7.
      </p>

      {videos.map((v) => (
        <section key={v.id} data-ressource-video className="mt-7 max-w-[860px]">
          <h2 className="text-[19px] sm:text-[21px]">{v.title}</h2>
          {v.description && <p className="mt-1 text-sm">{v.description}</p>}
          <div className="mt-3">
            <VideoRessource cle={v.cle} titre={v.title} />
          </div>
        </section>
      ))}

      {!!fichiers.length && (
        <section data-ressource-fichiers className="mt-8 max-w-[860px]">
          <h2 className="text-[19px] sm:text-[21px]">Les {fichiers.length} fichiers de ton agent IA</h2>
          <p className="mt-1 text-sm">
            Télécharge-les, puis ajoute-les à ton agent au Jour 7 (Agents → ton agent → Connaissances).
          </p>
          {erreur && <p className="mt-3 text-sm font-semibold text-red-600">{erreur}</p>}
          <ul className="mt-4 space-y-2.5">
            {fichiers.map((f) => (
              <li key={f.id} className="flex items-center gap-3.5 rounded-[14px] border border-line bg-surface px-4 py-3">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-panel text-accent">
                  <Icone nom="document" taille={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block font-title text-[14.5px] font-bold leading-snug text-navy">{f.title}</b>
                  <span className="block text-[12.5px] text-muted">{f.description || 'PDF'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => telecharger(f)}
                  disabled={enCours === f.id}
                  className="btn-ghost flex-none px-4 py-2 text-[13.5px]"
                >
                  {enCours === f.id ? 'Préparation…' : 'Télécharger'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!videos.length && !fichiers.length && !tools.length && (
        <p className="mt-6"><span className="todo">[À FOURNIR : les outils et ressources, depuis le back-office]</span></p>
      )}

      {!!tools.length && (
        <section className="mt-8">
          <h2 className="text-[19px] sm:text-[21px]">Les outils recommandés</h2>
          <div className="mt-4 space-y-4">
            {tools.map((t) => (
              <article key={t.id} className="card p-6">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg">{t.name}</h3>
                    {t.description && <p className="mt-1 text-sm">{t.description}</p>}
                  </div>
                  {t.url && (
                    <a href={t.url} target="_blank" rel="noopener" className="btn whitespace-nowrap">
                      Ouvrir l'outil
                    </a>
                  )}
                </div>
                {t.promo_code && (
                  <button
                    onClick={() => copy(t)}
                    className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-accent bg-accent-pastel px-4 py-3 text-left"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-[.16em] text-muted">Code promo</span>
                    <span className="font-display text-lg font-bold text-navy">{t.promo_code}</span>
                    <span className="text-sm font-bold text-navy">{copied === t.id ? '✓ copié' : 'copier'}</span>
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
