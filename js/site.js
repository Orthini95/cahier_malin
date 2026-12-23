/* Cahier Malin — site vitrine : comportement de la page d'accueil */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const ua = navigator.userAgent || '';
  const iOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Réglages (fichier + éventuels réglages locaux de l'administrateur) ---------- */
  const DEF = window.SITE_CONFIG || {};
  let LOCAL = {}; try { LOCAL = JSON.parse(localStorage.getItem('cm-site') || '{}') } catch (e) { }
  const CFG = Object.assign({}, DEF, LOCAL);
  window.CM_SITE = CFG;
  $$('[data-cfg]').forEach(el => { el.textContent = CFG[el.dataset.cfg] || '' });
  if (CFG.annonce) { $('#annTx').textContent = CFG.annonce; $('#ann').hidden = false }
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200) };

  /* ---------- Thème clair / sombre ---------- */
  $('#theme').addEventListener('click', () => {
    const d = document.documentElement, n = d.dataset.theme === 'dark' ? 'light' : 'dark';
    d.dataset.theme = n; try { localStorage.setItem('cm-site-theme', n) } catch (e) { }
  });

  /* ---------- Menu mobile ---------- */
  const menu = $('#menu');
  const setMenu = o => { menu.classList.toggle('on', o); menu.setAttribute('aria-hidden', !o); document.body.style.overflow = o ? 'hidden' : '' };
  $('#menuBtn').addEventListener('click', () => setMenu(!menu.classList.contains('on')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false) });

  /* ---------- Barre de progression + lien actif ---------- */
  const bar = $('#bar'), secs = $$('main section[id]'), links = $$('#links a');
  const onScroll = () => {
    const h = document.documentElement, p = h.scrollTop / ((h.scrollHeight - innerHeight) || 1);
    bar.style.width = (p * 100).toFixed(1) + '%';
    let cur = ''; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Plateforme : boutons adaptés ---------- */
  const heroDl = $('#heroDl'), heroWeb = $('#heroWeb');
  const R = (() => {
    const c = CFG.githubRepo;
    if (c && c.includes('/')) { const [u, r] = c.split('/'); return { u, r } }
    const m = location.hostname.match(/^([^.]+)\.github\.io$/i); if (!m) return null;
    const seg = location.pathname.split('/').filter(Boolean)[0];
    return { u: m[1], r: (seg && !/\.html?$/i.test(seg)) ? seg : m[1] + '.github.io' };
  })();
  const apkUrl = R ? `https://github.com/${R.u}/${R.r}/releases/latest/download/${CFG.apkNom || 'Cahier-Malin.apk'}` : '';
  const relUrl = R ? `https://github.com/${R.u}/${R.r}/releases` : '';
  if (iOS) {
    heroDl.href = 'app/'; $('[data-dltxt]', heroDl).textContent = 'Ouvrir l’application';
    heroWeb.href = '#installer'; heroWeb.lastChild.textContent = 'Comment l’installer';
    $('.top .dl span').textContent = 'Ouvrir';
    $$('#itabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.p === 'ios'));
    $$('.pn').forEach(p => p.classList.toggle('on', p.id === 'p-ios'));
  } else if (android) {
    heroWeb.lastChild.textContent = 'Utiliser sans installer';
  } else {
    heroWeb.href = '#demo'; heroWeb.lastChild.textContent = 'Essayer la démo';
  }
  const apkBtn = $('#apkBtn');
  if (apkUrl) {
    apkBtn.href = apkUrl; apkBtn.setAttribute('download', '');
    if (!iOS) { heroDl.href = apkUrl; heroDl.setAttribute('download', '') }
    $('#relLink').href = relUrl;
    fetch(`https://api.github.com/repos/${R.u}/${R.r}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => {
        const a = (j.assets || []).find(x => x.name === (CFG.apkNom || 'Cahier-Malin.apk'));
        const ver = String(j.tag_name || '').replace(/^v/, '');
        if (ver) $('#mVer').textContent = ver;
        if (a) {
          const mo = (a.size / 1048576).toFixed(1).replace('.', ',') + ' Mo';
          $('#mSize').textContent = mo;
          const d = new Date(j.published_at || a.updated_at);
          $('#dlInfo').textContent = `Version ${ver} · ${mo} · mise en ligne le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
        }
      })
      .catch(() => {
        $('#dlInfo').textContent = 'Première version bientôt disponible';
        [apkBtn, heroDl].forEach(b => { if (!iOS || b === apkBtn) { b.href = relUrl; b.removeAttribute('download') } });
      });
  } else {
    $$('#apkBtn, #heroDl').forEach(b => {
      if (b === heroDl && iOS) return;
      b.addEventListener('click', e => { if (b.getAttribute('href').startsWith('#') && b.id === 'apkBtn') { e.preventDefault(); toast('Le lien de téléchargement sera actif une fois le site publié sur GitHub.') } });
    });
    $('#dlInfo').textContent = 'Le téléchargement sera actif une fois le site publié sur GitHub Pages';
    $('#relLink').hidden = true;
  }

  /* ---------- Onglets « Installer » ---------- */
  $$('#itabs button').forEach(b => b.addEventListener('click', () => {
    $$('#itabs button').forEach(x => x.setAttribute('aria-selected', x === b));
    $$('.pn').forEach(p => p.classList.toggle('on', p.id === 'p-' + b.dataset.p));
  }));
  addEventListener('hashchange', () => { if (location.hash === '#installer' && iOS) { } });

  /* ---------- Contact ---------- */
  const wa = String(CFG.whatsapp || '').replace(/\D/g, '');
  if (wa) { const b = $('#waBtn'); b.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Bonjour, j’ai une question sur Cahier Malin.'); b.hidden = false }
  if (CFG.email) { const b = $('#mailBtn'); b.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent('Cahier Malin'); b.hidden = false }
  if (wa || CFG.email) $('#noContact').hidden = true;

  /* ---------- Simulateur ---------- */
  const f = n => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ') + ' F';
  const sim = () => {
    const v = id => Math.max(0, +($(id).value) || 0);
    const buy = v('#s1'), sell = v('#s2'), q = v('#s3'), dep = v('#s4');
    const ventes = sell * q, brut = (sell - buy) * q, net = brut - dep;
    $('#rV').textContent = f(ventes); $('#rB').textContent = f(brut);
    $('#rM').textContent = (ventes ? Math.round(brut / ventes * 100) : 0) + ' %';
    const n = $('#rNet'); n.textContent = (net < 0 ? '− ' : '') + f(Math.abs(net)); n.classList.toggle('neg', net < 0);
  };
  $$('.sbox input').forEach(i => i.addEventListener('input', sim)); sim();

  /* ---------- Héros : écrans qui s'enchaînent + inclinaison 3D ---------- */
  const hs = $$('#heroScr img'); let hi = 0;
  if (hs.length > 1 && !reduce) setInterval(() => { hs[hi].classList.remove('on'); hi = (hi + 1) % hs.length; hs[hi].classList.add('on') }, 3600);
  $$('.phone[data-base]').forEach(ph => {
    const [ry, rx, rz] = ph.dataset.base.split(',').map(Number);
    const host = ph.closest('.stage, .stage2') || ph;
    const set = (px, py) => { ph.style.transform = `rotateY(${ry + px * 12}deg) rotateX(${rx - py * 10}deg) rotateZ(${rz}deg)` };
    if (touch || reduce) return;
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); set((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5) });
    host.addEventListener('pointerleave', () => { ph.style.transform = '' });
  });

  /* ---------- Aperçus 3D (coverflow) ---------- */
  const SHOTS = [
    { i: 'accueil', t: 'Ton activité du jour, d’un coup d’œil', d: 'Le message d’accueil est grand et lisible. Dessous : les ventes du jour, les dépenses, une alerte quand un produit va manquer et trois gros boutons pour vendre, noter une dépense ou faire une facture.', c: ['Ventes du jour', 'Alertes de stock', 'Accès rapide'] },
    { i: 'vente', t: 'Une vente en quelques touches', d: 'Cherche un article, touche-le pour l’ajouter au panier, règle les quantités. Paiement complet, partiel ou à crédit : le reste à payer est suivi pour toi.', c: ['Panier', 'Crédit', 'Paiement partiel'] },
    { i: 'bilan', t: 'Ton bilan, expliqué simplement', d: 'Bénéfice net, argent encaissé, marge, panier moyen : chaque chiffre est accompagné d’une phrase qui dit ce qu’il signifie. Tu fixes aussi un objectif et tu suis ta progression.', c: ['Bénéfice net', 'Marge', 'Objectifs'] },
    { i: 'graphiques', t: 'Des graphiques que tout le monde comprend', d: 'Sous chaque graphique, une explication en mots simples. Touche une barre ou un point de la courbe pour voir le chiffre exact. Les animations sont douces et respectent le mode « réduire les animations ».', c: ['Barres', 'Courbe de bénéfice', 'Explications'] },
    { i: 'client', t: 'La fiche de chaque client', d: 'Nom, numéro, tout ce qu’il a acheté, ce qu’il a déjà payé et ce qu’il doit. Appelle-le ou envoie un rappel WhatsApp en un geste.', c: ['Historique d’achats', 'Reste dû', 'WhatsApp'] },
    { i: 'produit', t: 'Chaque produit a son histoire', d: 'Niveau de stock, quantités vendues, argent généré et courbe d’évolution sur 30 jours. Tu sais ce qui part vite, ce qui dort, ce qu’il faut racheter.', c: ['Stock', 'Évolution', 'Meilleures ventes'] },
    { i: 'facture', t: 'Des factures professionnelles', d: 'Référence automatique, ton logo, ta signature et ton cachet. Envoie la facture par WhatsApp, partage-la en image ou imprime-la depuis un ordinateur.', c: ['Logo, signature, cachet', 'Image à partager', 'Impression'] },
    { i: 'accueil-orange', t: 'Ton style, ta couleur', d: 'Sept couleurs dont l’orange, et trois modes : clair, sombre ou automatique. L’application te ressemble, de jour comme de nuit.', c: ['7 couleurs', 'Mode sombre', 'Orange'] }
  ];
  (CFG.gallery || []).forEach(g => SHOTS.push({ src: g.img, t: g.t || 'Nouvel aperçu', d: g.d || '', c: [] }));
  const track = $('#cfTrack'), info = $('#cfInfo'), dots = $('#cfDots');
  track.innerHTML = SHOTS.map((s, n) => `<div class="cf-item" data-n="${n}" role="group" aria-label="${n + 1} sur ${SHOTS.length}"><div class="phone"><span class="cam"></span><div class="scr"><img src="${esc(s.src || 'assets/shots/' + s.i + '.webp')}" width="780" height="1688" alt="${esc(s.t)}" ${n > 1 ? 'loading="lazy"' : ''} decoding="async"></div></div></div>`).join('');
  dots.innerHTML = SHOTS.map((s, n) => `<button type="button" aria-label="Aperçu ${n + 1}" data-n="${n}"></button>`).join('');
  const items = $$('.cf-item', track);
  let cur = -1, raf = 0, interacted = false;
  const show = n => {
    if (n === cur) return; cur = n; const s = SHOTS[n];
    info.classList.add('sw');
    setTimeout(() => {
      info.innerHTML = `<h3>${esc(s.t)}</h3><p>${esc(s.d)}</p><div class="chips">${(s.c || []).map(c => `<span>${esc(c)}</span>`).join('')}</div>`;
      info.classList.remove('sw');
    }, cur === 0 && !info.innerHTML ? 0 : 160);
    $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === n));
  };
  const layout = () => {
    raf = 0;
    const mid = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = 1e9;
    items.forEach((it, n) => {
      const c = it.offsetLeft + it.offsetWidth / 2, d = (c - mid) / it.offsetWidth, a = Math.abs(d);
      if (a < bd) { bd = a; best = n }
      const k = Math.max(-1, Math.min(1, d));
      it.style.transform = `translateX(${-d * 34}px) translateZ(${-Math.min(a, 3) * 120}px) rotateY(${-k * 44}deg) scale(${1 - Math.min(a, 2.5) * .07})`;
      it.style.zIndex = 50 - Math.round(a * 10); it.style.opacity = String(Math.max(.25, 1 - a * .22));
    });
    show(best);
  };
  const go = n => { n = (n + items.length) % items.length; const it = items[n]; track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }) };
  track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(layout) }, { passive: true });
  addEventListener('resize', layout);
  items.forEach((it, n) => it.addEventListener('click', () => { interacted = true; go(n) }));
  $$('button', dots).forEach(b => b.addEventListener('click', () => { interacted = true; go(+b.dataset.n) }));
  $('#cfPrev').addEventListener('click', () => { interacted = true; go(cur - 1) });
  $('#cfNext').addEventListener('click', () => { interacted = true; go(cur + 1) });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); interacted = true; go(cur + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); interacted = true; go(cur - 1) } });
  ['pointerdown', 'wheel', 'touchstart'].forEach(ev => track.addEventListener(ev, () => { interacted = true }, { passive: true }));
  layout();
  if (!reduce && 'IntersectionObserver' in window) {
    let vis = false, t = 0;
    new IntersectionObserver(es => { vis = es[0].isIntersecting }, { threshold: .4 }).observe($('#cf'));
    t = setInterval(() => { if (vis && !interacted && !document.hidden) go(cur + 1) }, 5200);
  }

  /* ---------- Démo intégrée + couleurs ---------- */
  const demo = $('#demoFr');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { demo.src = demo.dataset.src; io.disconnect() } }, { rootMargin: '400px' }); io.observe(demo);
  } else demo.src = demo.dataset.src;
  const PAL = [['foret', 'Forêt', '#C8F03C', '#0C1F17'], ['ocean', 'Océan', '#7FD6FF', '#0C1F17'], ['violet', 'Violet', '#D2B8FF', '#0C1F17'], ['terre', 'Terre cuite', '#FFC27A', '#0C1F17'], ['rose', 'Rose', '#FFB3D1', '#0C1F17'], ['ardoise', 'Ardoise', '#F5C84B', '#0C1F17'], ['orange', 'Orange', '#FF9F43', '#1d0f02']];
  const sw = $('#sw');
  sw.innerHTML = PAL.map(p => `<button type="button" data-k="${p[0]}" aria-label="${p[1]}" title="${p[1]}" style="background:${p[2]}"></button>`).join('');
  $$('button', sw)[0].classList.add('on');
  sw.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const p = PAL.find(x => x[0] === b.dataset.k);
    $$('button', sw).forEach(x => x.classList.toggle('on', x === b));
    document.documentElement.style.setProperty('--ac', p[2]); document.documentElement.style.setProperty('--onac', p[3]);
    try { demo.contentWindow.postMessage({ cm: 'accent', v: p[0] }, location.origin) } catch (er) { }
  });

  /* ---------- Bibliothèques d'animation (si elles sont chargées) ---------- */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('anim');
    if (window.Lenis) {
      try {
        const lenis = new Lenis({ lerp: .1, anchors: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      } catch (e) { }
    }
    ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out', overwrite: true }) });
    gsap.from('.hero .copy-b > *', { y: 28, opacity: 0, duration: .9, stagger: .09, ease: 'power3.out', delay: .1 });
    gsap.from('#stage .phone', { y: 70, opacity: 0, scale: .92, duration: 1.2, ease: 'power3.out', delay: .25 });
    gsap.from('.flo', { scale: .6, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.8)', delay: .9 });
    gsap.to('.blob.a', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', scrub: true, start: 'top top', end: 'bottom top' } });
    gsap.to('.blob.b', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', scrub: true, start: 'top top', end: 'bottom top' } });
    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count, suf = el.dataset.suf || '', o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf } }) });
    });
    setTimeout(() => $$('.rv').forEach(el => { if (getComputedStyle(el).opacity === '0' && el.getBoundingClientRect().top < innerHeight) gsap.set(el, { opacity: 1, y: 0 }) }), 2600);
  } else {
    $$('[data-count]').forEach(el => { el.textContent = el.dataset.count + (el.dataset.suf || '') });
  }
  if (window.VanillaTilt && !touch && !reduce) VanillaTilt.init($$('.tilt'), { max: 7, speed: 500, glare: true, 'max-glare': .18, perspective: 900, scale: 1.015 });

  /* ---------- Administration (espace protégé par un code) ---------- */
  const ov = $('#ovAdm'), body = $('#admBody');
  const FIELDS = [['annonce', 'Message en haut de la page d’accueil (vide = aucun)'], ['whatsapp', 'WhatsApp (chiffres, format international, ex. 22901XXXXXXXX)'], ['email', 'E-mail de contact'], ['editeur', 'Éditeur (nom de la personne ou de la structure)'], ['statutEditeur', 'Statut de l’éditeur'], ['directeurPublication', 'Directeur de la publication'], ['ville', 'Ville'], ['pays', 'Pays'], ['modele', 'Modèle (gratuite, payante…)'], ['androidMin', 'Version Android minimale (texte affiché)'], ['githubRepo', 'Dépôt GitHub « utilisateur/depot » (laisser vide pour la détection automatique)']];
  const closeAdm = () => ov.classList.remove('on');
  ov.addEventListener('click', e => { if (e.target === ov) closeAdm() });
  const pinView = () => {
    body.innerHTML = '<h3>Administration</h3><p style="color:var(--mut);font-size:14px">Entre le code administrateur. Ce code évite les fausses manipulations ; il ne remplace pas une vraie protection.</p><label for="pin">Code</label><input id="pin" type="password" inputmode="numeric" autocomplete="off"><div class="row"><button class="btn p" id="pinOk" type="button">Entrer</button><button class="btn g" id="pinNo" type="button">Fermer</button></div>';
    $('#pinNo').onclick = closeAdm;
    const ok = () => { if ($('#pin').value === String(DEF.adminPin || '1234')) formView(); else { toast('Code incorrect'); $('#pin').value = '' } };
    $('#pinOk').onclick = ok; $('#pin').onkeydown = e => { if (e.key === 'Enter') ok() }; setTimeout(() => $('#pin').focus(), 50);
  };
  const readImg = (file, w) => new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, w / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/webp', .8)) }; im.src = r.result };
    r.readAsDataURL(file);
  });
  const formView = () => {
    const g = (LOCAL.gallery || DEF.gallery || []).slice();
    body.innerHTML = `<h3>Réglages du site</h3>
      ${FIELDS.map(([k, l]) => `<label for="f_${k}">${l}</label><input id="f_${k}" value="${esc(CFG[k] || '')}">`).join('')}
      <h3 style="margin-top:26px">Aperçus ajoutés à la galerie 3D</h3>
      <div class="gl" id="gl">${g.map((x, n) => `<div><img src="${esc(x.img)}" alt=""><span>${esc(x.t || 'Sans titre')}</span><button type="button" data-del="${n}" aria-label="Supprimer">✕</button></div>`).join('') || '<span style="font-size:13px;color:var(--mut)">Aucun aperçu ajouté.</span>'}</div>
      <label for="gt">Titre du nouvel aperçu</label><input id="gt"><label for="gd">Description</label><textarea id="gd" rows="2"></textarea><label for="gf">Capture d’écran (image)</label><input id="gf" type="file" accept="image/*">
      <div class="row"><button class="btn g" id="gAdd" type="button">Ajouter à la galerie</button></div>
      <h3 style="margin-top:26px">Publier les changements</h3>
      <p style="font-size:13px;color:var(--mut)">« Enregistrer » ne change que <b>ce navigateur</b> (pour prévisualiser). Pour que tous les visiteurs voient les changements : clique sur « Télécharger site-config.js » et remplace le fichier <code>js/site-config.js</code> dans ton dépôt GitHub.</p>
      <div class="row"><button class="btn p" id="aSave" type="button">Enregistrer ici</button><button class="btn o" id="aDl" type="button">Télécharger site-config.js</button><button class="btn g" id="aReset" type="button">Annuler mes réglages locaux</button><button class="btn g" id="aClose" type="button">Fermer</button></div>`;
    const collect = () => { const o = {}; FIELDS.forEach(([k]) => { o[k] = $('#f_' + k).value.trim() }); o.gallery = g; return o };
    $('#gl').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; g.splice(+b.dataset.del, 1); LOCAL = Object.assign({}, LOCAL, collect()); formView() });
    $('#gAdd').onclick = async () => {
      const f = $('#gf').files[0]; if (!f) return toast('Choisis une image.');
      try { g.push({ t: $('#gt').value.trim() || 'Nouvel aperçu', d: $('#gd').value.trim(), img: await readImg(f, 780) }); LOCAL = Object.assign({}, LOCAL, collect()); formView(); toast('Aperçu ajouté (pense à enregistrer).') } catch (e) { toast('Image illisible.') }
    };
    $('#aSave').onclick = () => { try { localStorage.setItem('cm-site', JSON.stringify(collect())); toast('Enregistré. Recharge la page pour voir.') } catch (e) { toast('Espace plein : supprime des images.') } };
    $('#aDl').onclick = () => {
      const o = Object.assign({}, DEF, collect());
      const txt = '/* Cahier Malin — réglages du site (généré depuis l’espace Administration) */\nwindow.SITE_CONFIG = ' + JSON.stringify(o, null, 2) + ';\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' })); a.download = 'site-config.js'; document.body.append(a); a.click(); a.remove(); toast('Fichier téléchargé : remplace js/site-config.js.');
    };
    $('#aReset').onclick = () => { try { localStorage.removeItem('cm-site') } catch (e) { } toast('Réglages locaux supprimés.'); setTimeout(() => location.reload(), 700) };
    $('#aClose').onclick = closeAdm;
  };
  $('#openAdm').addEventListener('click', () => { ov.classList.add('on'); pinView() });
})();
