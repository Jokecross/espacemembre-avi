-- =====================================================================
--  Académie AVI — le workshop en 7 jours (J0 à J7)
--  À coller dans Supabase → SQL Editor → New query → Run. Rejouable.
--
--  Ce fichier ne contient AUCUN prompt (le dépôt est public). Le contenu
--  (jours, étapes, prompts, ressources) se pose avec un second script gardé
--  hors git : « Outil workshop/avi/contenu.sql ».
--
--  Ce qui change par rapport au workshop d'origine :
--   - les jours vont de 0 à 7 et vivent tous en base ;
--   - le J0 est ouvert dès la création du compte, puis un jour de plus
--     toutes les 24 h (création + N × 24 h), et non plus à minuit ;
--   - un jour porte plusieurs prompts (table workshop_prompts) ;
--   - l'élève remplit une fiche studio qui personnalise ses prompts ;
--   - il coche « À vérifier » puis « J'ai terminé » (workshop_avancement).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Les jours : de 0 à 7, avec durée, objectif et cases à vérifier
-- ---------------------------------------------------------------------
alter table public.workshop_jours drop constraint if exists workshop_jours_jour_check;
alter table public.workshop_jours add constraint workshop_jours_jour_check check (jour between 0 and 7);

insert into public.workshop_jours (jour, titre) values (0, 'Jour 0 [À FOURNIR]') on conflict (jour) do nothing;

alter table public.workshop_jours
  add column if not exists duree      text,
  add column if not exists objectif   text,
  add column if not exists a_verifier jsonb,   -- liste de phrases à cocher
  add column if not exists depannage  jsonb;   -- « Si ça ne marche pas » : [{titre, texte}]

-- ---------------------------------------------------------------------
-- 2. Les prompts et les étapes à la main d'un jour
-- ---------------------------------------------------------------------
-- Lus par l'élève uniquement à travers mon_workshop(), qui ne renvoie que
-- les jours ouverts. En direct, seule l'administration y touche.
create table if not exists public.workshop_prompts (
  id            bigint generated always as identity primary key,
  jour          int  not null references public.workshop_jours(jour) on delete cascade,
  ordre         int  not null,
  type          text not null default 'prompt' check (type in ('prompt', 'manuel')),
  titre         text not null,
  a_coller_dans text,
  consigne      text,
  texte         text not null,
  updated_at    timestamptz not null default now(),
  unique (jour, ordre)
);

alter table public.workshop_prompts enable row level security;

