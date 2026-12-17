import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { JOURS_WORKSHOP } from '../lib/marque'

/**
 * Le back-office du workshop : pour chaque jour (J0 à J7), la vidéo, les
 * prompts et « Si ça ne marche pas » ; plus les réglages du rythme.
 *
 * Les prompts vivent ici et pas dans le code : en corriger un ne demande ni
 * déploiement ni développeur, et un prompt n'entre jamais dans le dépôt.
 * Les {{variables}} sont remplacées par la fiche studio de chaque élève.
 */
export default function WorkshopAdmin() {
  const [jours, setJours] = useState(null)
  const [prompts, setPrompts] = useState([])
  const [reglages, setReglages] = useState(null)
  const [ouvert, setOuvert] = useState(null)
  const [erreur, setErreur] = useState('')

  async function charger() {
    const [{ data: j, error }, { data: p }, { data: r }] = await Promise.all([
      supabase.from('workshop_jours').select('*').order('jour'),
      supabase.from('workshop_prompts').select('*').order('jour').order('ordre'),
      supabase.from('workshop_reglages').select('*').eq('id', 1).maybeSingle(),
    ])
    setErreur(error ? error.message : '')
    setJours(j || [])
    setPrompts(p || [])
    setReglages(r)
  }

  useEffect(() => {
    charger()
  }, [])

  if (!jours) return <p className="text-muted">Chargement…</p>

  return (
    <>
      <div className="card mb-5 flex flex-wrap items-center gap-4 p-5">
        <span className={`jour-num !h-12 !w-14 ${prompts.length ? 'atteint' : ''}`}>
          <b className="!text-[17px]">{prompts.length}</b>
        </span>
        <p className="min-w-0 flex-1 text-sm">
          <b className="block font-title text-[15px] font-bold text-navy">
            {prompts.filter((p) => p.type === 'prompt').length} prompts et{' '}
            {prompts.filter((p) => p.type === 'manuel').length} étapes à la main en base
          </b>
          <span className="text-muted">
            Le J0 est ouvert dès la création du compte, puis un jour de plus toutes les 24 h. Les variables
            entre doubles accolades sont remplies par la fiche studio de l'élève.
          </span>
        </p>
      </div>

      {reglages && <Reglages reglages={reglages} onChange={charger} />}

      <h2 className="mt-8 text-lg">Les jours, de J0 à J{JOURS_WORKSHOP}</h2>
      {erreur && <p className="mt-3 text-sm font-semibold text-red-600">La base ne répond pas : {erreur}</p>}

      <div className="mt-4 space-y-3">
        {jours.map((j) => (
          <JourAdmin
            key={j.jour}
            jour={j}
            prompts={prompts.filter((p) => p.jour === j.jour)}
            ouvert={ouvert === j.jour}
            onToggle={() => setOuvert(ouvert === j.jour ? null : j.jour)}
            onSave={charger}
          />
        ))}
      </div>
    </>
  )
}

const longueur = (t) => `${(t?.length || 0).toLocaleString('fr-FR')} caractères`

