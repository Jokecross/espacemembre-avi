/** @type {import('tailwindcss').Config} */
// Charte Académie AVI, la même que la page de vente (mode sombre uniquement) :
// fond #0B0D0C, cartes #131615 / #1A1E1C, accent vert menthe #74DDA6.
// Outfit pour les titres, Inter pour le reste.
// Les valeurs vivent dans les variables CSS de src/index.css (:root) ; ici,
// on ne fait que les nommer. Les noms sont ceux de l'espace d'origine
// (navy = titres, ink = texte…) : les écrans n'ont pas à changer.
const v = (nom) => `rgb(var(${nom}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: v('--rgb-text'),          // titres et texte fort  #f4f6f5
        ink: v('--rgb-text-2'),         // texte courant         #c5cbc7
        muted: v('--rgb-text-3'),       // texte secondaire      #8e9692
        line: 'var(--color-line)',      // #232826
        'line-strong': 'var(--color-line-2)', // #2e3431
        accent: v('--rgb-accent'),      // vert menthe, seul accent
        'accent-light': v('--rgb-accent-hover'),
        'accent-pastel': 'var(--color-accent-soft)',
        'on-accent': v('--rgb-on-accent'), // texte posé sur l'accent (sombre #0b0d0c)
        canvas: v('--rgb-bg'),          // fond de page
        surface: v('--rgb-surface'),    // cartes
        panel: v('--rgb-surface-2'),    // bloc dans une carte
        // Une seule couleur d'accent : ce qui est « fait » se dit en vert menthe.
        success: v('--rgb-accent'),
        'success-bg': 'var(--color-accent-soft)',
        // Les erreurs, et elles seules : #ff8a7a.
        red: {
          50: 'rgba(255,138,122,.08)',
          100: 'rgba(255,138,122,.14)',
          200: 'rgba(255,138,122,.32)',
          600: v('--rgb-error'),
          700: v('--rgb-error'),
        },
      },
      fontFamily: {
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        title: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      backgroundImage: {
        grad: 'var(--grad)', // le dégradé menthe → jaune-vert du bouton de la page de vente
      },
      boxShadow: {
        card: 'none',
        lift: '0 18px 40px rgba(0,0,0,.5)',
      },
    },
  },
  plugins: [],
}
