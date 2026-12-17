import Icone from './Icone.jsx'

/** Les règles d'or du workshop : en grand au J0, rappelées en haut des autres jours. */
export const REGLES_OR = [
  "Un prompt = un message. Attends que Base44 ait fini avant d'envoyer le suivant.",
  'Toujours la même discussion Base44, du J0 au J7.',
  'Ne clique pas sur les suggestions de Base44 sous le chat : elles consomment des crédits et sortent du parcours.',
  'Base44 se fait sur ordinateur.',
]

function Liste() {
  return (
    <ul className="space-y-2.5">
      {REGLES_OR.map((r) => (
        <li key={r} className="flex gap-3 text-[14.5px] leading-relaxed text-navy">
          <Icone nom="valide" taille={17} className="mt-[3px] text-accent" />
          <span className="min-w-0">{r}</span>
        </li>
      ))}
    </ul>
  )
}

export default function ReglesOr({ rappel }) {
  if (rappel)
    return (
      <details data-regles="rappel" className="group mt-5 rounded-[14px] border border-line bg-surface">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center gap-3 px-4 text-[14px] font-semibold text-navy sm:px-5">
          <span className="barres" aria-hidden="true" />
          <span className="flex-1">Rappel : les règles d'or</span>
          <span className="rotate-90 text-muted transition group-open:-rotate-90">
            <Icone nom="fleche" taille={16} />
          </span>
        </summary>
        <div className="px-4 pb-4 sm:px-5">
          <Liste />
        </div>
      </details>
    )
  return (
    <section data-regles="complet" className="carte-phare mt-5 !p-5 sm:!p-6">
      <h2 className="text-[18px] sm:text-[20px]">Les règles d'or</h2>
      <div className="mt-3.5">
        <Liste />
      </div>
    </section>
  )
}
