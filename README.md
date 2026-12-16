# Espace membre — Académie AVI (créations IA)

> **Académie AVI (16/12/2026).** Ce dossier part de celui du client précédent (même mécanique).
> Le programme est **gratuit** ; seul l'abonnement au logiciel IA partenaire est payant, et on
> ne nomme jamais ce logiciel côté élève (« l'outil IA »). Il construit une application web :
> il ne génère ni image ni vidéo. L'état du projet et ce qu'il reste à fournir : `A-COMPLETER.md`.

Le portail des élèves de l'Académie AVI (créateur : Nathan), après l'inscription sur la
page de vente et l'appel de lancement : le parcours « Ton outil Régie en 7 jours »
(jour 0 = l'appel, puis un jour s'ouvre chaque nuit), les modules vidéo de la formation,
puis la proposition d'accompagnement. Régie est le studio de travail quotidien d'un
créateur de contenus IA : idées, prompts, tarifs, fiche d'avatar, clients, calendrier de
publication. Vite + React + Tailwind, fonctions `api/` sur Vercel ; données, comptes et
vidéos dans la base Supabase de l'Académie AVI (à créer), partagée avec la page de vente
et le CRM (`~/Loseless Nathan/`).

Charte de l'Académie AVI, mode sombre uniquement : fond #0B0D0C, cartes #131615 /
#1A1E1C, lignes #232826 / #2E3431, texte #F4F6F5 / #C5CBC7 / #8E9692, un seul accent vert
menthe #74DDA6 (survol #93E8BB), bouton principal en dégradé menthe → jaune-vert
(#7FE0B0 → #C8E58A) avec un texte sombre #0B0D0C, erreurs #FF8A7A. Outfit pour les
titres, Inter pour le texte, polices en local (`public/fonts/`). Variables dans
`src/index.css` (`:root`), noms dans `tailwind.config.js` (`bg-grad` = le dégradé,
`text-on-accent` = le texte sombre posé sur l'accent).

Noms affichés : `src/lib/marque.js` (MARQUE, OFFRE, JOURS, OUTIL, NOM_APP, APP,
LIVES, ACCOMPAGNEMENT).

```
src/lib/marque.js            noms, durées (programme 7, workshop 7), accompagnement
src/lib/atelier.js           le parcours : jour 0 + 7 jours (étapes, réussite, prompt), secours
src/lib/programme.js         modules de la formule + modules des autres offres (verrouillés)
src/lib/useWorkshop.js       les jours tels que la base les ouvre
src/pages/Login.jsx          connexion (e-mail + mot de passe)
src/pages/Invite.jsx         /bienvenue/<jeton> : l'élève crée son compte
src/pages/Modules.jsx        accueil : prochaine action, outils, programme, accompagnement
src/pages/Lesson.jsx         le lecteur, « j'ai terminé », le programme à droite
src/pages/Workshop.jsx       « Ton outil Régie, en 7 jours » : le jour 0 et les 7 jours
src/pages/WorkshopJour.jsx   un jour : ce qu'on construit, vidéo, blocs, prompt(s), capture
src/pages/WorkshopSecours.jsx « Si ça ne marche pas » : les consignes de secours
src/pages/WorkshopAdmin.jsx  back-office : les prompts, le rythme, les vidéos
src/pages/Outils.jsx         les outils recommandés
src/pages/Admin.jsx          back-office : invitations, suivi, membres, formules, contenu,
                             parcours 7 jours, outils, accompagnement
src/components/PromptJ0.jsx            le prompt du jour 0 sous les invitations
src/components/PromptAtelier.jsx       un prompt à copier, tel qu'il est en base (rien s'il est vide)
src/components/CarteAccompagnement.jsx la carte d'accompagnement
api/invite-accept.js         crée le compte depuis une invitation (clé service_role)
api/reset-password.js        un admin pose un nouveau mot de passe
api/video-token.js           URL de lecture d'une leçon, après contrôle des droits
scripts/contenu-avi.sql      les 5 modules provisoires, leur leçon, les formules, les 7 jours (sans prompt)
scripts/captures.mjs         captures d'écran sur données de démonstration (Playwright)
```

**Aucun prompt n'entre dans ce dépôt.** Les prompts vivent dans la base
(`workshop_reglages.prompt_j0` et `prompts_sos`, `workshop_jours.prompt`) et se
corrigent dans le back-office, onglet « Parcours 7 jours ». Ceux de Régie sont dans
`~/Loseless Nathan/Outil workshop/` (hors dépôt), et `src/lib/atelier.js` suit leurs étapes.

## Installer la base

Voir `supabase/LISEZMOI.md` et `A-COMPLETER.md`.

## Aperçu local

    npm install
    npm run dev -- --host 127.0.0.1 --port 8262      # besoin d'un .env (voir .env.example)

Captures sur données de démonstration, sans base :

    VITE_SUPABASE_URL=https://demo.supabase.co VITE_SUPABASE_ANON_KEY=demo npx vite build --outDir dist-demo
    node scripts/captures.mjs                         # images dans captures/
