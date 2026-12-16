/** Le mot-symbole de l'Académie AVI : un carré arrondi vert menthe avec un
 *  triangle « lecture », puis le nom en Outfit. Provisoire, dessiné ici
 *  faute de logo fourni. [À FOURNIR : logo]
 *  `compact` : la version de l'en-tête du téléphone, un peu plus petite. */
export default function Logo({ compact = false, className = '' }) {
  const cote = compact ? 28 : 34
  return (
    <span
      role="img"
      aria-label="Académie AVI"
      className={`inline-flex flex-none select-none items-center gap-2.5 ${className}`}
    >
      {/* Le dégradé est posé en CSS, pas dans un <linearGradient> : deux logos
          coexistent dans la page (barre latérale et en-tête du téléphone), et
          un dégradé SVG référencé depuis celui qui est masqué ne s'affiche pas. */}
      <span
        aria-hidden="true"
        className="grid flex-none place-items-center bg-grad"
        style={{ width: cote, height: cote, borderRadius: cote * 0.3 }}
      >
        <svg width={cote * 0.5} height={cote * 0.5} viewBox="0 0 16 16">
          <path d="M4.2 2.6v10.8a.9.9 0 0 0 1.37.77l8.7-5.4a.9.9 0 0 0 0-1.54l-8.7-5.4a.9.9 0 0 0-1.37.77Z" fill="#0b0d0c" />
        </svg>
      </span>
      <span
        className="font-display font-semibold leading-none text-navy"
        style={{ fontSize: compact ? 16 : 18, letterSpacing: '-0.02em' }}
      >
        Académie <span className="text-accent">AVI</span>
      </span>
    </span>
  )
}
