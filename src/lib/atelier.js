/* Le parcours « Construis ton outil Régie en 7 jours » : jour 0 (l'appel de
   lancement) + 7 jours. Chaque jour, l'élève colle un prompt dans son app,
   dans le logiciel IA partenaire, et construit une page de son outil de
   travail de créateur de contenus IA : ses idées, ses prompts et son coach,
   ses tarifs, la fiche de son avatar, ses clients et ses commandes, son
   calendrier de publication et ses chiffres, puis son tableau de bord.

   Régie est un outil d'organisation : le logiciel partenaire construit une
   application web, il ne génère ni image ni vidéo. Aucun texte ici ne doit
   le laisser croire. Le logiciel n'est jamais nommé côté élève (OUTIL).

   AUCUN PROMPT ICI. Le dépôt est public : les prompts vivent dans la base,
   pour qu'un jour à venir ne parte pas dans le navigateur et qu'on puisse les
   corriger depuis le back-office (onglet Parcours). Un bloc « prompt » ne
   porte que l'identifiant, relié à sa colonne par `lib/useWorkshop.js`.

   Les étapes et les critères de réussite suivent les prompts de
   `Outil workshop/prompts/` (hors dépôt) : si un prompt change, ce fichier
   change avec lui. */
import { NOM_APP, OUTIL } from './marque'

export const COMMENT_CA_MARCHE = [
  "Un prompt par jour, dans l'ordre, sans en sauter.",
  `Le jour 0 crée ton app ${NOM_APP} dans ${OUTIL}, souvent pendant ton appel de lancement. Tous les prompts suivants se collent dans le chat de CETTE app, jamais dans une nouvelle.`,
  `Attends que ${OUTIL} ait fini avant d'envoyer autre chose.`,
  "Après chaque prompt, sers-toi tout de suite de ta nouvelle page avec une vraie idée ou un vrai prompt, puis dépose ta capture pour valider ta mission du jour.",
  `${NOM_APP} range ton travail, elle ne crée ni image ni vidéo : tu les fais dans tes outils de génération, puis tu les importes ici.`,
  "Le jour suivant s'ouvre chaque nuit, à minuit chez toi.",
  "Une seule correction par message.",
  "Ça coince ? Va dans « Si ça ne marche pas », ou demande à ton coach.",
]

/** Les étapes communes du début de chaque jour : coller le prompt du jour. */
const coller = (n) => [
  `Ouvre ton app ${NOM_APP} dans ${OUTIL}, celle que tu as créée au jour 0.`,
  `Copie le prompt du jour ${n} avec le bouton ci-dessous, colle-le dans le chat de ton app et envoie. Attends que ${OUTIL} ait fini.`,
]

