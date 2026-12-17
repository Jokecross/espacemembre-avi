/* La fiche studio : ce que l'élève remplit une seule fois, et qui personnalise
   tous les prompts du workshop (les {{variables}} du texte en base).

   AUCUN PROMPT ICI : seulement les champs, les styles proposés et la règle de
   remplacement. Les prompts vivent en base (workshop_prompts). */

/** Les 5 styles proposés : en choisir un pré-remplit les 5 champs suivants. */
export const STYLES = [
  {
    style: 'Luxe minimal',
    da_description:
      'sombre et élégant, beaucoup de noir, des touches dorées, des typographies fines, une ambiance de campagne de parfum',
    fond: 'sombre',
    couleur_principale: '#C9A46A',
    couleur_secondaire: '#F3EDE4',
    police_titres: 'Cormorant Garamond',
    police_texte: 'Inter',
  },
  {
    style: 'Cinéma sombre',
    da_description:
      'contrasté et cinématographique, des noirs profonds, une couleur chaude en accent, de très grands titres, une ambiance de bande-annonce',
    fond: 'sombre',
    couleur_principale: '#E8A33D',
    couleur_secondaire: '#F2EFE9',
    police_titres: 'Instrument Serif',
    police_texte: 'Inter',
  },
  {
    style: 'Éditorial clair',
    da_description:
      'clair et raffiné comme un magazine de mode, beaucoup de blanc, de grandes images, des titres en serif élégants',
    fond: 'clair',
    couleur_principale: '#1F1F1F',
    couleur_secondaire: '#C8B79E',
    police_titres: 'Playfair Display',
    police_texte: 'DM Sans',
  },
  {
    style: 'Pop coloré',
    da_description:
      'vif et joyeux, des aplats de couleurs franches, des formes rondes, des titres épais, une énergie de marque lifestyle',
    fond: 'clair',
    couleur_principale: '#FF5A36',
    couleur_secondaire: '#2B59FF',
    police_titres: 'Syne',
    police_texte: 'Manrope',
  },
  {
    style: 'Tech futuriste',
    da_description:
      'moderne et technologique, un fond sombre, des reflets néon, des lignes fines, une ambiance de lancement de produit tech',
    fond: 'sombre',
    couleur_principale: '#7C5CFF',
    couleur_secondaire: '#00E0C6',
    police_titres: 'Space Grotesk',
    police_texte: 'Inter',
  },
]

export const OUTILS_IA = ['Nano Banana Pro', 'Veo 3.1', 'Kling', 'Higgsfield', 'Midjourney', 'Runway', 'ElevenLabs']

/* Les polices Google Fonts proposées : celles des 5 styles, plus quelques
   classiques. [À VALIDER : la liste] */
export const POLICES_TITRES = [
  'Cormorant Garamond', 'Instrument Serif', 'Playfair Display', 'Syne', 'Space Grotesk',
  'Fraunces', 'DM Serif Display', 'Bebas Neue', 'Montserrat', 'Poppins', 'Sora', 'Unbounded',
]
export const POLICES_TEXTE = ['Inter', 'DM Sans', 'Manrope', 'Poppins', 'Work Sans', 'Plus Jakarta Sans', 'Outfit', 'Roboto']

export const NIVEAUX_ANIMATION = ['Sobre', 'Dynamique', 'Spectaculaire']
export const EFFETS_3D = ['Particules', 'Objet 3D', 'Fond animé', 'Aucun']
export const LANGUES = ['Français', 'Anglais', 'Les deux']
export const PAIEMENTS = ['une fois', 'mensuel']