function Reglages({ reglages, onChange }) {
  const [form, setForm] = useState(reglages)
  const [busy, setBusy] = useState(false)
  const [erreur, setErreur] = useState('')
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setForm(reglages)
  }, [reglages])

  async function enregistrer(e) {
    e.preventDefault()
    setBusy(true)
    setErreur('')
    const { error } = await supabase
      .from('workshop_reglages')
      .update({
        modules_avant_j3: Number(form.modules_avant_j3),
        jour_deblocage: Number(form.jour_deblocage),
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
    setBusy(false)
    if (error) return setErreur(`Enregistrement impossible : ${error.message}`)
    setOk(true)
    setTimeout(() => setOk(false), 2500)
    onChange()
  }

  return (
    <form onSubmit={enregistrer} className="card space-y-4 p-5">
      <h2 className="text-lg">Les modules vidéo et le workshop</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-bold text-navy">Modules ouverts avant le déblocage</span>
          <span className="mt-0.5 block text-xs text-muted">
            Combien de modules du programme sont accessibles pendant les premiers jours.
          </span>
          <input
            type="number"
            min="0"
            className="field mt-2"
            value={form.modules_avant_j3}
            onChange={(e) => setForm({ ...form, modules_avant_j3: e.target.value })}
          />
        </label>

        <label className="block text-sm">
          <span className="font-bold text-navy">Jour qui débloque tout le reste</span>
          <span className="mt-0.5 block text-xs text-muted">
            À partir de ce jour du workshop (création du compte + N × 24 h), chacun retrouve tous les modules
            de sa formule.
          </span>
          <input
            type="number"
            min="0"
            max={JOURS_WORKSHOP}
            className="field mt-2"
            value={form.jour_deblocage}
            onChange={(e) => setForm({ ...form, jour_deblocage: e.target.value })}
          />
        </label>
      </div>

      <div className="flex items-center gap-4">
        <button className="btn" disabled={busy}>
          {busy ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        {ok && <span className="text-sm font-bold text-success">Enregistré</span>}
      </div>
      {erreur && <p className="text-sm font-semibold text-red-600">{erreur}</p>}
    </form>
  )
}

function JourAdmin({ jour: j, prompts, ouvert, onToggle, onSave }) {
  const [video, setVideo] = useState(j.video_url || '')
  const [liste, setListe] = useState(prompts)
  const [sos, setSos] = useState(Array.isArray(j.depannage) ? j.depannage : [])
  const [busy, setBusy] = useState(false)
  const [erreur, setErreur] = useState('')
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setVideo(j.video_url || '')
    setListe(prompts)
    setSos(Array.isArray(j.depannage) ? j.depannage : [])
  }, [j, prompts])

  const majPrompt = (id, cle, v) => setListe(liste.map((p) => (p.id === id ? { ...p, [cle]: v } : p)))
  const majSos = (i, cle, v) => setSos(sos.map((d, k) => (k === i ? { ...d, [cle]: v } : d)))

  async function enregistrer() {
    setBusy(true)
    setErreur('')
    const depannage = sos.filter((d) => d.titre?.trim() && d.texte?.trim())
    const maintenant = new Date().toISOString()
    const resultats = await Promise.all([
      supabase
        .from('workshop_jours')
        .update({ video_url: video.trim() || null, depannage: depannage.length ? depannage : null, updated_at: maintenant })
        .eq('jour', j.jour),
      ...liste.map((p) =>
        supabase
          .from('workshop_prompts')
          .update({
            titre: p.titre,
            a_coller_dans: p.a_coller_dans?.trim() || null,
            consigne: p.consigne?.trim() || null,
            texte: p.texte,
            updated_at: maintenant,
          })
          .eq('id', p.id),
      ),
      // Le prompt du J0 est aussi celui que l'équipe copie pendant l'appel
      // (CRM et onglet Invitations) : une seule version, mise à jour ici.
      ...(j.jour === 0 && liste[0]
        ? [supabase.from('workshop_reglages').update({ prompt_j0: liste[0].texte, updated_at: maintenant }).eq('id', 1)]
        : []),
    ])
    setBusy(false)
    const rate = resultats.find((r) => r.error)
    if (rate) return setErreur(`Enregistrement impossible : ${rate.error.message}`)
    setOk(true)
    setTimeout(() => setOk(false), 2500)
    onSave()
  }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`jour-num !h-11 !w-11 ${prompts.length ? 'atteint' : ''}`}>
          <b className="!text-[17px]">{j.jour}</b>
        </span>
        <div className="min-w-0 flex-1">
          <b className="block font-title text-navy">
            Jour {j.jour} · {j.titre}
          </b>
          <span className="text-xs text-muted">
            {j.duree || '—'} · {prompts.length} carte{prompts.length > 1 ? 's' : ''}
            {j.video_url ? ' · vidéo' : ''}
            {Array.isArray(j.depannage) && j.depannage.length ? ` · ${j.depannage.length} dépannage(s)` : ''}
          </span>
        </div>
        <button onClick={onToggle} className="btn-ghost px-4 py-2 text-sm">
          {ouvert ? 'Fermer' : 'Modifier'}
        </button>
      </div>

      {ouvert && (
        <div className="mt-4 space-y-6">
          <label className="block text-sm">
            <span className="font-bold text-navy">La vidéo du jour (facultatif)</span>
            <span className="mt-0.5 block text-xs text-muted">
              Lien Vimeo, YouTube, Loom ou Google Drive. « ressource:… » désigne une vidéo d'Outils et ressources.
            </span>
            <input className="field mt-2" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://…" />
          </label>

          {liste.map((p) => (
            <fieldset key={p.id} className="rounded-xl border border-line p-3.5">
              <legend className="px-1.5 text-xs font-bold uppercase tracking-[.1em] text-muted">
                {p.type === 'manuel' ? 'Étape à la main' : 'Prompt'} {j.jour}.{p.ordre}
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="font-bold text-navy">Titre</span>
                  <input className="field mt-1.5" value={p.titre || ''} onChange={(e) => majPrompt(p.id, 'titre', e.target.value)} />
                </label>
                <label className="block text-sm">
                  <span className="font-bold text-navy">À coller dans</span>
                  <input className="field mt-1.5" value={p.a_coller_dans || ''} onChange={(e) => majPrompt(p.id, 'a_coller_dans', e.target.value)} />
                </label>
              </div>
              <label className="mt-3 block text-sm">
                <span className="font-bold text-navy">Consigne</span>
                <span className="mt-0.5 block text-xs text-muted">Si elle commence par « Ensuite », elle s'affiche après le prompt.</span>
                <input className="field mt-1.5" value={p.consigne || ''} onChange={(e) => majPrompt(p.id, 'consigne', e.target.value)} />
              </label>
              <label className="mt-3 block text-sm">
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-navy">{p.type === 'manuel' ? 'Le texte (une ligne par point)' : 'Le prompt'}</span>
                  <span className="text-xs text-muted">{longueur(p.texte)}</span>
                </span>
                <textarea className="field mt-1.5 font-mono text-xs" rows={p.type === 'manuel' ? 6 : 12} value={p.texte || ''} onChange={(e) => majPrompt(p.id, 'texte', e.target.value)} />
              </label>
            </fieldset>
          ))}

          <div>
            <span className="block text-sm font-bold text-navy">« Si ça ne marche pas »</span>
            <span className="mt-0.5 block text-xs text-muted">
              Les prompts de dépannage du jour, avec un bouton Copier. Vide, l'élève lit « Rien ici pour l'instant ».
            </span>
            <div className="mt-2 space-y-2.5">
              {sos.map((d, i) => (
                <div key={i} className="rounded-xl border border-line p-3">
                  <div className="flex gap-2">
                    <input className="field" value={d.titre || ''} onChange={(e) => majSos(i, 'titre', e.target.value)} placeholder="Titre (ex. : La vidéo ne se lance pas)" />
                    <button type="button" onClick={() => setSos(sos.filter((_, k) => k !== i))} className="btn-ghost flex-none px-3.5" aria-label="Retirer ce dépannage">×</button>
                  </div>
                  <input className="field mt-2" value={d.a_coller_dans || ''} onChange={(e) => majSos(i, 'a_coller_dans', e.target.value)} placeholder="À coller dans (ex. : Base44 (même discussion))" />
                  <textarea className="field mt-2 font-mono text-xs" rows={5} value={d.texte || ''} onChange={(e) => majSos(i, 'texte', e.target.value)} placeholder="Le prompt de dépannage" />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSos([...sos, { titre: '', a_coller_dans: '', texte: '' }])} className="mt-2.5 text-[13.5px] font-bold text-accent">
              + Ajouter un dépannage
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={enregistrer} disabled={busy} className="btn">
              {busy ? 'Enregistrement…' : 'Enregistrer ce jour'}
            </button>
            {ok && <span className="text-sm font-bold text-success">Enregistré</span>}
          </div>
          {erreur && <p className="text-sm font-semibold text-red-600">{erreur}</p>}
        </div>
      )}
    </div>
  )
}
