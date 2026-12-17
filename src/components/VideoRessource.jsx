import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

/**
 * Une vidéo rangée dans « Outils et ressources » (seau privé). On demande une
 * adresse signée, valable trois heures, au moment de l'afficher.
 */
export default function VideoRessource({ cle, titre }) {
  const [url, setUrl] = useState(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    let vivant = true
    ;(async () => {
      const { data: r } = await supabase.from('resources').select('file_path').eq('cle', cle).maybeSingle()
      if (!r?.file_path) return vivant && setErreur(true)
      const { data } = await supabase.storage.from('videos').createSignedUrl(r.file_path, 3 * 3600)
      if (!vivant) return
      if (data?.signedUrl) setUrl(data.signedUrl)
      else setErreur(true)
    })()
    return () => {
      vivant = false
    }
  }, [cle])

  return (
    <div className="aspect-video overflow-hidden rounded-[14px] border border-line bg-black">
      {url ? (
        <video data-video-ressource src={url} title={titre} controls playsInline preload="metadata" className="h-full w-full" />
      ) : (
        <p className="grid h-full place-items-center px-4 text-center text-sm text-muted">
          {erreur ? 'La vidéo ne se charge pas. Recharge la page, ou préviens l’équipe.' : 'Chargement de la vidéo…'}
        </p>
      )}
    </div>
  )
}