export const JOURS = [
  {
    jour: 0,
    titre: 'Ton appel de lancement',
    construit:
      `Pendant ton appel de lancement, tu crées la base de ton outil ${NOM_APP} : le menu, le tableau de bord et les pages, encore vides. Si tu l'as déjà fait en appel, passe directement au jour 1.`,
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          'Garde ton téléphone à portée de main et réponds, même si le numéro t’est inconnu : un membre de l’équipe t’appelle.',
          `Ouvre ${OUTIL} et connecte-toi à ton compte.`,
          'Copie le prompt du jour 0 avec le bouton ci-dessous.',
          `Dans ${OUTIL}, colle-le dans l’encadré de création d’une nouvelle app, puis envoie. Attends la fin : ça prend quelques minutes.`,
          `Si ${OUTIL} te dit qu’il n’a pas pu régler l’accès lui-même : ouvre les paramètres de ton app, puis App Visibility, et choisis « Espace de travail ».`,
        ],
      },
      {
        type: 'savoir',
        items: [
          'Garde bien cette app : c’est dans son chat que tu colleras tous les prompts suivants.',
          'Les pages vides sont normales : chacune se construit le jour indiqué dessus.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J0', titre: 'Le prompt du jour 0' },
      {
        type: 'reussite',
        items: [
          'Sans connexion, ton app affiche une page de connexion en français.',
          'Le menu affiche les sept pages : Tableau de bord, Idées, Prompts, Tarifs, Avatar, Clients et Publications.',
          'Ton app est sombre, et son bouton principal est en dégradé vert menthe, avec un texte sombre.',
          'En bas du menu, tu vois « Workshop · Jour 0 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 1,
    titre: 'Tes idées de contenus',
    construit:
      "Ta page Idées : chaque idée de contenu que tu notes s'y range avec son format, sa plateforme et tes remarques, et l'IA te donne son avis sur chacune. Tu ajoutes aussi le mode clair à ton outil.",
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(1),
          'Ouvre Idées et clique sur « + Ajouter une idée ». Remplis le titre, le format et la plateforme, puis importe une image de référence si tu en as une.',
          'Sur la carte de l’idée, clique sur « Analyser avec l’IA ».',
          'Ajoute au moins cinq idées : demain, tu écriras leurs prompts.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Le champ Notes compte : ce qu’on voit, ce qu’on entend, la première seconde, à qui ça parle. Plus tu en mets, meilleur sera l’avis de l’IA.',
          'L’image de référence, c’est une capture ou un visuel que tu as déjà : ton outil n’en crée pas.',
          'Le bouton en haut à droite bascule entre le mode sombre et le mode clair. Ton choix est gardé.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J1', titre: 'Le prompt du jour 1' },
      {
        type: 'reussite',
        items: [
          'Tu recharges la page : tes idées et leurs images sont toujours là.',
          'L’image s’affiche sur la carte, pas l’initiale de l’idée.',
          'L’analyse de l’IA s’affiche, et elle est encore là après rechargement.',
          'En bas du menu : « Workshop · Jour 1 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 2,
    titre: 'Tes prompts et ton coach',
    construit:
      "Ta page Prompts : ta bibliothèque de prompts, avec l'outil utilisé, le type image ou vidéo, et chaque résultat noté sur six critères pour savoir lesquels garder. Puis ton coach IA, qui connaît ton travail et que tu retrouves sur WhatsApp. Aujourd'hui, il y a 2 prompts.",
    blocs: [
      { type: 'partie', titre: 'Partie 1 · Ta bibliothèque de prompts' },
      {
        type: 'etapes',
        debut: 1,
        items: [
          `Copie le prompt « Jour 2 · Tes prompts », colle-le dans le chat de ton app et envoie. Attends que ${OUTIL} ait fini.`,
          'Ouvre Prompts et clique sur « + Ajouter un prompt ». Colle un prompt que tu as vraiment utilisé, indique l’outil et le type, puis importe son résultat.',
          'Regarde ton résultat et bouge les six curseurs : ta note sur 100 se calcule.',
          'Clique sur « Améliorer ce prompt avec l’IA », puis sur « Enregistrer comme nouvelle version » si sa proposition te plaît.',
          'En bas de la page, coche deux à quatre prompts et clique sur « Comparer avec l’IA » : elle te dit lequel réutiliser en premier.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'C’est toi qui notes, en regardant ton image ou ta vidéo : l’IA ne voit pas ton résultat, elle travaille à partir du texte de ton prompt et de tes notes.',
          'Un prompt noté 70 ou plus passe tout seul au statut « Favori ».',
          'Un prompt jamais noté affiche « — » : c’est normal, il n’a pas encore de note.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J2', titre: 'Jour 2 · Tes prompts' },
      { type: 'partie', titre: 'Partie 2 · Ton coach IA' },
      {
        type: 'etapes',
        debut: 6,
        items: [
          `Copie le prompt « Jour 2 · Ton coach », colle-le dans le chat de la même app et envoie. Attends que ${OUTIL} ait fini.`,
          'Ouvre le coach et écris-lui : « Je fais quoi ? ». Il lit tes idées et te répond.',
          'Demande-lui ensuite un prompt, une accroche ou un script court pour une de tes idées.',
          'Pour l’avoir aussi sur WhatsApp : clique sur le bouton de connexion WhatsApp, puis écris-lui le premier message. C’est toujours toi qui écris en premier.',
        ],
      },
      {
        type: 'aide',
        titre: 'Si le bouton WhatsApp ne marche pas',
        debut: 1,
        items: [
          `Dans ${OUTIL}, ouvre Agents, puis le Coach, puis Modifier.`,
          'Va dans WhatsApp, clique sur Send to Chat, puis sur Enregistrer.',
          'Sur ton téléphone, écris le premier message à ton coach.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Ton coach écrit du texte : des prompts, des accroches, des scripts. Il ne crée ni image ni vidéo.',
          'Tu pourras lui dicter tes chiffres du jour (« ma vidéo d’été, 1 240 vues, 86 j’aime ») : il les enregistre sur la bonne publication.',
          'Il ne supprime jamais rien sans que tu aies dit oui.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J2_COACH', titre: 'Jour 2 · Ton coach' },
      {
        type: 'reussite',
        items: [
          'Ton prompt et son résultat importé sont encore là après rechargement, avec leur note.',
          'L’IA te propose un prompt réécrit, et « Enregistrer comme nouvelle version » ne touche pas à l’original.',
          'Le comparateur te répond en texte, sans tableau.',
          'Ton coach te répond en citant tes idées.',
          'En bas du menu : « Workshop · Jour 2 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 3,
    titre: 'Tes tarifs',
    construit:
      'Ta page Tarifs : le calculateur qui te dit ce qu’une prestation te laisse vraiment, une fois ton temps et tes outils comptés, et le tarif minimum sous lequel ne pas descendre.',
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(3),
          'Ouvre Tarifs et crée ta première prestation, par exemple une vidéo courte avec ton avatar.',
          'Saisis ton temps de création, ton temps de retouches, ton taux horaire visé et le coût de tes outils : ton tarif minimum s’affiche.',
          'Saisis le prix que tu comptes proposer : les six chiffres se calculent.',
          'Clique sur « Demander l’avis de l’IA ».',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Le tarif minimum, c’est le prix en dessous duquel ton heure vaut moins que ce que tu vises.',
          'Compte tout ton temps : les essais ratés, les exports et les échanges avec le client en font partie.',
          'Le taux de charges dépend de ton statut : laisse 0 si tu ne le connais pas encore, tu le corrigeras plus tard.',
          'L’IA raisonne sur tes chiffres. Elle ne connaît pas les prix du marché et ne te promet aucun revenu.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J3', titre: 'Le prompt du jour 3' },
      {
        type: 'reussite',
        items: [
          'Tes six chiffres sont encore là après rechargement.',
          'Les trois scénarios (prix −20 %, ton prix, prix +20 %) affichent trois restes différents.',
          'Le tableau « Mes tarifs » liste tes prestations calculées.',
          'En bas du menu : « Workshop · Jour 3 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 4,
    titre: 'La fiche de ton avatar',
    construit:
      'Ta page Avatar : l’IA rédige la fiche de ton avatar à partir de ce que tu sais de lui. Identité, apparence, style, ton, décors, règles de cohérence, et le prompt de base à coller au début de tous tes prompts.',
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(4),
          'Ouvre Avatar, clique sur « + Nouvel avatar » et décris-le : son nom, son âge apparent, à qui il parle, ce que tu vois quand tu l’imagines.',
          'Clique sur « Générer la fiche de mon avatar ».',
          'Relis chaque bloc. Un bloc ne te plaît pas ? Clique sur « Régénérer ce bloc ».',
          'Complète ce qui est entre crochets, puis clique sur « Ajouter à mes prompts » sous le prompt de base.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'La fiche est un texte de référence : ton outil ne dessine pas l’avatar. Tu colles son prompt de base dans ton outil de génération.',
          'Ce qui est entre crochets, comme [couleur des yeux] ou [âge], c’est une info que l’IA n’a pas. Complète-la toi-même plutôt que de la laisser inventer.',
          'Un avatar inventé ne reprend jamais le visage, le nom ou la voix d’une personne réelle.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J4', titre: 'Le prompt du jour 4' },
      {
        type: 'reussite',
        items: [
          'Tous les blocs sont là, et encore là après rechargement.',
          '« Régénérer ce bloc » ne refait que ce bloc.',
          'Tes trois décors sont trois lieux différents.',
          'Le prompt de base apparaît dans ta page Prompts.',
          'En bas du menu : « Workshop · Jour 4 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 5,
    titre: 'Tes clients et tes commandes',
    construit:
      'Ta page Clients : chaque commande d’une marque ou d’un client y est suivie, du premier contact au paiement, et l’IA te prépare le texte de ta proposition, prêt à envoyer.',
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(5),
          'Ouvre Clients et clique sur « + Nouvelle commande ». Indique le client, la prestation et colle son brief. Pas encore de client ? Crée une commande d’entraînement.',
          'Clique sur « Préparer ma proposition ».',
          'Un avertissement orange sur ton prix ? Lis-le : il te rappelle ton tarif minimum du jour 3.',
          'Complète ce qui est entre crochets, puis coche les étapes de « Avant d’envoyer » au fur et à mesure.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Aucune promesse de vues ni de ventes dans ta proposition : c’est voulu. Elle décrit ce que tu livres, pas ce que ça rapportera.',
          'Ce texte est une base de proposition, pas un devis ni une facture : ajoute les mentions obligatoires de ton statut.',
          'Ton outil n’envoie rien à ta place : tu copies le texte et tu l’envoies toi-même.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J5', titre: 'Le prompt du jour 5' },
      {
        type: 'reussite',
        items: [
          'Ta proposition est encore là après rechargement.',
          'Ce qui manque est entre crochets, rien n’est inventé.',
          'Les cases de « Avant d’envoyer » restent cochées après rechargement.',
          'Tu changes le statut d’une commande dans le tableau : il est gardé.',
          'En bas du menu : « Workshop · Jour 5 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 6,
    titre: 'Ton calendrier et tes chiffres',
    construit:
      'Ta page Publications, celle que tu ouvriras tous les jours : tu planifies tes publications, tu relèves tes vues et tes abonnés en dix secondes, et l’outil te dit ce qui marche chez toi.',
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(6),
          'Ouvre Publications et clique sur « Planifier une publication » : choisis une idée, sa plateforme et sa date.',
          'Une fois ton contenu en ligne, clique sur « Marquer comme publiée » et colle son lien.',
          'Recopie les chiffres affichés par la plateforme (vues, j’aime, commentaires, partages), puis clique sur « Enregistrer mon relevé ».',
          'Note aussi ton nombre d’abonnés, puis reviens chaque jour faire ton relevé.',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Tout se saisit à la main : ton outil ne se connecte à aucun réseau social et ne publie rien à ta place.',
          'Tu notes les totaux affichés par la plateforme : c’est ton outil qui calcule ce que tu as gagné depuis la veille.',
          'Le verdict regarde tes vues et ton engagement ensemble, et te compare à tes propres publications, jamais à celles des autres.',
          'Avant trois relevés, c’est trop tôt pour juger.',
          'Tu peux aussi dicter tes chiffres à ton coach.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J6', titre: 'Le prompt du jour 6' },
      {
        type: 'reussite',
        items: [
          'Ton relevé apparaît dans la carte, le graphique et l’historique, à la bonne date.',
          'Il est encore là après rechargement.',
          'Les vues gagnées sont bien la différence avec ton relevé de la veille.',
          'En bas du menu : « Workshop · Jour 6 / 7 ».',
        ],
      },
    ],
  },
  {
    jour: 7,
    titre: 'Ton tableau de bord',
    construit:
      'On relie tout : ton tableau de bord avec tes chiffres de la semaine et ton bilan IA, et une page Récapitulatif que tu peux exporter.',
    blocs: [
      {
        type: 'etapes',
        debut: 1,
        items: [
          ...coller(7),
          'Ouvre le tableau de bord et clique sur « Faire mon bilan de la semaine ».',
          'Regarde « À faire aujourd’hui » : chaque ligne te mène à la bonne page.',
          'Ouvre Récapitulatif et clique sur « Exporter en CSV ».',
        ],
      },
      {
        type: 'savoir',
        items: [
          'Ta meilleure publication, ce n’est pas forcément celle qui a le plus de vues : c’est celle qui est au-dessus de ta moyenne en vues et en engagement.',
          'Utilise ton outil tous les jours : note tes idées, range tes prompts, relève tes chiffres, et refais ce qui marche chez toi.',
        ],
      },
      { type: 'prompt', id: 'PROMPT_J7', titre: 'Le prompt du jour 7' },
      {
        type: 'reussite',
        items: [
          '« À faire aujourd’hui » dit la même chose que les verdicts de Publications.',
          'Ton bilan s’enregistre et reste consultable.',
          'Tes exports CSV s’ouvrent avec les accents.',
          'En bas du menu : « Workshop · Jour 7 / 7 · terminé ».',
        ],
      },
      {
        type: 'fin',
        texte:
          'Ton outil est complet. La suite : t’en servir chaque jour, pour créer avec méthode et garder la trace de ce qui marche chez toi.',
      },
    ],
  },
]

export const SECOURS = {
  intro:
    `Un souci dans ton outil ? Choisis ce qui correspond à ton problème, copie la consigne et colle-la dans le chat de ton app ${NOM_APP}. Un seul souci à la fois.`,
  prompts: [
    { id: 'SOS_BUG', titre: 'Un bug sur une page', avant: 'Remplace ce qui est entre crochets par ta situation avant d’envoyer.' },
    { id: 'SOS_DESIGN', titre: 'Les couleurs de ton outil ont changé', avant: null },
    { id: 'SOS_MENU', titre: 'Une page a disparu du menu', avant: null },
    { id: 'SOS_ACCUEIL', titre: 'L’avancement du workshop est faux', avant: 'Remplace le numéro entre crochets par le dernier jour que tu as fait.' },
    { id: 'SOS_COACH', titre: 'Le coach ne répond pas', avant: null },
    { id: 'SOS_EXPERT', titre: 'Le coach répond à côté', avant: null },
  ],
}
