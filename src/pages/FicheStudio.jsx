import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icone from '../components/Icone.jsx'
import { enregistrerFiche, useWorkshop } from '../lib/useWorkshop.js'
import {
  EFFETS_3D, FICHE_VIDE, LANGUES, LIEN_POLICES, NIVEAUX_ANIMATION, OUTILS_IA, PAIEMENTS,
  POLICES_TEXTE, POLICES_TITRES, STYLES, manquants, normaliserWhatsapp,
} from '../lib/fiche.js'

/**
 * La fiche studio : l'élève la remplit une seule fois, après le J0, et tous
 * les prompts des jours 1 à 7 s'affichent déjà remplis avec ses infos.
 * Elle reste modifiable à tout moment.
 */
export default function FicheStudio({ member }) {
  const { fiche } = useWorkshop()
  const [f, setF] = useState(null)
  const [busy, setBusy] = useState(false)
  const [etat, setEtat] = useState(null) // { ok, complete } | { erreur }
  const [montrerManques, setMontrerManques] = useState(false)

  // Les polices proposées, chargées ici seulement, pour l'aperçu.
  useEffect(() => {
    const lien = document.createElement('link')
    lien.rel = 'stylesheet'
    lien.href = LIEN_POLICES
    document.head.appendChild(lien)
    return () => lien.remove()
  }, [])

  useEffect(() => {
    if (fiche === undefined || f) return
    setF(fiche?.donnees ? { ...FICHE_VIDE, ...fiche.donnees } : { ...FICHE_VIDE, prenom: member?.first_name || '' })
  }, [fiche, f, member])

  const manque = useMemo(() => (f ? manquants(f) : []), [f])

  if (!f) return <p className="text-muted">Chargement…</p>

  const set = (champ, valeur) => {
    setF((x) => ({ ...x, [champ]: valeur }))
    setEtat(null)
  }
  const enDefaut = (champ) => montrerManques && manque.some((m) => m.champ === champ)

  function choisirStyle(s) {
    setF((x) => ({
      ...x,
      da: s.style,
      da_description: s.da_description,
      fond: s.fond,
      couleur_principale: s.couleur_principale,
      couleur_secondaire: s.couleur_secondaire,
      police_titres: s.police_titres,
      police_texte: s.police_texte,
    }))
    setEtat(null)
  }

  async function enregistrer(e) {
    e.preventDefault()
    setBusy(true)
    const complete = manque.length === 0
    const erreur = await enregistrerFiche(f, complete)
    setBusy(false)
    setMontrerManques(!complete)
    setEtat(erreur ? { erreur } : { ok: true, complete })
  }

  const wa = normaliserWhatsapp(f.whatsapp)

  return (
    <form onSubmit={enregistrer} className="max-w-[860px]" noValidate>
      <Link to="/workshop" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <span className="rotate-180"><Icone nom="fleche" taille={15} /></span>
        Retour au workshop
      </Link>

      <p className="eyebrow mt-2">Ton workshop</p>
      <h1 className="mt-2 text-[28px] sm:text-[38px]">Ma fiche <span className="mot-cle">studio</span></h1>
      <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed">
        Tu la remplis une seule fois, en 5 minutes. Tous tes prompts des jours 1 à 7 s'affichent ensuite déjà remplis
        avec tes infos. Tu peux la modifier à tout moment : tes prompts se mettent à jour tout seuls.
      </p>
      <p className="mt-3 rounded-[12px] border border-dashed border-line-strong bg-panel px-4 py-3 text-[14px] leading-relaxed text-navy">
        Si tu changes ton nom ou tes couleurs après le J1, dis-le aussi à Base44 dans ta discussion.
      </p>

      {/* ---------- Mon identité ---------- */}
      <Section titre="Mon identité">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ libelle="Ton prénom" defaut={enDefaut('prenom')}>
            <input className="field" value={f.prenom} onChange={(e) => set('prenom', e.target.value)} placeholder="Martin" data-champ="prenom" />
          </Champ>
          <Champ libelle="Le nom de ton studio" aide="Court et facile à écrire. Il sera écrit exactement comme ça partout." defaut={enDefaut('nom_studio')}>
            <input className="field" value={f.nom_studio} onChange={(e) => set('nom_studio', e.target.value)} placeholder="Studio Lumen" data-champ="nom_studio" />
          </Champ>
          <Champ libelle="Ta ville" defaut={enDefaut('ville')}>
            <input className="field" value={f.ville} onChange={(e) => set('ville', e.target.value)} placeholder="Lyon" data-champ="ville" />
          </Champ>
          <Champ libelle="Où tu travailles" defaut={enDefaut('zone')}>
            <input className="field" value={f.zone} onChange={(e) => set('zone', e.target.value)} placeholder="Lyon et toute la France à distance" data-champ="zone" />
          </Champ>
        </div>

        <Champ libelle="Les villes où tu veux être trouvé sur Google" aide="Entre 3 et 5 villes." defaut={enDefaut('zones_seo')}>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {f.zones_seo.map((z, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="field"
                  value={z}
                  onChange={(e) => set('zones_seo', f.zones_seo.map((v, k) => (k === i ? e.target.value : v)))}
                  placeholder={['Lyon', 'Villeurbanne', 'Annecy'][i] || 'Une autre ville'}
                  data-champ={`zones_seo_${i}`}
                  aria-label={`Ville ${i + 1}`}
                />
                {f.zones_seo.length > 3 && (
                  <BoutonRetirer onClick={() => set('zones_seo', f.zones_seo.filter((_, k) => k !== i))} nom={`la ville ${i + 1}`} />
                )}
              </div>
            ))}
          </div>
          {f.zones_seo.length < 5 && (
            <BoutonAjouter onClick={() => set('zones_seo', [...f.zones_seo, ''])} data-ajouter="zone">Ajouter une ville</BoutonAjouter>
          )}
        </Champ>

        <Champ libelle="Les marques que tu vises en premier" aide="Un secteur précis, pas « toutes les marques »." defaut={enDefaut('niche')}>
          <input className="field" value={f.niche} onChange={(e) => set('niche', e.target.value)} placeholder="marques de cosmétiques et de beauté" data-champ="niche" />
        </Champ>
        <Champ libelle="Ton slogan" facultatif aide="Vide = « Des images qui font vendre, créées avec l'IA. »">
          <input className="field" value={f.slogan} onChange={(e) => set('slogan', e.target.value)} data-champ="slogan" />
        </Champ>
        <Champ libelle="Ta présentation en 2 phrases" facultatif aide="Vide = l'IA l'écrit au J1.">
          <textarea className="field" rows={3} value={f.presentation} onChange={(e) => set('presentation', e.target.value)} data-champ="presentation" />
        </Champ>
      </Section>

      {/* ---------- Mon offre ---------- */}
      <Section titre="Mon offre">
        <Champ libelle="Tes services" aide="Entre 2 et 6 services : un nom, un prix en euros, et « une fois » ou « mensuel »." defaut={enDefaut('services')}>
          <div className="space-y-2.5">
            {f.services.map((s, i) => {
              const maj = (cle, v) => set('services', f.services.map((x, k) => (k === i ? { ...x, [cle]: v } : x)))
              return (
                <div key={i} data-service={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-[12px] border border-line bg-surface p-2.5 sm:grid-cols-[1fr_130px_150px_auto] sm:border-0 sm:bg-transparent sm:p-0">
                  <input className="field col-span-2 sm:col-span-1" value={s.nom} onChange={(e) => maj('nom', e.target.value)} placeholder={['Vidéos UGC IA', 'Pubs vidéo IA', 'Photos produit IA', 'Contenu mensuel'][i] || 'Nom du service'} aria-label={`Service ${i + 1} : nom`} data-champ={`service_nom_${i}`} />
                  <label className="relative block">
                    <input className="field pr-9" inputMode="numeric" value={s.prix} onChange={(e) => maj('prix', e.target.value.replace(/[^\d\s]/g, ''))} placeholder="490" aria-label={`Service ${i + 1} : prix en euros`} data-champ={`service_prix_${i}`} />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">€</span>
                  </label>
                  <select className="field" value={s.paiement} onChange={(e) => maj('paiement', e.target.value)} aria-label={`Service ${i + 1} : paiement`} data-champ={`service_paiement_${i}`}>
                    {PAIEMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {f.services.length > 2 ? (
                    <BoutonRetirer onClick={() => set('services', f.services.filter((_, k) => k !== i))} nom={`le service ${i + 1}`} />
                  ) : (
                    <span className="hidden sm:block sm:w-[44px]" />
                  )}
                </div>
              )
            })}
          </div>
          {f.services.length < 6 && (
            <BoutonAjouter onClick={() => set('services', [...f.services, { nom: '', prix: '', paiement: 'une fois' }])} data-ajouter="service">Ajouter un service</BoutonAjouter>
          )}
        </Champ>

        <Champ libelle="Tes outils IA" aide="Coche ceux que tu utilises." defaut={enDefaut('outils_ia')}>
          <div className="flex flex-wrap gap-2">
            {OUTILS_IA.map((o) => {
              const actif = f.outils_ia.includes(o)
              return (
                <Choix key={o} actif={actif} role="checkbox" data-outil={o}
                  onClick={() => set('outils_ia', actif ? f.outils_ia.filter((x) => x !== o) : OUTILS_IA.filter((x) => x === o || f.outils_ia.includes(x)))}>
                  {o}
                </Choix>
              )
            })}
          </div>
          <input className="field mt-2.5" value={f.outil_autre} onChange={(e) => set('outil_autre', e.target.value)} placeholder="Autre outil (facultatif)" aria-label="Autre outil" data-champ="outil_autre" />
        </Champ>
      </Section>

      {/* ---------- Mon style ---------- */}
      <Section titre="Mon style">
        <Champ libelle="Ton style" aide="Choisis un style : il pré-remplit les champs suivants, que tu peux ensuite modifier." defaut={enDefaut('da')}>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {STYLES.map((s) => (
              <button
                key={s.style}
                type="button"
                data-style={s.style}
                aria-pressed={f.da === s.style}
                onClick={() => choisirStyle(s)}
                className={`rounded-[14px] border p-3.5 text-left transition ${f.da === s.style ? 'border-accent bg-accent-pastel' : 'border-line bg-surface hover:border-line-strong'}`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-[58px] flex-none overflow-hidden rounded-[8px] border border-line-strong" aria-hidden="true">
                    <span className="flex-1" style={{ background: s.fond === 'sombre' ? '#0B0B0C' : '#FFFFFF' }} />
                    <span className="flex-1" style={{ background: s.couleur_principale }} />
                    <span className="flex-1" style={{ background: s.couleur_secondaire }} />
                  </span>
                  <b className="text-[18px] leading-tight text-navy" style={{ fontFamily: `'${s.police_titres}', serif` }}>{s.style}</b>
                </span>
                <span className="mt-2 block text-[12.5px] leading-snug text-muted">{s.da_description}</span>
              </button>
            ))}
          </div>
        </Champ>

        <Champ libelle="Ton style en une phrase" aide="Pré-rempli par le style choisi." defaut={enDefaut('da_description')}>
          <textarea className="field" rows={2} value={f.da_description} onChange={(e) => set('da_description', e.target.value)} data-champ="da_description" />
        </Champ>

        <Champ libelle="Le fond de ton site" aide="Pré-rempli par le style." defaut={enDefaut('fond')}>
          <div className="flex flex-wrap gap-2">
            {['sombre', 'clair'].map((v) => (
              <Choix key={v} actif={f.fond === v} onClick={() => set('fond', v)} data-fond={v}>
                <span aria-hidden="true" className="h-4 w-4 rounded-full border border-line-strong" style={{ background: v === 'sombre' ? '#0B0B0C' : '#FFFFFF' }} />
                {v}
              </Choix>
            ))}
          </div>
        </Champ>

        <div className="grid gap-4 sm:grid-cols-2">
          <Couleur libelle="Ta couleur principale" valeur={f.couleur_principale} onChange={(v) => set('couleur_principale', v)} defaut={enDefaut('couleur_principale')} champ="couleur_principale" />
          <Couleur libelle="Ta couleur secondaire" valeur={f.couleur_secondaire} onChange={(v) => set('couleur_secondaire', v)} defaut={enDefaut('couleur_secondaire')} champ="couleur_secondaire" />
        </div>

        <Champ libelle="La police des titres" defaut={enDefaut('police_titres')}>
          <Polices liste={POLICES_TITRES} valeur={f.police_titres} onChange={(v) => set('police_titres', v)} exemple="Studio" grand />
        </Champ>
        <Champ libelle="La police du texte" defaut={enDefaut('police_texte')}>
          <Polices liste={POLICES_TEXTE} valeur={f.police_texte} onChange={(v) => set('police_texte', v)} exemple="Des images qui font vendre." />
        </Champ>

        <Champ libelle="Le niveau d'animation" defaut={enDefaut('niveau_animation')}>
          <div className="flex flex-wrap gap-2">
            {NIVEAUX_ANIMATION.map((v) => (
              <Choix key={v} actif={f.niveau_animation === v} onClick={() => set('niveau_animation', v)} data-animation={v}>{v}</Choix>
            ))}
          </div>
        </Champ>

        <Champ libelle="Ton effet 3D" defaut={enDefaut('effet_3d')}>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {EFFETS_3D.map((v) => (
              <button
                key={v}
                type="button"
                data-effet={v}
                aria-pressed={f.effet_3d === v}
                onClick={() => set('effet_3d', v)}
                className={`overflow-hidden rounded-[14px] border text-left transition ${f.effet_3d === v ? 'border-accent' : 'border-line hover:border-line-strong'}`}
              >
                <ApercuEffet effet={v} couleur={f.couleur_principale || '#74DDA6'} seconde={f.couleur_secondaire || '#C8E58A'} />
                <span className={`block px-3 py-2.5 text-[13.5px] font-semibold ${f.effet_3d === v ? 'bg-accent-pastel text-navy' : 'bg-surface text-ink'}`}>{v}</span>
              </button>
            ))}
          </div>
        </Champ>

        <Champ libelle="La langue de ton site" defaut={enDefaut('langue_site')}>
          <div className="flex flex-wrap gap-2">
            {LANGUES.map((v) => (
              <Choix key={v} actif={f.langue_site === v} onClick={() => set('langue_site', v)} data-langue={v}>{v}</Choix>
            ))}
          </div>
        </Champ>
      </Section>

      {/* ---------- Mes contacts ---------- */}
      <Section titre="Mes contacts">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ libelle="Ton e-mail pro" aide="Les demandes du formulaire y arrivent." defaut={enDefaut('email_pro')}>
            <input className="field" type="email" autoComplete="email" value={f.email_pro} onChange={(e) => set('email_pro', e.target.value)} placeholder="contact@tonstudio.fr" data-champ="email_pro" />
          </Champ>
          <Champ
            libelle="Ton numéro WhatsApp"
            aide={wa ? `Écrit dans tes prompts : ${wa}` : "Avec l'indicatif. Exemple : 06 12 34 56 78 devient 33612345678."}
            defaut={enDefaut('whatsapp')}
          >
            <input className="field" type="tel" autoComplete="tel" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="06 12 34 56 78" data-champ="whatsapp" />
          </Champ>
          <Champ libelle="Ton Instagram" facultatif>
            <input className="field" value={f.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@tonstudio" data-champ="instagram" />
          </Champ>
          <Champ libelle="Ton TikTok" facultatif>
            <input className="field" value={f.tiktok} onChange={(e) => set('tiktok', e.target.value)} data-champ="tiktok" />
          </Champ>
        </div>
      </Section>

      {/* ---------- Enregistrer ---------- */}
      <div className="sticky bottom-[84px] z-30 mt-8 rounded-[16px] border border-line-strong bg-surface p-4 shadow-lift lg:bottom-4">
        {montrerManques && manque.length > 0 && (
          <div data-manques className="mb-3 text-[13.5px] leading-relaxed text-navy">
            <b className="text-red-600">Il manque encore :</b> {manque.map((m) => m.message).join(' · ')}
          </div>
        )}
        {etat?.erreur && <p className="mb-3 text-sm font-semibold text-red-600">Enregistrement impossible : {etat.erreur}</p>}
        {etat?.ok && etat.complete && (
          <p data-fiche-ok className="mb-3 flex items-center gap-2 text-[14px] font-semibold text-accent">
            <Icone nom="valide" taille={17} epaisseur={2.4} />
            Fiche enregistrée. Tes prompts sont prêts.
          </p>
        )}
        {etat?.ok && !etat.complete && (
          <p className="mb-3 text-[13.5px] text-muted">Brouillon enregistré. Tes prompts s'afficheront quand la fiche sera complète.</p>
        )}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button className="btn min-h-[52px] w-full sm:flex-1" disabled={busy} data-enregistrer>
            {busy ? 'Enregistrement…' : 'Enregistrer ma fiche'}
          </button>
          {etat?.ok && etat.complete && (
            <Link to="/workshop" className="btn-ghost w-full sm:w-auto">
              Voir mes prompts
              <Icone nom="fleche" taille={17} />
            </Link>
          )}
        </div>
      </div>
    </form>
  )
}

function Section({ titre, children }) {
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-3 text-[20px] sm:text-[23px]">
        <span aria-hidden="true" className="barres" />
        {titre}
      </h2>
      <div className="mt-4 space-y-5">{children}</div>
    </section>
  )
}

function Champ({ libelle, aide, facultatif, defaut, children }) {
  return (
    <div className="block text-sm">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className={`font-bold ${defaut ? 'text-red-600' : 'text-navy'}`}>{libelle}</span>
        {facultatif && <span className="text-xs text-muted">facultatif</span>}
      </span>
      {aide && <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{aide}</span>}
      <div className="mt-2">{children}</div>
    </div>
  )
}

function Choix({ actif, children, role, ...reste }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role ? actif : undefined}
      aria-pressed={role ? undefined : actif}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition ${
        actif ? 'border-transparent bg-grad text-on-accent' : 'border-line-strong bg-surface text-navy hover:border-accent/60'
      }`}
      {...reste}
    >
      {children}
    </button>
  )
}

function BoutonAjouter({ children, ...reste }) {
  return (
    <button type="button" className="mt-2.5 inline-flex min-h-[44px] items-center gap-2 text-[13.5px] font-bold text-accent" {...reste}>
      <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full border border-accent/60 text-[16px] leading-none">+</span>
      {children}
    </button>
  )
}

function BoutonRetirer({ onClick, nom }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Retirer ${nom}`} className="grid h-[48px] w-[44px] flex-none place-items-center rounded-xl border border-line-strong text-[18px] leading-none text-muted hover:text-navy">
      ×
    </button>
  )
}

