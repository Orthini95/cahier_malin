/* Cahier Malin — passerelle Android (Capacitor).
   Dans l'APK : fichiers, partage, bouton Retour, liens externes. Sur le web : tout est ignoré proprement. */
(function () {
  const cap = window.Capacitor;
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const P = n => { try { return (native && cap.Plugins && cap.Plugins[n]) || null } catch (e) { return null } };
  const cancelled = e => /cancel|dismiss|abort|annul/i.test(String((e && (e.message || e)) || ''));
  const safe = n => String(n).replace(/[^\w.\-]+/g, '_');

  const CMNative = {
    isNative: () => native,

    /* Ouvre une adresse web (WhatsApp, site…) */
    open(url) {
      const B = P('Browser');
      if (B) B.open({ url }).catch(() => { });
      else window.open(url, '_blank', 'noopener');
    },

    /* Enregistre/partage un fichier texte (sauvegarde JSON, CSV) */
    async save(name, text, mime) {
      try {
        const FS = P('Filesystem'), Sh = P('Share');
        if (!FS || !Sh) throw new Error('plugins');
        const r = await FS.writeFile({ path: safe(name), data: text, directory: 'CACHE', encoding: 'utf8' });
        await Sh.share({ title: name, files: [r.uri], dialogTitle: 'Enregistrer ou envoyer le fichier' });
      } catch (e) { if (!cancelled(e)) toast('Impossible de créer le fichier.', 1) }
    },

    /* Partage une image (data:image/png;base64,…) — facture, bilan */
    async shareImage(name, dataUrl, title) {
      try {
        if (native) {
          const FS = P('Filesystem'), Sh = P('Share');
          if (!FS || !Sh) throw new Error('plugins');
          const r = await FS.writeFile({ path: safe(name), data: dataUrl.split(',')[1], directory: 'CACHE' });
          await Sh.share({ title: title || name, files: [r.uri], dialogTitle: 'Envoyer la facture' });
          return;
        }
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title || name });
          return;
        }
        const a = document.createElement('a');
        a.href = dataUrl; a.download = name; document.body.append(a); a.click(); a.remove();
        toast('Image « ' + name + ' » prête.');
      } catch (e) { if (!cancelled(e)) toast('Impossible de partager l’image.', 1) }
    },

    /* Partage un texte + lien (inviter un ami) */
    async shareText(title, text, url) {
      try {
        const Sh = P('Share');
        if (Sh) { await Sh.share({ title, text, url, dialogTitle: 'Partager Cahier Malin' }); return }
        if (navigator.share) { await navigator.share({ title, text, url }); return }
        await navigator.clipboard.writeText((text ? text + ' ' : '') + (url || ''));
        toast('Lien copié.');
      } catch (e) { if (!cancelled(e)) toast('Partage impossible ici.', 1) }
    },

    haptic(kind) {
      const H = P('Haptics'); if (!H) return;
      try { kind === 'ok' ? H.notification({ type: 'SUCCESS' }) : H.impact({ style: 'LIGHT' }) } catch (e) { }
    }
  };
  window.CMNative = CMNative;
  if (!native) return;

  document.documentElement.classList.add('is-native');

  /* Bouton Retour d'Android : ferme d'abord ce qui est ouvert, sinon remonte, sinon quitte */
  const A = P('App');
  if (A) A.addListener('backButton', () => {
    const q = s => document.querySelector(s);
    if (q('#lock.on')) return A.minimizeApp();
    if (q('#ob.on')) return;
    if (q('#sheetRoot.on')) return closeSheet();
    if (q('#fab.open')) return q('#fab').classList.remove('open');
    const h = location.hash;
    if (h && h !== '#/home' && h !== '#/' && h !== '#') { location.hash = '#/home'; return }
    A.exitApp();
  });

  /* Barres système : icônes claires/sombres selon le thème */
  const SB = P('SystemBars');
  window.addEventListener('cm:theme', e => {
    try { SB && SB.setStyle({ style: e.detail && e.detail.dark ? 'DARK' : 'LIGHT' }) } catch (err) { }
  });
})();
