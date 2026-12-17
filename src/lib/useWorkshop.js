import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase.js'
import { FICHE_VIDE } from './fiche.js'

/** Le fuseau de l'élève : il ne sert plus au déblocage (24 h pile), seulement au suivi. */
function fuseauNavigateur() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null
  } catch {
    return null
  }
}

async function moi() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user?.id || null
}

/**
 * Les jours J0 à J7 tels que la base les ouvre (`mon_workshop`), et la fiche
 * studio de l'élève.
 *
 * C'est la base qui décide de ce qui est ouvert : un jour à venir revient sans
 * étapes, sans vidéo et sans prompt. Changer l'heure de son ordinateur ne
 * donne rien.
 */
export function useWorkshop() {
  const [jours, setJours] = useState(null)
  const [fiche, setFiche] = useState(undefined) // undefined = pas encore chargée

  const recharger = useCallback(
    () => supabase.rpc('mon_workshop').then(({ data }) => setJours(data || [])),
    [],
  )

  const chargerFiche = useCallback(async () => {
    const id = await moi()
    if (!id) return setFiche(null)
    const { data } = await supabase
      .from('workshop_fiches')
      .select('donnees, complete')
      .eq('member_id', id)
      .maybeSingle()
    setFiche(data ? { donnees: { ...FICHE_VIDE, ...data.donnees }, complete: !!data.complete } : null)
  }, [])

  useEffect(() => {
    supabase.rpc('workshop_demarrer', { p_fuseau: fuseauNavigateur() }).then(() => recharger())
    chargerFiche()
  }, [recharger, chargerFiche])

  return { jours, fiche, recharger, chargerFiche }
}

/** Enregistre la fiche studio. Renvoie un message d'erreur, ou rien. */
export async function enregistrerFiche(donnees, complete) {
  const id = await moi()
  if (!id) return 'Tu es déconnecté. Reconnecte-toi, puis réessaie.'
  const { error } = await supabase
    .from('workshop_fiches')
    .upsert({ member_id: id, donnees, complete, updated_at: new Date().toISOString() })
  return error ? error.message : null
}

/** Enregistre les cases cochées et, s'il y a lieu, « J'ai terminé ». */
export async function enregistrerAvancement(jour, cases, termine) {
  const id = await moi()
  if (!id) return 'Tu es déconnecté. Reconnecte-toi, puis réessaie.'
  const { error } = await supabase.from('workshop_avancement').upsert({
    member_id: id,
    jour,
    cases,
    termine_at: termine ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  })
  return error ? error.message : null
}

/** « 6 h 12 », « 1 j 3 h », « 12 min » : le temps avant l'ouverture d'un jour. */
export function tempsAvant(iso) {
  if (!iso) return null
  const ms = new Date(iso) - new Date()
  if (ms <= 0) return null
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  if (h >= 24) return `${Math.floor(h / 24)} j ${h % 24} h`
  if (h >= 1) return `${h} h ${String(m).padStart(2, '0')}`
  return `${Math.max(1, m)} min`
}
