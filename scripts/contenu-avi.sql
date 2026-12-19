-- =====================================================================
--  Académie AVI — le contenu de l'espace membre
--  À passer APRÈS ~/Loseless Nathan/CRM/supabase/INSTALLATION.sql.
--  Supabase → SQL Editor → New query → coller → Run. Rejouable.
--
--  Ce que ce fichier pose :
--    1. les formules (mêmes clés que la base du CRM) ;
--    2. les 17 vidéos de Nathan (dossier Drive relu le 19/12/2026), une par module,
--       et le module bonus « sites » (5 vidéos) ;
--    3. une leçon par module, SANS vidéo : les vidéos de Nathan ne sont
--       pas encore fournies. [À FOURNIR : vidéos et titres définitifs]
--       Elles se déposent ensuite dans le back-office (onglet Contenu),
--       ou en remplissant la colonne `lien` ci-dessous puis en rejouant ;
--    4. les titres et résumés des 7 jours du parcours (l'outil « Régie ») ;
--    5. la carte « accompagnement », éteinte.
--
--  Répartition par formule (Martin, 16/12/2026) : 1 à 6 / 1 à 12 / 1 à 20.
--         Mensuel Builder (mensuel)         modules 1 à 6
--         Annuel Starter  (annuel)          modules 1 à 12
--         Annuel Builder  (annuel_builder)  modules 1 à 20 (16 pour l'instant)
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

-- Répartition décidée par Martin le 16/12/2026 : 1 à 6 / 1 à 12 / 1 à 20.
insert into public.plans (code, label, rank, dernier_module) values
  ('mensuel',        'Mensuel Builder', 1, 6),
  ('annuel',         'Annuel Starter',  2, 12),
  ('annuel_builder', 'Annuel Builder',  3, 20)
on conflict (code) do update
  set label = excluded.label, rank = excluded.rank, dernier_module = excluded.dernier_module;

-- ---------------------------------------------------------------------
-- 2 et 3. Les modules et leur vidéo (lecteur Google Drive)
-- ---------------------------------------------------------------------
-- Dossier Drive « Formation » de Nathan (id 14h6DUvvEMxIBOt5I6PbgTDfA1CLHFkQS,
-- partagé « toute personne disposant du lien » : ne pas changer ce partage,
-- sinon les vidéos ne se lisent plus). Relu le 19/12/2026 : Nathan a renommé
-- chaque fichier « N - titre ». 17 vidéos, numérotées 1 à 11 puis 13 à 18
-- (il n'y a pas de numéro 12). Les titres sont les siens, sans le numéro ni
-- l'émoji ; l'ordre est celui de ses numéros.
--   1 à 8    : sous-dossier « Module Image & Video »
--   9 à 11   : sous-dossier « Module influ IA »
--   12 à 17  : sous-dossier « Ia mastery » (ses numéros 13 à 18)
drop table if exists _avi_videos;
create temporary table _avi_videos (pos int primary key, titre text, drive text);
insert into _avi_videos values
  (1,  'Maîtriser la génération d’images',             '1-k7tVYODXbybncJc38Ja-jTamFa2YWtO'),
  (2,  'Nano Banana Pro sur Google Flow',              '1jorCCbRrccVNXk-bRBGkY6UYKG2_ZC1_'),
  (3,  'Recréer une image de référence',               '1fwkPHzBABeR_-hyxInMk3oSoCivop8lO'),
  (4,  'Vidéo IA : les fondations',                    '1q6gyUbLW-gpGGQeoxnVBWkbP66JE-CJW'),
  (5,  'Tutoriel complet : Veo 3.1 et Flow',           '1KGFEseGcTMsXcUWawODHizE9jR31AZKi'),
  (6,  'Créer des publicités avec l’IA',               '14Ob0y4tYAFnRH5vkf8UocpfaJXHlSS_8'),
  (7,  'Logiciel Kling : vidéo et motion control',     '1qoZJpmUc9rY3jCMJav6KnY7rvUXnuqk5'),
  (8,  'Maîtriser le motion control',                  '1HbcMHEgx0XkqI2G7cpYQqOLGcxujR8EZ'),
  (9,  'Créer le visage de ton influenceur IA',        '1mo4HdIAlP-oBAj3QlvYrjGEhIbG_3Kkp'),
  (10, 'Cheveux et outfits pour ton influenceur IA',   '1AjPDlCLvJHnIyS2zXqgLGmH-z7dn-6YJ'),
  (11, 'Contenu lifestyle pour ton influenceur IA',    '14D5MyUM_PlH7UNz8JhPf6Ppifm3PLE-v'),
  (12, 'Choisir ton influenceuse',                     '1bKqzXMib_CgbbTDbA8vaDAbBN6-TS2ry'),
  (13, 'Analyser les comptes viraux',                  '1KlDL7t5YtS44YOawPVC2UQh5ZyKIit_8'),
  (14, 'Créer des scripts viraux',                     '1Br95VOD3r8pWIdaMfjPiNugtV3QoGYyS'),
  (15, 'Créer ta vidéo podcast',                       '14_Q5rCldFrtyc3iBO_ZrXGYuMt_yCfIi'),
  (16, 'Poster sans se faire shadowban',               '1GBzGztnOIfqP27s6GFUWhxWBzQnc8T6c'),
  (17, 'Publier comme un pro',                         '1osrGtZAJOq8KhqSFrRPbRteFe60v_trJ');

insert into public.modules (position, title, is_intro, is_bonus)
select pos, titre, false, false from _avi_videos
on conflict (position) do update
  set title = excluded.title, is_intro = false, is_bonus = false;

-- Le lien Drive suit le fichier : l'ordre de Nathan a changé (6, 7 et 8).
insert into public.lessons (module_id, position, title, vimeo_url)
select m.id, 1, v.titre, 'https://drive.google.com/file/d/' || v.drive || '/preview'
from _avi_videos v
join public.modules m on m.position = v.pos
on conflict (module_id, position) do update
  set title = excluded.title,
      vimeo_url = case when public.lessons.video_path is null then excluded.vimeo_url else public.lessons.vimeo_url end;

-- ---------------------------------------------------------------------
-- 3 bis. Le module « sites » (sous-dossier « Site », ajouté le 18/12/2026)
-- ---------------------------------------------------------------------
-- Cinq vidéos nommées « 01 - Clip 2 » à « 05 - Clip 6 » : titres provisoires
-- [À FOURNIR par Nathan]. Posé comme module BONUS : ouvert dès l'arrivée, dans
-- toutes les formules, sans toucher à la répartition 1 à 6 / 1 à 12 / 1 à 20.
-- [À VALIDER par Martin : cet emplacement]
insert into public.modules (position, title, is_intro, is_bonus)
values (101, 'Créer et vendre des sites IA', false, true)
on conflict (position) do update set title = excluded.title, is_intro = false, is_bonus = true;

insert into public.lessons (module_id, position, title, vimeo_url)
select m.id, v.pos, v.titre, 'https://drive.google.com/file/d/' || v.drive || '/preview'
from (values
  (1, 'Sites IA · partie 1', '1er-jwZAIdC8h6Qu8iuiRXqFxHSO1IJtQ'),
  (2, 'Sites IA · partie 2', '1zX1Uck9RT-sUfXVizAQayKQU-B0Qtj8a'),
  (3, 'Sites IA · partie 3', '1Hy8GPoTvT0JYx7m_3r7T5U1daBSqLGd1'),
  (4, 'Sites IA · partie 4', '1xUlJkqFNzO6aHiSF953fTouMjKieZ4UV'),
  (5, 'Sites IA · partie 5', '1Aji_tOjIsb1qhAP-a1SUWM1op0F5wYaq')
) v(pos, titre, drive)
join public.modules m on m.position = 101
on conflict (module_id, position) do update
  set title = excluded.title,
      vimeo_url = case when public.lessons.video_path is null then excluded.vimeo_url else public.lessons.vimeo_url end;

insert into public.plan_modules (plan_code, module_id)
select p.code, m.id from public.plans p, public.modules m where m.position = 101
on conflict do nothing;

delete from public.plan_modules pm using public.modules m
 where pm.module_id = m.id and m.position > 20 and not m.is_bonus;
drop table _avi_videos;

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
