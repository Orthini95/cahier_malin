/* Cahier Malin — réglages de l'application (à modifier ici, nulle part ailleurs) */
window.CM_CONFIG = {
  version: '2.0.1',
  // Adresse du site (pages légales, partage). Laisser vide : elle est détectée toute seule sur le web,
  // et remplie automatiquement dans l'APK par le workflow GitHub (voir LISEZMOI.md).
  siteUrl: '',
  // Numéro WhatsApp d'assistance au format international sans « + » (ex. 22901XXXXXXXX). Vide = bouton masqué.
  supportWhatsApp: ''
};

/* Mode démonstration (utilisé par le site : iframe « Essayer l'app ») : données d'exemple, stockage séparé, aucune installation */
window.CM_DEMO = /[?&]demo\b/.test(location.search);
