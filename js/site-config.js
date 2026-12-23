/* Cahier Malin — réglages du site (le SEUL fichier à modifier pour changer les textes de contact et les mentions légales).
   Astuce : l'espace « Admin » du site (pied de page, code 1234 par défaut) permet de tout régler et de télécharger
   un nouveau fichier site-config.js à remplacer ici. Attention : le code PIN de l'espace Admin n'est PAS une vraie sécurité
   (il est lisible dans ce fichier) ; il sert seulement à éviter les fausses manipulations. */
window.SITE_CONFIG = {
  siteNom: 'Cahier Malin',
  githubRepo: '',            // « utilisateur/depot » ; laissé vide, il est deviné à partir de l'adresse github.io
  apkNom: 'Cahier-Malin.apk',
  androidMin: 'Android 7 et plus',
  modele: 'gratuite',        // « gratuite », « payante », « avec abonnement »… (utilisé dans les conditions)
  annonce: '',               // message affiché en haut de la page d'accueil (vide = rien)
  whatsapp: '',              // chiffres seulement, format international sans « + » : 22901XXXXXXXX
  email: '',
  editeur: '',               // nom de la personne ou de la structure qui édite l'application
  statutEditeur: '',         // ex. « entrepreneur individuel », « association »…
  directeurPublication: '',
  ville: '',
  pays: 'Bénin',
  legalDate: '23 décembre 2026',
  adminPin: '1234',
  gallery: []                // aperçus ajoutés : { t:'Titre', d:'Description', img:'assets/shots/x.webp' ou donnée image }
};
