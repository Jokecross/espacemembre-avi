# Base de données

L'espace membre partage la base Supabase de l'Académie AVI avec la page de
vente (`~/Loseless Nathan/Page de vente`) et le CRM (`~/Loseless Nathan/CRM`).
Le projet Supabase n'existe pas encore : il se crée avec l'accord de Martin.

Dans Supabase → SQL Editor, dans cet ordre (les deux sont rejouables) :

    1. ~/Loseless Nathan/CRM/supabase/INSTALLATION.sql    tout le schéma
    2. ~/Loseless Nathan/Espace Membre/scripts/contenu-avi.sql
                                                  les 5 modules provisoires, une leçon
                                                  chacun (sans vidéo), les formules,
                                                  les 7 jours (titres et résumés, sans
                                                  prompt), la carte accompagnement (éteinte)

Puis, hors dépôt, les prompts de l'outil Régie :
`~/Loseless Nathan/Outil workshop/regie.sql` (écrit par `python3 -I generer.py`).

Le contrat entre la base et ce front : `~/Loseless Nathan/CRM/docs/CONTRAT-BASE.md`
(s'il est repris du CRM précédent). Ce que l'espace attend de la base est listé
dans `A-COMPLETER.md`, section « À recouper avec le CRM ».
