/* Cahier Malin — À propos, installation, mises à jour, rappel de sauvegarde, facture en image, confettis */
Object.assign(IC, {
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  share: '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M11 18.5h2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-4M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14 4M20 19v-4h-4"/>'
});

const APP_VERSION = (window.CM_CONFIG || {}).version || '2';

/* Adresse du site : réglage, sinon dossier parent de /app/ (GitHub Pages) */
function siteBase() {
  const c = (window.CM_CONFIG || {}).siteUrl;
  if (c) return c.replace(/\/?$/, '/');
  if (CMNative.isNative()) return '';
  try { return new URL('../', location.href).href } catch (e) { return '' }
}

/* Carte « À propos » en bas des paramètres */
function aboutCard() {
  const inst = CMPwa.canInstall() ? `<button class="btn sm ghost" data-act="installApp">${ic('phone')}Installer</button>` : '';
  const sup = (CM_CONFIG.supportWhatsApp) ? `<button class="btn sm ghost" data-act="support">${ic('send')}Aide</button>` : '';
  const legal = siteBase() ? `<button class="btn sm ghost" data-act="legal" data-p="confidentialite">${ic('shield')}Confidentialité</button><button class="btn sm ghost" data-act="legal" data-p="conditions">${ic('file')}Conditions</button>` : '';
  const last = UI.lastBackup ? 'Dernière sauvegarde : ' + fdt(UI.lastBackup) : 'Pas encore de sauvegarde — pensez à en faire une.';
  return `<div class="card"><div class="hd"><h3>À propos</h3></div>
  <div class="srow" style="border:0;padding:0 0 12px"><div><b>Cahier Malin</b><span>Version ${esc(APP_VERSION)} · vos données restent sur cet appareil</span></div></div>
  <div class="mut sm" style="margin:0 0 12px">${last}</div>
  <div class="acts" style="margin:0">${legal}${inst}${sup}<button class="btn sm ghost" data-act="shareApp">${ic('share')}Partager l’app</button><button class="btn sm ghost" data-act="chkUpd">${ic('refresh')}Mises à jour</button></div></div>`;
}

/* Guide d'installation sur l'écran d'accueil (iPhone surtout) */
function installSheet() {
  const ios = CMPwa.isIOS();
  const steps = ios
    ? ['Ouvrez cette page dans <b>Safari</b> (pas dans Chrome ni dans une autre application).', 'Touchez le bouton <b>Partager</b> (carré avec une flèche vers le haut).', 'Faites défiler et touchez <b>« Sur l’écran d’accueil »</b>, puis <b>Ajouter</b>.', 'Ouvrez Cahier Malin <b>depuis la nouvelle icône</b>.']
    : ['Ouvrez le menu du navigateur (trois points en haut à droite).', 'Touchez <b>« Installer l’application »</b> ou <b>« Ajouter à l’écran d’accueil »</b>.', 'Confirmez. L’icône apparaît sur votre écran d’accueil.'];
  sheet('Installer Cahier Malin', `<ol style="margin:0 0 14px;padding-left:20px;line-height:1.7;font-size:14px">${steps.map(s => '<li>' + s + '</li>').join('')}</ol>
  <div class="card" style="margin:0;background:var(--chip);box-shadow:none"><b style="font-size:13.5px">Important${ios ? ' sur iPhone' : ''}</b><p class="mut sm" style="margin:6px 0 0">${ios ? 'Installez l’application <b>avant</b> d’entrer vos premières données : l’icône d’accueil garde ses données à part de Safari. ' : ''}Vos données restent sur cet appareil. Faites une <b>sauvegarde</b> régulière (Paramètres → Données).</p></div>`);
}

/* Confettis (respecte « réduire les animations ») */
function celebrate() {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.confetti) return;
    const css = getComputedStyle(document.documentElement);
    const cols = [css.getPropertyValue('--lime').trim() || '#C8F03C', css.getPropertyValue('--or').trim() || '#F28C38', '#ffffff'];
    confetti({ particleCount: 110, spread: 75, origin: { y: .72 }, colors: cols, disableForReducedMotion: true });
    CMNative.haptic('ok');
  } catch (e) { }
}

