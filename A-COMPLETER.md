# À compléter — espace membre Académie AVI

> **Académie AVI (16/12/2026).** Ce dossier part de celui du client précédent. Le programme est
> **gratuit** ; seul l'abonnement au logiciel IA partenaire est payant, et ce logiciel n'est
> jamais nommé côté élève. Il construit une application web, il ne génère ni image ni vidéo.
> Aucun chiffre de revenus, aucune promesse de gain dans les textes.

## Branchements (rien n'est créé : accord de Martin requis)
- [ ] Projet Supabase de l'Académie AVI, puis `~/Loseless Nathan/CRM/supabase/INSTALLATION.sql`, `scripts/contenu-avi.sql`, et `~/Loseless Nathan/Outil workshop/regie.sql` (les prompts, hors dépôt)
- [ ] URL du projet → `VITE_SUPABASE_URL` et `SUPABASE_URL` (Vercel, et `.env` en local)
- [ ] Clé anon → `VITE_SUPABASE_ANON_KEY` (Vercel, et `.env` en local)
- [ ] Clé service_role → `SUPABASE_SERVICE_ROLE_KEY`, **dans Vercel seulement**, sans préfixe `VITE_`
- [ ] Supabase → Authentication : inscriptions libres fermées (on n'entre que par invitation)
- [ ] Premier compte admin (ligne dans `staff` côté CRM, ou `members.role = 'admin'`)
- [ ] Domaine de l'espace membre → à donner au CRM (`ESPACE_URL`, lien d'invitation)

## À recouper avec le CRM (même base)
L'espace attend exactement le schéma de `~/Loseless Nathan/CRM/supabase/INSTALLATION.sql`
(identique à celui du client précédent). Le CRM doit garder :
- tables : `members`, `plans` (+ colonne `dernier_module`), `plan_modules`, `modules`, `lessons`, `lesson_progress`, `invites`, `tools`, `prochaines_etapes`, `workshop_reglages` (`prompt_j0`, `prompts_sos`, `video_systeme_url`, `modules_avant_j3`, `jour_deblocage`), `workshop_jours` (`titre`, `resume`, `prompt`, `prompt_2`, `video_url`, `consignes`), captures des jours (+ bucket), vue `suivi_workshop`
- RPC : `mon_guide`, `mon_etat_workshop`, `workshop_demarrer(p_fuseau)`, `mon_workshop`, `my_modules`, `plan_matrix`, `formules_recalculer`, `creer_acces_espace(p_lead)` (côté CRM)
- formules : **Mensuel Builder** (`mensuel`), **Annuel Starter** (`annuel`), **Annuel Builder** (`annuel_builder`). Pas de formule `acces`.
- `api/` (Vercel) : `invite-accept`, `reset-password`, `video-token` (clé service_role)

## Contenu
- [ ] [À FOURNIR] vidéos et titres définitifs des modules. Aujourd'hui 5 modules provisoires, sans vidéo, titres tirés du plan de la page de Nathan : 1 « Le meilleur de l'IA, entre tes mains », 2 « Faire exploser ton contenu IA », 3 « Images & graphismes IA », 4 « Transformer tes créations en argent », 5 « Toujours à jour » → `scripts/contenu-avi.sql` (colonne `lien`) ou back-office → Contenu
- [ ] [À DÉCIDER par Martin] la répartition des modules par formule. Provisoire : mensuel = modules 1-2, annuel = 1-4, annuel_builder = 1-5 (`dernier_module` dans `scripts/contenu-avi.sql`, puis rejouer le fichier)
- [ ] [À VALIDER] le nom de l'outil construit pendant le parcours, « Régie » (`NOM_APP` dans `src/lib/marque.js`, et les prompts de `Outil workshop/`)
- [ ] [À VALIDER] le découpage du parcours en 7 jours (`src/lib/atelier.js`) : idées, prompts et coach, tarifs, avatar, clients, publications, tableau de bord
- [ ] [À VALIDER] l'intitulé de l'offre sous le logo (`OFFRE` dans `src/lib/marque.js`, aujourd'hui « Programme créations IA »)
- [ ] Les prompts de chaque jour et les consignes de secours : générés par `Outil workshop/generer.py` (`regie.sql`), à passer sur la base, puis corrigeables dans le back-office → Parcours 7 jours. Aucun prompt dans le dépôt.
- [ ] [À FOURNIR] la vidéo « comment se passe ton lancement » et les vidéos des jours, s'il y en a (back-office → Parcours 7 jours)
- [ ] Outils recommandés (le logiciel partenaire et les outils de génération que Nathan utilise, codes promo) → back-office → Outils. [À FOURNIR]

## Lives et appel de lancement
- [ ] [À FOURNIR] s'il y a des lives : lien et horaire → `LIVES` dans `src/lib/marque.js`. Aucun live n'est annoncé dans les textes de l'espace tant que ce n'est pas confirmé
- [ ] Le logiciel partenaire reste « l'outil IA » partout côté élève (`OUTIL` dans `src/lib/marque.js`)

## Accompagnement
- [ ] [À VALIDER avec le client : à quel moment et comment]. Carte en bas de l'accueil quand tous les jours sont ouverts ou tous les modules vus ; éteinte par défaut
- [ ] [À FOURNIR] texte (2-3 phrases) et lien → back-office → Accompagnement, puis cocher « Afficher ». Aucun prix, aucun chiffre de revenus, aucune promesse de gain

## Charte
- [x] Charte de l'Académie AVI (mode sombre uniquement) : fond #0B0D0C, cartes #131615 / #1A1E1C, lignes #232826, accent vert menthe #74DDA6, bouton en dégradé #7FE0B0 → #C8E58A à texte sombre #0B0D0C, Outfit + Inter en local (`public/fonts/`)
- [ ] [À FOURNIR : logo]. En attendant, mot-symbole texte (`src/components/Logo.jsx`) et favicon assorti (`public/favicon.svg`, `public/favicon.png`)