export const FICHE_VIDE = {
  prenom: '', nom_studio: '', ville: '', zone: '', zones_seo: ['', '', ''], niche: '',
  slogan: '', presentation: '',
  services: [
    { nom: '', prix: '', paiement: 'une fois' },
    { nom: '', prix: '', paiement: 'une fois' },
  ],
  outils_ia: [], outil_autre: '',
  da: '', da_description: '', fond: '', couleur_principale: '', couleur_secondaire: '',
  police_titres: '', police_texte: '',
  niveau_animation: '', effet_3d: '', langue_site: '',
  email_pro: '', whatsapp: '', instagram: '', tiktok: '',
}

const t = (v) => (typeof v === 'string' ? v.trim() : '')

/** 06 12 34 56 78 → 33612345678 : des chiffres, avec l'indicatif, sans + ni espace. */
export function normaliserWhatsapp(v) {
  const brut = t(v)
  let c = brut.replace(/\D/g, '')
  if (!c) return ''
  if (c.startsWith('00')) c = c.slice(2)
  else if (!brut.startsWith('+') && c.length === 10 && c.startsWith('0')) c = '33' + c.slice(1)
  return c
}

const prix = (v) => {
  const n = Math.round(Number(String(v).replace(/\s/g, '').replace(',', '.')))
  if (!Number.isFinite(n) || n <= 0) return ''
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

const servicesValides = (f) =>
  (f.services || []).filter((s) => t(s.nom) && prix(s.prix) && PAIEMENTS.includes(s.paiement))
const zonesValides = (f) => (f.zones_seo || []).map(t).filter(Boolean)
const outilsChoisis = (f) => [...(f.outils_ia || []).filter((o) => OUTILS_IA.includes(o)), ...(t(f.outil_autre) ? [t(f.outil_autre)] : [])]
const HEX = /^#[0-9a-fA-F]{6}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Ce qui manque pour que la fiche soit complète : [{ champ, message }]. */
export function manquants(f) {
  const m = []
  const besoin = (champ, libelle) => { if (!t(f[champ])) m.push({ champ, message: libelle }) }
  besoin('prenom', 'Ton prénom')
  besoin('nom_studio', 'Le nom de ton studio')
  besoin('ville', 'Ta ville')
  besoin('zone', 'Où tu travailles')
  const z = zonesValides(f).length
  if (z < 3 || z > 5) m.push({ champ: 'zones_seo', message: 'Entre 3 et 5 villes où tu veux être trouvé sur Google' })
  besoin('niche', 'Les marques que tu vises en premier')
  const s = servicesValides(f).length
  if (s < 2 || s > 6 || s !== (f.services || []).filter((x) => t(x.nom) || String(x.prix || '').trim()).length)
    m.push({ champ: 'services', message: 'Entre 2 et 6 services, chacun avec un nom et un prix' })
  if (!outilsChoisis(f).length) m.push({ champ: 'outils_ia', message: 'Au moins un outil IA' })
  besoin('da', 'Ton style')
  besoin('da_description', 'Ton style en une phrase')
  if (!['sombre', 'clair'].includes(f.fond)) m.push({ champ: 'fond', message: 'Le fond de ton site' })
  if (!HEX.test(t(f.couleur_principale))) m.push({ champ: 'couleur_principale', message: 'Ta couleur principale' })
  if (!HEX.test(t(f.couleur_secondaire))) m.push({ champ: 'couleur_secondaire', message: 'Ta couleur secondaire' })
  besoin('police_titres', 'La police des titres')
  besoin('police_texte', 'La police du texte')
  if (!NIVEAUX_ANIMATION.includes(f.niveau_animation)) m.push({ champ: 'niveau_animation', message: "Le niveau d'animation" })
  if (!EFFETS_3D.includes(f.effet_3d)) m.push({ champ: 'effet_3d', message: 'Ton effet 3D' })
  if (!LANGUES.includes(f.langue_site)) m.push({ champ: 'langue_site', message: 'La langue de ton site' })
  if (!EMAIL.test(t(f.email_pro))) m.push({ champ: 'email_pro', message: 'Ton e-mail pro' })
  if (normaliserWhatsapp(f.whatsapp).length < 10) m.push({ champ: 'whatsapp', message: "Ton numéro WhatsApp, avec l'indicatif" })
  return m
}

/** Les valeurs telles qu'elles s'écrivent dans un prompt, une par variable. */
export function valeurs(f) {
  const s = servicesValides(f)
  return {
    prenom: t(f.prenom),
    nom_studio: t(f.nom_studio),
    ville: t(f.ville),
    zone: t(f.zone),
    zones_seo: zonesValides(f).join(', '),
    niche: t(f.niche),
    slogan: t(f.slogan),
    presentation: t(f.presentation),
    services_noms: s.map((x) => t(x.nom)).join(', '),
    services_liste: s.map((x) => `- ${t(x.nom)} : ${prix(x.prix)} €, ${x.paiement}`).join('\n'),
    outils_ia: outilsChoisis(f).join(', '),
    da: t(f.da),
    da_description: t(f.da_description),
    fond: t(f.fond),
    couleur_principale: t(f.couleur_principale).toUpperCase(),
    couleur_secondaire: t(f.couleur_secondaire).toUpperCase(),
    police_titres: t(f.police_titres),
    police_texte: t(f.police_texte),
    niveau_animation: t(f.niveau_animation),
    effet_3d: t(f.effet_3d),
    langue_site: t(f.langue_site),
    email_pro: t(f.email_pro),
    whatsapp: normaliserWhatsapp(f.whatsapp),
    instagram: t(f.instagram),
    tiktok: t(f.tiktok),
  }
}

const VARIABLE = /\{\{\s*([a-z0-9_]+)\s*(\|([^}]*))?\}\}/g