function Couleur({ libelle, valeur, onChange, defaut, champ }) {
  const ok = /^#[0-9a-fA-F]{6}$/.test(valeur || '')
  return (
    <Champ libelle={libelle} defaut={defaut}>
      <div className="flex gap-2.5">
        <input
          type="color"
          value={ok ? valeur : '#74DDA6'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label={`${libelle} : sélecteur`}
          className="h-[48px] w-[58px] flex-none cursor-pointer rounded-xl border border-line-strong bg-transparent p-1"
        />
        <input
          className="field font-mono uppercase"
          value={valeur}
          onChange={(e) => onChange(e.target.value.trim().replace(/^([0-9a-fA-F]{6})$/, '#$1').toUpperCase())}
          placeholder="#C9A46A"
          maxLength={7}
          aria-label={`${libelle} : code couleur`}
          data-champ={champ}
        />
      </div>
    </Champ>
  )
}

/** Une liste de polices, chacune écrite dans sa propre police. */
function Polices({ liste, valeur, onChange, exemple, grand }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {liste.map((p) => (
        <button
          key={p}
          type="button"
          data-police={p}
          aria-pressed={valeur === p}
          onClick={() => onChange(p)}
          className={`min-h-[64px] rounded-[12px] border px-3 py-2 text-left transition ${valeur === p ? 'border-accent bg-accent-pastel' : 'border-line bg-surface hover:border-line-strong'}`}
        >
          <span className={`block truncate text-navy ${grand ? 'text-[21px] leading-tight' : 'text-[14.5px] leading-snug'}`} style={{ fontFamily: `'${p}', sans-serif` }}>
            {exemple}
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] text-muted">{p}</span>
        </button>
      ))}
    </div>
  )
}

