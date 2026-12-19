/* Les noms affichés partout dans l'espace membre. Un seul endroit à
   modifier quand l'offre ou l'outil changent de nom. */

export const MARQUE = "Académie AVI"

// L'offre, telle qu'elle figure sur la page de vente : le programme sur les
// créations IA (avatars, vidéos, images), gratuit ; seul l'abonnement au
// logiciel IA partenaire est payant. Affiché sous le logo et à la connexion.
// [À VALIDER : l'intitulé exact de l'offre]
export const OFFRE = 'Programme créations IA'

// La durée du parcours jour par jour. Elle sert dans les textes (« ton
// lancement en 7 jours »).
export const JOURS_PROGRAMME = 7

// Le parcours jour par jour : un jour 0 (l'appel de lancement), puis 7 jours.
// Le jour 0 s'ouvre à l'inscription, puis un jour de plus toutes les 24 h pour
// l'élève. C'est la base qui compte les jours (workshop_jour, plafond 7) : ce
// nombre ne sert qu'à l'affichage des compteurs (« Jour 3 / 7 »).
export const JOURS_WORKSHOP = 7

// Le logiciel IA partenaire, avec lequel l'élève construit son outil. On ne
// le nomme jamais côté élève (« l'outil IA », « le logiciel IA partenaire »).
// Il construit une application web : il ne génère ni image ni vidéo, et
// aucun texte de l'espace ne doit le laisser croire.
// Écrit pour se lire dans une phrase : « colle ce prompt dans l'outil IA ».
export const OUTIL = "l'outil IA"

// Le nom de l'outil que l'élève construit pendant le parcours : son studio
// de travail quotidien de créateur de contenus IA. [À VALIDER : le nom]
export const NOM_APP = 'Régie'

// Ce que l'élève construit pendant le parcours. Écrit pour se lire seul :
// « ton studio prend forme ».
export const APP = 'ton studio'

// Les lives de coaching : rien d'annoncé pour l'instant. Gardé vide
// (le bloc n'est pas affiché). [À FOURNIR s'il y en a : lien et horaires].
export const LIVES = {
  jours: '',
  horaire: '', // [À FOURNIR : l'heure des lives, ex. « 19 h »]
  lien: '', // [À FOURNIR]
}

// L'accompagnement proposé dans l'espace membre, après le parcours.
// [À VALIDER avec le client : à quel moment et comment]. Aujourd'hui la
// carte apparaît quand tous les jours du parcours sont ouverts, ou quand
// tous les modules de la formule sont vus.
// Le texte se règle dans le back-office (onglet Accompagnement, table
// prochaines_etapes) ; ces valeurs ne servent que si la base n'a rien.
// Aucun prix, aucun chiffre de revenus, aucune promesse de gain.
export const ACCOMPAGNEMENT = {
  eyebrow: "Accompagnement · Académie AVI",
  titre: "Passe à la suite avec l'Académie AVI",
  texte: "[À FOURNIR : ce que contient l'accompagnement, en deux ou trois phrases]",
  bouton: "Découvrir l'accompagnement",
  lien: '', // [À FOURNIR]
}
