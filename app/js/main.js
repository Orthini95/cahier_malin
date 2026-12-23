/* Cahier Malin — démarrage */
(function start() {
  const go = () => {
    if (window.CM_DEMO && !S.onboarded) { loadDemo(); S.onboarded = true; S.shop.name = 'Boutique Exemple'; save() }
    boot();
    if (!window.CM_DEMO) setTimeout(() => { backupReminder(); iosTip() }, 4000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