/** Un petit aperçu de chaque effet 3D, dessiné en CSS aux couleurs choisies. */
function ApercuEffet({ effet, couleur, seconde }) {
  const fond = { background: '#0B0B0C' }
  if (effet === 'Particules')
    return (
      <span aria-hidden="true" className="relative block h-[72px]" style={fond}>
        {POINTS.map(([x, y, r], i) => (
          <span key={i} className="absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, background: i % 3 ? couleur : seconde, opacity: 0.35 + (i % 4) * 0.2 }} />
        ))}
      </span>
    )
  if (effet === 'Objet 3D')
    return (
      <span aria-hidden="true" className="grid h-[72px] place-items-center" style={fond}>
        <span className="h-11 w-11" style={{ borderRadius: '46% 54% 58% 42% / 44% 48% 52% 56%', background: `radial-gradient(circle at 30% 28%, #fff 0%, ${seconde} 14%, ${couleur} 52%, #0B0B0C 100%)`, boxShadow: `0 8px 22px -8px ${couleur}` }} />
      </span>
    )
  if (effet === 'Fond animé')
    return (
      <span aria-hidden="true" className="block h-[72px]" style={{ background: `radial-gradient(60% 90% at 20% 30%, ${couleur} 0%, transparent 70%), radial-gradient(70% 90% at 85% 75%, ${seconde} 0%, transparent 70%), #0B0B0C` }} />
    )
  return (
    <span aria-hidden="true" className="grid h-[72px] place-items-center font-display text-[24px] font-bold tracking-tight" style={{ ...fond, color: couleur }}>
      Aa
    </span>
  )
}

const POINTS = [
  [8, 20, 3], [16, 62, 4], [24, 34, 2], [31, 74, 3], [38, 18, 4], [44, 50, 5], [50, 30, 3], [55, 68, 4],
  [61, 44, 5], [66, 16, 2], [71, 58, 3], [77, 30, 4], [83, 70, 2], [88, 44, 3], [93, 22, 2], [47, 82, 2],
]