/* Première vente de la boutique : petit moment de fête */
(function () {
  const _ss = saveSale;
  saveSale = function () { const n = S.sales.length; _ss(); if (n === 0 && S.sales.length === 1) setTimeout(celebrate, 350) };
})();

/* Barres système synchronisées avec le thème */
(function () {
  const _ac = applyColors;
  applyColors = function () { _ac(); window.dispatchEvent(new CustomEvent('cm:theme', { detail: { dark: document.documentElement.dataset.theme === 'dark' } })) };
})();

/* Facture → image (WhatsApp, galerie) */
async function invoiceImage(id) {
  const node = document.querySelector('#sheetRoot .inv');
  const s = S.sales.find(x => x.id === id);
  if (!node || !s) return;
  if (!window.htmlToImage) return toast('Création d’image indisponible.', 1);
  toast('Création de l’image…');
  try {
    const url = await htmlToImage.toPng(node, { pixelRatio: 2.5, backgroundColor: '#ffffff', style: { margin: '0', boxShadow: 'none' } });
    const ref = (s.inv && s.inv.ref) || s.ref || 'facture';
    await CMNative.shareImage('Facture-' + String(ref).replace(/[^\w-]+/g, '') + '.png', url, 'Facture ' + ref + ' — ' + (S.shop.name || 'Cahier Malin'));
  } catch (e) { toast('Impossible de créer l’image.', 1) }
}

/* Rappel de sauvegarde (toutes les 2 semaines quand il y a des ventes) */
function backupReminder() {
  try {
    const hasData = ROOT.order.some(id => (ROOT.shops[id].sales || []).length > 2);
    if (!hasData) return;
    const last = UI.lastBackup || UI.firstSeen || 0;
    if (!UI.firstSeen) { UI.firstSeen = Date.now(); save(); return }
    if (Date.now() - last > 14 * 864e5 && Date.now() - (UI.remindedAt || 0) > 2 * 864e5) {
      UI.remindedAt = Date.now(); save();
      toast('Pensez à sauvegarder vos données.', 0, { l: 'Sauvegarder', f: () => ACT.expJson() });
    }
  } catch (e) { }
}

/* Conseil d'installation sur iPhone (une seule fois, doux) */
function iosTip() {
  try {
    if (!CMPwa.isIOS() || CMPwa.isStandalone() || CMNative.isNative()) return;
    if (localStorage.getItem('cm_ios_tip')) return;
    setTimeout(() => {
      if (document.querySelector('#sheetRoot.on') || document.querySelector('#lock.on')) return;
      localStorage.setItem('cm_ios_tip', '1');
      toast('Ajoutez l’app à votre écran d’accueil.', 0, { l: 'Comment ?', f: installSheet });
    }, 25000);
  } catch (e) { }
}

Object.assign(ACT, {
  installApp: async () => { const r = await CMPwa.install(); if (r === 'guide') installSheet() },
  chkUpd: () => CMPwa.checkUpdate(),
  legal: d => { const b = siteBase(); if (!b) return toast('Adresse du site non configurée.', 1); CMNative.open(b + 'legal/' + d.p + '.html') },
  shareApp: () => CMNative.shareText('Cahier Malin', 'Cahier Malin : la caisse et le cahier de gestion des commerçants.', siteBase() || location.href),
  support: () => openExt(waLink(CM_CONFIG.supportWhatsApp, 'Bonjour, j’ai une question sur Cahier Malin (version ' + APP_VERSION + ').')),
  invImg: d => invoiceImage(d.id)
});

/* Démo intégrée au site : le site peut demander un changement de couleur (même origine uniquement) */
if (window.CM_DEMO) addEventListener('message', ev => {
  if (ev.origin !== location.origin) return;
  const d = ev.data;
  if (d && d.cm === 'accent' && ACCENTS[d.v]) { UI.accent = d.v; applyTheme(); render() }
});
