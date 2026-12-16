-- =====================================================================
--  Académie AVI — le contenu de l'espace membre
--  À passer APRÈS ~/Loseless Nathan/CRM/supabase/INSTALLATION.sql.
--  Supabase → SQL Editor → New query → coller → Run. Rejouable.
--
--  Ce que ce fichier pose :
--    1. les formules (mêmes clés que la base du CRM) ;
--    2. 5 modules PROVISOIRES, titres tirés du plan de la page de Nathan ;
--    3. une leçon par module, SANS vidéo : les vidéos de Nathan ne sont
--       pas encore fournies. [À FOURNIR : vidéos et titres définitifs]
--       Elles se déposent ensuite dans le back-office (onglet Contenu),
--       ou en remplissant la colonne `lien` ci-dessous puis en rejouant ;
--    4. les titres et résumés des 7 jours du parcours (l'outil « Régie ») ;
--    5. la carte « accompagnement », éteinte.
--
--  Répartition par formule, PROVISOIRE [À DÉCIDER par Martin] :
--         Mensuel Builder (mensuel)         modules 1 à 2
--         Annuel Starter  (annuel)          modules 1 à 4
--         Annuel Builder  (annuel_builder)  modules 1 à 5
--  Pour changer la répartition : modifier `dernier_module` ci-dessous et
--  rejouer ce fichier. Pas de module d'intro ni de bonus pour l'instant.
--
--  Une leçon qui a déjà un fichier déposé dans le back-office (video_path)
--  ou un lien posé à la main garde sa vidéo. Aucun prompt n'entre jamais
--  dans ce dépôt.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Les formules
-- ---------------------------------------------------------------------
alter table public.plans add column if not exists dernier_module int;

-- dernier_module : 2 / 4 / 5, provisoire. [À DÉCIDER par Martin]
insert into public.plans (code, label, rank, dernier_module) values
  ('mensuel',        'Mensuel Builder', 1, 2),
  ('annuel',         'Annuel Starter',  2, 4),
  ('annuel_builder', 'Annuel Builder',  3, 5)
on conflict (code) do update
  set label = excluded.label, rank = excluded.rank, dernier_module = excluded.dernier_module;

-- ---------------------------------------------------------------------
-- 2 et 3. Les 5 modules provisoires et leur leçon (sans vidéo)
-- ---------------------------------------------------------------------
-- Sous chaque titre, ce que la page de Nathan annonce pour ce module :
--   1  réalisme, clone de toi, qualité cinéma, ton avatar IA
--   2  contenu court, vidéos pour les marques, YouTube sans te montrer,
--      tes propres films
--   3  images et graphismes IA
--   4  monétisation de tes créations
--   5  les mises à jour, au fil des nouveaux outils
-- `lien` : l'adresse de lecture de la vidéo quand elle sera fournie
-- (null = pas encore de vidéo). [À FOURNIR]
drop table if exists _avi_modules;
create temporary table _avi_modules (pos int primary key, titre text, lien text);
insert into _avi_modules values
  (1, 'Le meilleur de l’IA, entre tes mains', null),
  (2, 'Faire exploser ton contenu IA',        null),
  (3, 'Images & graphismes IA',               null),
  (4, 'Transformer tes créations en argent',  null),
  (5, 'Toujours à jour',                      null);

insert into public.modules (position, title, is_intro, is_bonus)
select pos, titre, false, false from _avi_modules
on conflict (position) do update
  set title = excluded.title, is_intro = false, is_bonus = false;

insert into public.lessons (module_id, position, title, vimeo_url)
select m.id, 1, v.titre, v.lien
from _avi_modules v
join public.modules m on m.position = v.pos
on conflict (module_id, position) do update
  set title = excluded.title,
      vimeo_url = case
        when public.lessons.video_path is not null then public.lessons.vimeo_url
        else coalesce(excluded.vimeo_url, public.lessons.vimeo_url)
      end;

-- Pas de module au-delà du cinquième pour l'instant : on retire
-- d'éventuelles attaches restantes d'un passage précédent.
delete from public.plan_modules pm using public.modules m
 where pm.module_id = m.id and m.position > 5;
drop table _avi_modules;

-- ---------------------------------------------------------------------
-- 4. Les 7 jours du parcours : titres et résumés, rien d'autre
-- ---------------------------------------------------------------------
-- Les textes de chaque jour sont dans src/lib/atelier.js ; les prompts,
-- jamais ici. Base neuve : on pose aussi les titres.
insert into public.workshop_jours (jour, titre, resume) values
  (1, 'Tes idées de contenus',          'Chaque idée que tu notes vient se ranger ici, avec son format, sa plateforme et tes remarques.'),
  (2, 'Tes prompts et ton coach',       'Tu ranges tes prompts, tu notes leurs résultats sur six critères, et tu installes ton coach IA.'),
  (3, 'Tes tarifs',                     'Le calculateur qui te dit ce qu''une prestation te laisse vraiment, une fois ton temps et tes outils comptés.'),
  (4, 'La fiche de ton avatar',         'L''IA rédige la fiche de ton avatar : identité, style, ton, décors, règles de cohérence.'),
  (5, 'Tes clients et tes commandes',   'Marques, propositions, statuts : chaque commande suivie, et ta proposition prête à envoyer.'),
  (6, 'Ton calendrier et tes chiffres', 'Tu planifies tes publications, tu relèves tes vues et tes abonnés, l''outil te dit ce qui marche chez toi.'),
  (7, 'Ton tableau de bord',            'On relie tout : tes chiffres de la semaine, ton bilan IA et ton récapitulatif.')
on conflict (jour) do update set titre = excluded.titre, resume = excluded.resume;

-- ---------------------------------------------------------------------
-- 5. La carte « accompagnement », éteinte
-- ---------------------------------------------------------------------
insert into public.prochaines_etapes (id, actif, eyebrow, titre, texte, cta_libelle, cta_url, note)
values (
  1,
  false,
  'Accompagnement · Académie AVI',
  'Passe à la suite avec l''Académie AVI',
  '[À FOURNIR : ce que contient l''accompagnement, en deux ou trois phrases]',
  'Découvrir l''accompagnement',
  '#',
  null
)
on conflict (id) do update
  set eyebrow = excluded.eyebrow, titre = excluded.titre, texte = excluded.texte,
      cta_libelle = excluded.cta_libelle
  where public.prochaines_etapes.texte like '[À COMPL%' or public.prochaines_etapes.texte like '[À FOURNIR%';

-- Les formules, renumérotées d'un coup (service_role / SQL Editor seulement).
select * from public.formules_recalculer();

-- ---------------------------------------------------------------------
-- Vérification
-- ---------------------------------------------------------------------
select m.position, m.title, count(distinct l.id) as lecons,
       string_agg(distinct pm.plan_code, ', ' order by pm.plan_code) as formules
  from public.modules m
  left join public.lessons l       on l.module_id = m.id
  left join public.plan_modules pm on pm.module_id = m.id
 group by m.position, m.title
 order by m.position;

-- 3 lignes attendues : mensuel 2, annuel 4, annuel_builder 5.
select p.code, p.label, count(pm.module_id) as modules
  from public.plans p
  left join public.plan_modules pm on pm.plan_code = p.code
 group by p.code, p.label, p.rank
 order by p.rank;

select jour, titre, (prompt is not null) as a_un_prompt from public.workshop_jours order by jour;