drop policy if exists "admin gere les prompts" on public.workshop_prompts;
create policy "admin gere les prompts" on public.workshop_prompts
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- ---------------------------------------------------------------------
-- 3. La fiche studio de l'élève
-- ---------------------------------------------------------------------
create table if not exists public.workshop_fiches (
  member_id  uuid primary key references public.members(id) on delete cascade,
  donnees    jsonb not null default '{}'::jsonb,
  complete   boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.workshop_fiches enable row level security;

drop policy if exists "eleve gere sa fiche" on public.workshop_fiches;
create policy "eleve gere sa fiche" on public.workshop_fiches
  for all to authenticated using (member_id = auth.uid()) with check (member_id = auth.uid());

drop policy if exists "equipe lit les fiches" on public.workshop_fiches;
create policy "equipe lit les fiches" on public.workshop_fiches
  for select to authenticated using (public.is_equipe(auth.uid()));

-- ---------------------------------------------------------------------
-- 4. L'avancement : les cases cochées et « J'ai terminé »
-- ---------------------------------------------------------------------
create table if not exists public.workshop_avancement (
  member_id  uuid not null references public.members(id) on delete cascade,
  jour       int  not null check (jour between 0 and 7),
  cases      jsonb not null default '[]'::jsonb,   -- les numéros des cases cochées
  termine_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (member_id, jour)
);

alter table public.workshop_avancement enable row level security;

drop policy if exists "eleve gere son avancement" on public.workshop_avancement;
create policy "eleve gere son avancement" on public.workshop_avancement
  for all to authenticated using (member_id = auth.uid()) with check (member_id = auth.uid());

drop policy if exists "equipe lit l avancement" on public.workshop_avancement;
create policy "equipe lit l avancement" on public.workshop_avancement
  for select to authenticated using (public.is_equipe(auth.uid()));

-- ---------------------------------------------------------------------
-- 5. Le jour débloqué : création du compte + N × 24 h
-- ---------------------------------------------------------------------
-- 0 à la création, 1 après 24 h, … 7 au plus. L'équipe et les dispensés
-- ont tout. Même horloge pour les modules (jour_deblocage).
create or replace function public.workshop_jour(p_member uuid)
returns int
language sql stable security definer set search_path = public
as $$
  select case
    when p_member is null then 0
    when is_equipe(p_member) then 7
    when exists (select 1 from members where id = p_member and workshop_dispense) then 7
    else coalesce(
      (
        select least(7, greatest(0,
          floor(extract(epoch from (now() - public.workshop_depart(p_member))) / 86400)::int))
        from members m
        where m.id = p_member
      ),
      0
    )
  end;
$$;

-- ---------------------------------------------------------------------
-- 6. Ce que la page de l'élève reçoit
-- ---------------------------------------------------------------------
-- Un jour fermé ne renvoie que son titre, sa durée, son objectif et
-- l'heure d'ouverture : ni étapes, ni vidéo, ni prompt.
drop function if exists public.mon_workshop();
create function public.mon_workshop()
returns table (
  jour        int,
  titre       text,
  duree       text,
  objectif    text,
  ouvert      boolean,
  ouvre_le    timestamptz,
  video_url   text,
  etapes      jsonb,
  a_verifier  jsonb,
  depannage   jsonb,
  prompts     jsonb,
  cases       jsonb,
  termine     boolean
)
language sql stable security definer set search_path = public
as $$
  with e as (
    select case when exists (select 1 from members where id = auth.uid())
                then public.workshop_jour(auth.uid()) else -1 end as jour_max,
           public.workshop_depart(auth.uid()) as debut
  )
  select j.jour,
         j.titre,
         j.duree,
         j.objectif,
         j.jour <= e.jour_max,
         case when j.jour <= e.jour_max or e.debut is null then null
              else e.debut + make_interval(hours => 24 * j.jour) end,
         case when j.jour <= e.jour_max then j.video_url  end,
         case when j.jour <= e.jour_max then j.etapes     end,
         case when j.jour <= e.jour_max then j.a_verifier end,
         case when j.jour <= e.jour_max then j.depannage  end,
         case when j.jour <= e.jour_max then (
           select coalesce(jsonb_agg(jsonb_build_object(
                    'ordre', p.ordre, 'type', p.type, 'titre', p.titre,
                    'a_coller_dans', p.a_coller_dans, 'consigne', p.consigne, 'texte', p.texte
                  ) order by p.ordre), '[]'::jsonb)
             from workshop_prompts p where p.jour = j.jour
         ) end,
         coalesce((select a.cases from workshop_avancement a
                    where a.member_id = auth.uid() and a.jour = j.jour), '[]'::jsonb),
         exists (select 1 from workshop_avancement a
                  where a.member_id = auth.uid() and a.jour = j.jour and a.termine_at is not null)
  from workshop_jours j, e
  order by j.jour;
$$;

revoke all on function public.mon_workshop() from public, anon;
grant execute on function public.mon_workshop() to authenticated;

-- L'état général (barre latérale, déblocage des modules) : même horloge.
create or replace function public.mon_etat_workshop()
returns json
language sql stable security definer set search_path = public
as $$
  select json_build_object(
    'jour',           public.workshop_jour(auth.uid()),
    'jour_deblocage', (select jour_deblocage from workshop_reglages where id = 1),
    'dispense',       coalesce((select workshop_dispense from members where id = auth.uid()), false),
    'equipe',         public.is_equipe(auth.uid()),
    'intro_ok',       public.intro_terminee(auth.uid()),
    'modules_avant',  (select modules_avant_j3 from workshop_reglages where id = 1),
    'fuseau',         public.fuseau_membre(auth.uid()),
    'ouvre_le',       case
      when public.workshop_jour(auth.uid()) >= (select jour_deblocage from workshop_reglages where id = 1) then null
      else public.workshop_depart(auth.uid())
           + make_interval(hours => 24 * (select jour_deblocage from workshop_reglages where id = 1))
    end
  );
$$;

-- ---------------------------------------------------------------------
-- 7. Le suivi côté équipe : J0, jour débloqué, jours terminés, fiche
-- ---------------------------------------------------------------------
drop view if exists public.suivi_workshop;
create view public.suivi_workshop
with (security_invoker = on) as
  select m.id,
         m.first_name as prenom,
         m.email,
         m.plan_code,
         m.activated_at,
         public.workshop_depart(m.id)                         as j0_le,
         public.workshop_jour(m.id)                           as jour,
         coalesce((select array_agg(a.jour order by a.jour)
                     from public.workshop_avancement a
                    where a.member_id = m.id and a.termine_at is not null), '{}') as jours_termines,
         (select max(a.termine_at) from public.workshop_avancement a
           where a.member_id = m.id)                          as dernier_termine_at,
         coalesce((select f.complete from public.workshop_fiches f
                    where f.member_id = m.id), false)         as fiche_remplie,
         (public.workshop_jour(m.id) + 1)
           - (select count(*) from public.workshop_avancement a
               where a.member_id = m.id and a.termine_at is not null)::int as jours_de_retard
    from public.members m
   where m.role = 'member'
     and not m.workshop_dispense;

-- ---------------------------------------------------------------------
-- 8. « Outils et ressources » : les fichiers à télécharger
-- ---------------------------------------------------------------------
-- Les fichiers sont dans le seau privé « videos », dossier « ressources/ ».
-- Un élève activé peut en demander une adresse signée ; le reste du seau
-- (les vidéos des modules) reste fermé.
alter table public.resources drop constraint if exists resources_kind_check;
alter table public.resources add constraint resources_kind_check check (kind in ('fichier', 'prompt', 'video'));
alter table public.resources add column if not exists cle text unique;

drop policy if exists "membre lit les ressources du workshop" on storage.objects;
create policy "membre lit les ressources du workshop" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'videos'
    and (storage.foldername(name))[1] = 'ressources'
    and exists (select 1 from public.members where id = auth.uid())
  );

-- Vérification.
select (select count(*) from public.workshop_jours)   as jours,
       (select count(*) from public.workshop_prompts) as prompts,
       (select count(*) from public.resources)        as ressources;