/**
 * Remplace les variables d'un prompt.
 *   {{nom}}          → la valeur du champ
 *   {{nom|défaut}}   → la valeur, ou le texte par défaut si le champ est vide
 *   {{nom|}}         → la valeur, ou rien si le champ est vide
 * Renvoie les morceaux (pour surligner ce qui vient de la fiche) et le texte
 * final, qui est exactement ce que « Copier » envoie. `propre` est faux s'il
 * reste une accolade double : dans ce cas on n'affiche pas le prompt.
 */
export function remplir(texte, vals) {
  const morceaux = []
  let fin = 0
  const pousser = (txt, perso) => {
    if (!txt) return
    const dernier = morceaux[morceaux.length - 1]
    if (dernier && dernier.perso === perso) dernier.t += txt
    else morceaux.push({ t: txt, perso })
  }
  for (const m of texte.matchAll(VARIABLE)) {
    pousser(texte.slice(fin, m.index), false)
    fin = m.index + m[0].length
    const [entier, nom, barre, defaut] = m
    if (!(nom in vals)) {
      pousser(entier, false) // variable inconnue : laissée telle quelle, donc signalée
      continue
    }
    let v = vals[nom]
    if (v) {
      // Une valeur sur plusieurs lignes garde le retrait de la ligne où elle se pose.
      if (v.includes('\n')) {
        const debutLigne = texte.lastIndexOf('\n', m.index - 1) + 1
        const retrait = texte.slice(debutLigne, m.index)
        if (/^\s*$/.test(retrait)) v = v.split('\n').join('\n' + retrait)
      }
      pousser(v, true)
    } else if (barre) {
      pousser(defaut, false)
    }
  }
  pousser(texte.slice(fin), false)
  const final = morceaux.map((x) => x.t).join('')
  return { morceaux, final, propre: !/\{\{|\}\}/.test(final) }
}

/** Le lien Google Fonts qui charge toutes les polices proposées, pour l'aperçu. */
export const LIEN_POLICES =
  'https://fonts.googleapis.com/css2?' +
  [...new Set([...POLICES_TITRES, ...POLICES_TEXTE])]
    .map((p) => `family=${p.replace(/ /g, '+')}`)
    .join('&') +
  '&display=swap'
