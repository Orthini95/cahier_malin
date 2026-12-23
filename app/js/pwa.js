/* Cahier Malin — PWA : installation (Android/iPhone), mises à jour, stockage durable */
(function () {
  const isNative = () => window.CMNative && CMNative.isNative();
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const iOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null, reg = null;

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('cm:installable')) });
  window.addEventListener('appinstalled', () => { deferred = null; window.CM_INSTALLED = true });

  window.CMPwa = {
    isIOS: () => iOS,
    isStandalone: standalone,
    /* « Installer » a un sens : pas dans l'APK, pas déjà installé, et (Android: invite dispo | iPhone: guide) */
    canInstall: () => !isNative() && !standalone() && (!!deferred || iOS),
    async install() {
      if (deferred) { deferred.prompt(); try { await deferred.userChoice } catch (e) { } deferred = null; return 'prompt' }
      return 'guide';
    },
    async checkUpdate() {
      if (!reg) return toast('Les mises à jour automatiques ne sont pas actives ici.');
      try { await reg.update(); toast('Vous avez la dernière version disponible.') } catch (e) { toast('Impossible de vérifier (hors connexion ?).', 1) }
    }
  };

  /* Demande au navigateur de ne pas effacer les données (surtout utile sur iPhone/Safari) */
  try { if (!isNative() && navigator.storage && navigator.storage.persist) navigator.storage.persist() } catch (e) { }

  /* Service worker : hors-ligne + mises à jour (web uniquement ; l'APK embarque déjà tous les fichiers) */
  if (!window.CM_DEMO && !isNative() && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(r => { reg = r }).catch(() => { });
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data && e.data.type === 'UPDATED') toast('Nouvelle version prête.', 0, { l: 'Recharger', f: () => location.reload() });
      });
    });
  }
})();
