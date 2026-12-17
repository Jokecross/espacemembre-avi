import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { JOURS_WORKSHOP } from '../lib/marque.js'

/**
 * Où en sont les élèves de leur workshop : la date de leur J0, le jour
 * débloqué, les jours qu'ils ont terminés et si leur fiche studio est remplie.
 *
 * Le jour débloqué n'est qu'une horloge (création du compte + N × 24 h). Ce qui
 * désigne qui rappeler, c'est l'écart avec les jours réellement terminés.
 */
export default function SuiviWorkshop() {
  const [lignes, setLignes] = useState(null)
  const [filtre, setFiltre] = useState('retard')

  useEffect(() => {
    supabase
      .from('suivi_workshop')
      .select('*')
      .order('jours_de_retard', { ascending: false })
      .then(({ data }) => setLignes(data || []))
  }, [])

  if (!lignes) return <p className="text-muted">Chargement…</p>

  const vus = lignes.filter((l) =>
    filtre === 'retard' ? l.jours_de_retard >= 2 : filtre === 'fiche' ? !l.fiche_remplie : true,
  )
  const date = (iso) =>
    iso ? new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {[
          ['retard', 'En retard'],
          ['fiche', 'Fiche non remplie'],
          ['tous', 'Tous'],
        ].map(([cle, nom]) => (
          <button
            key={cle}
            onClick={() => setFiltre(cle)}
            className={`rounded-full px-4 py-2 text-[13.5px] font-bold transition ${
              filtre === cle ? 'bg-grad text-on-accent' : 'border border-line-strong bg-surface text-navy'
            }`}
          >
            {nom}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-muted">{vus.length} élève(s)</span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11.5px] uppercase tracking-[.1em] text-muted">
              <th className="py-2.5 pr-3 font-bold">Élève</th>
              <th className="py-2.5 pr-3 font-bold">J0 le</th>
              <th className="py-2.5 pr-3 font-bold">Jour débloqué</th>
              <th className="py-2.5 pr-3 font-bold">Jours terminés</th>
              <th className="py-2.5 pr-3 font-bold">Fiche studio</th>
              <th className="py-2.5 pr-3 font-bold">Retard</th>
            </tr>
          </thead>
          <tbody>
            {vus.map((l) => {
              const faits = l.jours_termines || []
              return (
                <tr key={l.id} className="border-b border-line/70">
                  <td className="py-3 pr-3">
                    <b className="block font-title text-navy">{l.prenom || '—'}</b>
                    <span className="text-[12.5px] text-muted">{l.email}</span>
                  </td>
                  <td className="py-3 pr-3 text-[12.5px] text-muted">{date(l.j0_le)}</td>
                  <td className="py-3 pr-3 font-title font-bold text-navy">J{l.jour} / {JOURS_WORKSHOP}</td>
                  <td className="py-3 pr-3">
                    <span className="flex gap-1">
                      {Array.from({ length: JOURS_WORKSHOP + 1 }, (_, n) => (
                        <span
                          key={n}
                          title={`Jour ${n}${faits.includes(n) ? ' terminé' : n <= l.jour ? ' ouvert' : ' verrouillé'}`}
                          className={`grid h-6 w-6 place-items-center rounded-[6px] text-[10.5px] font-bold ${
                            faits.includes(n)
                              ? 'bg-grad text-on-accent'
                              : n <= l.jour
                                ? 'border border-accent/50 text-navy'
                                : 'border border-line text-muted'
                          }`}
                        >
                          {n}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    {l.fiche_remplie ? <span className="pill pill-success">remplie</span> : <span className="pill pill-muted">à remplir</span>}
                  </td>
                  <td className="py-3 pr-3">
                    {l.jours_de_retard >= 2 ? (
                      <span className="pill bg-red-50 text-red-600">{l.jours_de_retard} jours</span>
                    ) : l.jours_de_retard === 1 ? (
                      <span className="pill pill-muted">1 jour</span>
                    ) : (
                      <span className="pill pill-success">à jour</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {!vus.length && <p className="py-8 text-center text-sm text-muted">Personne dans cette catégorie.</p>}
      </div>
    </>
  )
}
