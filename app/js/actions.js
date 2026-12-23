/* Cahier Malin — fenêtres (sheets), actions, verrouillage, démarrage */
/* ===== Feuilles, actions, démo, démarrage ===== */
let SH=null,PEND=null,C=null,X=null;
function sheet(title,body,mount){const r=$('#sheetRoot');r.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sh"><h3>${title}</h3><button class="x" data-act="sclose" aria-label="Fermer">${ic('x')}</button></div><div class="bd">${body}</div></div>`;requestAnimationFrame(()=>r.classList.add('on'));SH=mount||null;if(mount)mount($('.bd',r))}
function closeSheet(){const r=$('#sheetRoot');r.classList.remove('on');setTimeout(()=>{if(!r.classList.contains('on'))r.innerHTML=''},400);C=null;X=null;PEND=null}
function ask(title,msg,label,fn,danger){PEND=fn;sheet(title,`<p class="mut" style="margin:6px 0 18px">${msg}</p><div class="acts"><button class="btn ghost" data-act="sclose">Annuler</button><button class="btn ${danger?'danger':''}" data-act="pend">${label}</button></div>`)}
const bd=()=>$('#sheetRoot .bd');
function keepScroll(f){const s=$('#sheetRoot .sheet'),y=s?s.scrollTop:0;f();if(s)s.scrollTop=y}
const payChips=(sel,act)=>`<div class="chips" style="margin-top:8px">${S.prefs.pay.map(m=>`<button class="chip ${sel===m?'on':''}" data-act="${act}" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>`;
const smIcon=(n)=>ic(n).replace('class="i"','class="i" style="width:15px;height:15px"');

/* ---- Nouvelle vente ---- */
function openSale(o={}){if(!S.articles.length){ask('Aucun '+unit().s,'Créez d’abord un '+unit().s+' pour pouvoir vendre.','Créer',()=>artSheet(),0);return}
 C={lines:{},prices:{},q:'',canal:S.prefs.canals[0]||'',client:o.client||'',phone:o.phone||'',note:'',ts:Date.now(),edited:false,pay:'full',amt:'',method:S.prefs.pay[0],inv:!!o.inv};
 sheet(o.inv?'Vente avec facture':'Nouvelle vente',saleBody())}
const cTotal=()=>sum(Object.keys(C.lines),id=>C.lines[id]*(C.prices[id]!=null?C.prices[id]:art(id).sell));
function saleBody(){const q=C.q.toLowerCase(),ids=Object.keys(C.lines),tot=cTotal();
 return`<div class="search" style="margin:8px 0 0">${ic('search')}<input id="cq" placeholder="Chercher un ${unit().s}…" value="${esc(C.q)}"></div>
 <div class="tiles">${S.articles.map(a=>{const out=a.track&&a.stock<=0,n=C.lines[a.id]||0;return`<button class="tl ${out?'out':''}" data-act="cadd" data-id="${a.id}" data-n="${esc(a.name.toLowerCase())}" ${q&&!a.name.toLowerCase().includes(q)?'hidden':''}>${n?`<span class="q">${n}</span>`:''}${avS(a)}<b>${esc(a.name)}</b><small>${F(a.sell)}${a.track?' · '+a.stock:''}</small></button>`}).join('')}</div>
 ${ids.length?`<div class="cart">${ids.map(id=>{const a=art(id),p=C.prices[id]!=null?C.prices[id]:a.sell;return`<div class="cl"><div><div class="nm">${esc(a.name)}</div><div class="pr">Prix <input type="number" inputmode="numeric" data-cprice="${id}" value="${p}"> F</div></div><div style="text-align:right"><div class="step"><button data-act="cdec" data-id="${id}">−</button><b>${C.lines[id]}</b><button data-act="cadd" data-id="${id}">+</button></div><div class="num sm" style="font-weight:800;margin-top:4px">${F(C.lines[id]*p)}</div></div></div>`}).join('')}</div>`:''}
 <div class="tot"><span>Total</span><b class="num" id="ctot">${F(tot)}</b></div>
 <div class="inp"><span>Canal</span><div class="chips">${S.prefs.canals.map(c=>`<button class="chip ${C.canal===c?'on':''}" data-act="ccanal" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
 <div class="inp"><span>Paiement</span><div class="seg"><button data-act="cpay" data-v="full" class="${C.pay==='full'?'on':''}">Payé</button><button data-act="cpay" data-v="part" class="${C.pay==='part'?'on':''}">Acompte</button><button data-act="cpay" data-v="credit" class="${C.pay==='credit'?'on':''}">Crédit</button></div></div>
 ${C.pay==='part'?`<label class="inp"><span>Montant reçu</span><input type="number" inputmode="numeric" id="camt" value="${esc(C.amt)}" placeholder="Ex. 5000"></label>`:''}
 ${C.pay!=='credit'?`<div class="inp"><span>Reçu par</span>${payChips(C.method,'cmeth')}</div>`:'<div class="mut sm" style="margin-top:10px">Le client paiera plus tard. Son nom est obligatoire.</div>'}
 <div class="two"><label class="inp"><span>Client${C.pay==='credit'?' *':''}</span><input id="cclient" list="cdl" autocomplete="off" value="${esc(C.client)}" placeholder="Nom"><datalist id="cdl">${S.clients.map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist></label><label class="inp"><span>Téléphone</span><input id="cphone" inputmode="tel" value="${esc(C.phone)}" placeholder="01 97…"></label></div>
 <label class="inp"><span>Note</span><input id="cnote" value="${esc(C.note)}" placeholder="Facultatif"></label>
 <label class="inp"><span>Date et heure</span><input type="datetime-local" id="cts" value="${toLocalInput(C.ts)}"></label>
 <div class="sw"><span>Créer une facture</span><button class="tg ${C.inv||C.pay==='credit'?'on':''}" data-act="cinv" aria-label="Facture"></button></div>
 <button class="btn full" id="csave" data-act="csave" style="margin-top:18px">Enregistrer la vente · ${F(tot)}</button>`}
const refreshSale=()=>keepScroll(()=>{bd().innerHTML=saleBody()});
function updTot(){const t=cTotal();const a=$('#ctot'),b=$('#csave');if(a)a.textContent=F(t);if(b)b.textContent='Enregistrer la vente · '+F(t)}
function ensureInv(s){if(s.inv)return;const y=new Date(s.ts).getFullYear();S.seq.fac[y]=(S.seq.fac[y]||0)+1;s.inv={ref:`${S.prefs.invPrefix}-${y}-${pad(S.seq.fac[y],4)}`,ts:Date.now()}}
function saveSale(){const ids=Object.keys(C.lines);if(!ids.length)return toast('Ajoutez au moins un '+unit().s+'.',1);
 const lines=ids.map(id=>{const a=art(id);return{aid:id,name:a.name,qty:C.lines[id],price:C.prices[id]!=null?C.prices[id]:a.sell,cost:a.buy}}),total=sum(lines,l=>l.qty*l.price);
 if(total<=0)return toast('Le total doit être supérieur à 0.',1);
 if(C.pay==='credit'&&!C.client.trim())return toast('Indiquez le nom du client pour un crédit.',1);
 const amt=+C.amt;if(C.pay==='part'&&!(amt>0&&amt<total))return toast('L’acompte doit être inférieur au total.',1);
 const ts=C.edited?C.ts:Date.now(),paid=C.pay==='full'?total:C.pay==='part'?amt:0;
 const s={id:uid(),ref:'VTE-'+pad(++S.seq.vte,4),ts,lines,total,cost:sum(lines,l=>l.qty*l.cost),canal:C.canal,client:C.client.trim(),phone:C.phone.trim(),note:C.note.trim(),payments:paid>0?[{ts,amount:paid,method:C.method}]:[],inv:null,void:null};
 lines.forEach(l=>{const a=art(l.aid);if(a.track)a.stock=Math.max(0,a.stock-l.qty);S.moves.push({ts,aid:l.aid,name:l.name,type:'out',qty:l.qty,note:s.ref})});
 if(C.inv||C.pay==='credit')ensureInv(s);S.sales.push(s);dirAdd(s.client,s.phone);save();const inv=!!s.inv;closeSheet();render();
 toast('Vente '+s.ref+' enregistrée',0,inv?{l:'Facture',f:()=>invSheet(s.id)}:null)}

/* ---- Détail vente / paiement / annulation / facture ---- */
function saleDetail(id){const s=S.sales.find(x=>x.id===id);if(!s)return;const b=balOf(s);
 sheet(esc(s.ref),`<div style="display:flex;gap:8px;align-items:center;margin:2px 0 12px">${saleStatus(s)}<span class="mut sm">${fdt(s.ts)} · ${esc(s.canal)}</span></div>
 <div class="card" style="padding:6px 16px">${s.lines.map(l=>`<div class="srow"><div><b>${esc(l.name)}</b><span>${l.qty} × ${F(l.price)}</span></div><b class="num">${F(l.qty*l.price)}</b></div>`).join('')}<div class="srow"><b>Total</b><b class="num">${F(s.total)}</b></div></div>
 ${s.client?`<div class="mut sm" style="margin:12px 4px 0">${smIcon('users')} ${esc(s.client)}${s.phone?' · '+esc(s.phone):''}</div>`:''}${s.note?`<div class="mut sm" style="margin:6px 4px 0">${esc(s.note)}</div>`:''}
 ${s.payments.length?`<div class="day"><span>Paiements</span><span></span></div><div class="card" style="padding:4px 16px">${s.payments.map(p=>`<div class="srow"><div><b>${F(p.amount)}</b><span>${esc(p.method)}</span></div><span class="hm">${ic('clock')}${dlab(p.ts)} · ${hm(p.ts)}</span></div>`).join('')}</div>`:''}
 ${s.void?`<div class="card" style="margin-top:14px"><b class="neg">Vente annulée</b><div class="mut sm">${fdt(s.void.ts)} — ${esc(s.void.reason||'sans motif')}</div></div>`:`${b>0?`<div class="tot" style="background:var(--bad)"><span>Reste à payer</span><b style="color:#fff">${F(b)}</b></div>`:''}<div class="acts">${b>0?`<button class="btn lime" data-act="pay" data-id="${s.id}">${ic('coin')}Encaisser</button>`:''}<button class="btn ghost" data-act="inv" data-id="${s.id}">${ic('file')}${s.inv?'Voir la facture':'Créer la facture'}</button>${b>0&&s.phone?`<button class="btn wa" data-act="relance" data-id="${s.id}">${ic('send')}Relancer</button>`:''}<button class="btn ghost" data-act="voidAsk" data-id="${s.id}" style="color:var(--bad)">Annuler la vente</button></div>`}`)}
function payForm(id){const s=S.sales.find(x=>x.id===id);X={id,method:S.prefs.pay[0]};const b=balOf(s);
 sheet('Encaisser',`<div class="mut" style="margin:4px 0 0">${esc(s.client||s.ref)} · reste ${F(b)}</div><label class="inp"><span>Montant reçu</span><input type="number" inputmode="numeric" id="xamt" value="${b}"></label><div class="inp"><span>Reçu par</span>${payChips(X.method,'xmeth')}</div><label class="inp"><span>Date et heure</span><input type="datetime-local" id="xts" value="${toLocalInput(Date.now())}"></label><button class="btn full" data-act="paySave" style="margin-top:18px">Valider le paiement</button>`)}
function voidForm(id){X={id};sheet('Annuler la vente','<p class="mut" style="margin:4px 0 0">Le stock sera remis et la vente ne comptera plus dans le bilan.</p><label class="inp"><span>Motif</span><input id="xreason" placeholder="Ex. erreur de saisie, retour client"></label><div class="acts"><button class="btn ghost" data-act="sclose">Retour</button><button class="btn danger" data-act="voidSave">Annuler la vente</button></div>')}
function invSheet(id){const s=S.sales.find(x=>x.id===id);if(!s)return;ensureInv(s);save();const b=balOf(s),p=paidOf(s);
 sheet('Facture',`<div class="inv"><div class="ih"><div>${S.shop.logo?`<img class="ilogo" src="${S.shop.logo}" alt="">`:''}<h4>${esc(S.shop.name||'Ma boutique')}</h4><div style="font-size:12px;color:#5C7468">${esc(S.shop.addr||'')}${S.shop.phone?(S.shop.addr?' · ':'')+esc(S.shop.phone):''}</div></div><div style="text-align:right"><b>FACTURE</b><div style="font-weight:800">${esc(s.inv.ref)}</div><div style="font-size:12px;color:#5C7468">${fdt(s.inv.ts)}</div></div></div>
 <div style="font-size:13px;margin-bottom:10px">Client : <b>${esc(s.client||'Client comptant')}</b>${s.phone?' · '+esc(s.phone):''}<br><span style="color:#5C7468">Vente ${esc(s.ref)} du ${fdt(s.ts)}</span></div>
 <table><tr><th>Désignation</th><th>Qté</th><th>P.U.</th><th>Total</th></tr>${s.lines.map(l=>`<tr><td>${esc(l.name)}</td><td>${l.qty}</td><td>${N(l.price)}</td><td><b>${N(l.qty*l.price)}</b></td></tr>`).join('')}</table>
 <div class="tt b"><span>Total</span><span>${F(s.total)}</span></div><div class="tt"><span>Déjà payé</span><span>${F(p)}</span></div><div class="tt"><span>Reste à payer</span><b style="color:${b>0?'#E5533D':'#1F9D63'}">${F(b)}</b></div>
 <div style="margin-top:12px"><span class="st" style="background:${b>0?'#FDE6DF':'#DDF3E7'};color:${b>0?'#B3341F':'#14764A'}">${b>0?(p>0?'Partiellement payée':'Non payée'):'Payée'}</span></div>
 ${sigBlock()}${S.prefs.invNote?`<div style="margin-top:14px;font-size:12px;color:#5C7468;text-align:center">${esc(S.prefs.invNote)}</div>`:''}</div>
 <div class="acts"><button class="btn wa" data-act="invWa" data-id="${s.id}">${ic('send')}WhatsApp</button><button class="btn ghost" data-act="invImg" data-id="${s.id}">${ic('image')}Image</button>${window.CMNative&&CMNative.isNative()?'':`<button class="btn ghost" data-act="print">${ic('print')}Imprimer</button>`}${b>0?`<button class="btn lime" data-act="pay" data-id="${s.id}">Encaisser</button>`:''}</div>`);render()}

/* ---- Articles, réappro, mouvements ---- */
function artSheet(id){const a=id?art(id):null;X={id,track:a?a.track:true,cat:a?a.cat:'',img:a?a.img||'':''};const cats=[...new Set(S.articles.map(x=>x.cat).filter(Boolean))];
 sheet(a?'Modifier':'Nouvel '+unit().s,`${photoField()}<label class="inp"><span>Nom *</span><input id="an" value="${a?esc(a.name):''}" placeholder="Ex. Pagne wax"></label>
 <label class="inp"><span>Catégorie</span><input id="ac" value="${a?esc(a.cat):''}" placeholder="Facultatif"></label>${cats.length?`<div class="chips" style="margin-top:8px">${cats.map(c=>`<button class="chip" data-act="setcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
 <div class="two"><label class="inp"><span>Prix d’achat</span><input type="number" inputmode="numeric" id="ab" value="${a?a.buy:''}" placeholder="0"></label><label class="inp"><span>Prix de vente *</span><input type="number" inputmode="numeric" id="as" value="${a?a.sell:''}" placeholder="0"></label></div>
 <div class="sw"><span>Suivre le stock</span><button class="tg ${X.track?'on':''}" data-act="atrack" aria-label="Suivi du stock"></button></div>
 <div class="two"><label class="inp"><span>Quantité en stock</span><input type="number" inputmode="numeric" id="ast" value="${a?a.stock:''}" placeholder="0"></label><label class="inp"><span>Alerte à partir de</span><input type="number" inputmode="numeric" id="am" value="${a?a.min:S.prefs.low}"></label></div>
 <button class="btn full" data-act="artSave" style="margin-top:18px">Enregistrer</button>${a?`<div class="acts"><button class="btn ghost" data-act="restock" data-id="${a.id}">${ic('refill')}Réappro</button><button class="btn ghost" data-act="artDel" data-id="${a.id}" style="color:var(--bad)">${ic('trash')}Supprimer</button></div>`:''}`)}
function saveArt(){const n=$('#an').value.trim(),sell=+$('#as').value;if(!n)return toast('Donnez un nom.',1);if(!(sell>0))return toast('Indiquez le prix de vente.',1);
 const o={img:X.img||'',name:n,cat:$('#ac').value.trim(),buy:+$('#ab').value||0,sell,track:X.track,stock:Math.max(0,Math.floor(+$('#ast').value||0)),min:Math.max(0,Math.floor(+$('#am').value||0))};
 if(X.id){const a=art(X.id);if(o.stock!==a.stock&&o.track)S.moves.push({ts:Date.now(),aid:a.id,name:o.name,type:'adj',qty:o.stock-a.stock,note:'Correction'});Object.assign(a,o)}
 else{const a=Object.assign({id:uid()},o);S.articles.push(a);if(o.track&&o.stock)S.moves.push({ts:Date.now(),aid:a.id,name:a.name,type:'in',qty:o.stock,note:'Stock initial'})}
 save();closeSheet();render();toast('Enregistré.')}
function restockSheet(id){const a=art(id);X={id,from:'caisse'};
 sheet('Réappro · '+esc(a.name),`<div class="mut sm" style="margin:4px 0 0">Stock actuel : ${a.stock} pièces</div><div class="two"><label class="inp"><span>Nombre de packs</span><input type="number" inputmode="numeric" id="rp" value="1"></label><label class="inp"><span>Pièces par pack</span><input type="number" inputmode="numeric" id="rn" value="1"></label></div><div class="two"><label class="inp"><span>Prix du pack (facultatif)</span><input type="number" inputmode="numeric" id="rc" placeholder="${a.buy?a.buy:''}"></label><label class="inp"><span>Prix de vente / pièce *</span><input type="number" inputmode="numeric" id="rs" value="${a.sell}"></label></div>
 <div class="inp"><span>Payé avec</span><div class="seg"><button data-act="rfrom" data-v="caisse" class="on">Caisse</button><button data-act="rfrom" data-v="propres">Fonds propres</button></div></div><label class="inp"><span>Date et heure</span><input type="datetime-local" id="rts" value="${toLocalInput(Date.now())}"></label>
 <div class="tot"><span>Pièces ajoutées</span><b class="num" id="rtot">1</b></div><button class="btn full" data-act="restockSave" style="margin-top:16px">Valider le réappro</button>`)}
function saveRestock(){const a=art(X.id),pk=Math.floor(+$('#rp').value),pc=Math.floor(+$('#rn').value),cost=+$('#rc').value||0,sell=+$('#rs').value;if(!(pk>0&&pc>0))return toast('Indiquez packs et pièces.',1);if(!(sell>0))return toast('Prix de vente requis.',1);
 const q=pk*pc,ts=new Date($('#rts').value).getTime()||Date.now();a.stock+=q;a.sell=sell;if(cost>0)a.buy=Math.round(cost/pc);
 S.moves.push({ts,aid:a.id,name:a.name,type:'in',qty:q,cost:cost>0?cost*pk:0,from:X.from,note:'Réappro'});save();closeSheet();render();toast('+'+q+' pièces · '+a.name)}
function pickArticle(){sheet('Quel '+unit().s+' ?',`<div class="tiles">${S.articles.map(a=>`<button class="tl" data-act="restock" data-id="${a.id}">${avS(a)}<b>${esc(a.name)}</b><small>${a.track?a.stock+' en stock':''}</small></button>`).join('')}</div>`)}
function movesSheet(){const m=S.moves.slice().sort((a,b)=>b.ts-a.ts).slice(0,50),lb={in:'Entrée',out:'Vente',adj:'Correction',void:'Annulation'};
 sheet('Mouvements de stock',m.length?`<div class="card" style="padding:6px 16px;margin-top:8px">${m.map((x,i)=>row({title:x.name,sub:clockSub(x.ts)+' · '+(lb[x.type]||'')+(x.note?' · '+esc(x.note):''),amt:(x.qty>0?'+':'')+x.qty,cls:x.qty>0?'pos':'neg',icon:'box',bg:avc(x.name),d:Math.min(i,8)})).join('')}</div>`:empty('clock','Aucun mouvement',''))}

/* ---- Dépenses ---- */
function expSheet(){X={cat:S.prefs.cats[0],from:'caisse'};
 sheet('Nouvelle dépense',`<label class="inp"><span>Montant *</span><input type="number" inputmode="numeric" id="ea" placeholder="0" autofocus></label><div class="inp"><span>Catégorie</span><div class="chips">${S.prefs.cats.map(c=>`<button class="chip ${X.cat===c?'on':''}" data-act="ecat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><div class="inp"><span>Payé avec</span><div class="seg"><button data-act="efrom" data-v="caisse" class="on">Caisse</button><button data-act="efrom" data-v="propres">Fonds propres</button></div></div><label class="inp"><span>Note</span><input id="en" placeholder="Facultatif"></label><label class="inp"><span>Date et heure</span><input type="datetime-local" id="ets" value="${toLocalInput(Date.now())}"></label>${commonSw()}<button class="btn full" data-act="expSave" style="margin-top:18px">Enregistrer la dépense</button>`)}
function saveExp(){const a=+$('#ea').value;if(!(a>0))return toast('Indiquez un montant.',1);const ts=new Date($('#ets').value).getTime()||Date.now();
 addExp(a,ts);save();closeSheet();render();toast('Dépense de '+F(a)+' enregistrée')}
function expDetail(ref){const e=S.exps.find(x=>x.ref===ref);if(!e)return;sheet(esc(e.ref),`<div class="card" style="padding:6px 16px;margin-top:8px"><div class="srow"><span>Montant</span><b class="neg">− ${F(e.amount)}</b></div><div class="srow"><span>Catégorie</span><b>${esc(e.cat)}</b></div><div class="srow"><span>Payé avec</span><b>${e.from==='caisse'?'Caisse':'Fonds propres'}</b></div><div class="srow"><span>Date et heure</span><b>${fdt(e.ts)}</b></div>${e.note?`<div class="srow"><span>Note</span><b>${esc(e.note)}</b></div>`:''}</div><div class="acts"><button class="btn ghost" data-act="expDel" data-id="${e.ref}" style="color:var(--bad)">${ic('trash')}Supprimer</button></div>`)}

/* ---- PIN ---- */
function pinSet(){sheet('Code PIN','<p class="mut" style="margin:4px 0 0">Choisissez 4 chiffres. Il sera demandé à chaque ouverture.</p><label class="inp"><span>Nouveau PIN</span><input id="pn" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></label><button class="btn full" data-act="pinSave" style="margin-top:18px">Activer le PIN</button>')}
function showLock(){if(!S.prefs.pin)return;let buf='';const L=$('#lock');const draw=()=>{L.innerHTML=`<div><div style="width:64px;height:64px;border-radius:22px;background:var(--lime);color:#10301F;display:grid;place-items:center;margin:0 auto 14px">${ic('lock')}</div><h2 style="margin:0">Cahier Malin</h2><p style="color:rgba(255,255,255,.6);margin:4px 0 22px">Entrez votre code PIN</p><div class="dots" id="dots">${[0,1,2,3].map(i=>`<i class="${i<buf.length?'f':''}"></i>`).join('')}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-act="pk" data-v="${k}">${k}</button>`).join('')}</div></div>`};
 draw();L.classList.add('on');L._k=v=>{if(v==='⌫')buf=buf.slice(0,-1);else if(buf.length<4)buf+=v;draw();if(buf.length===4){if(buf===S.prefs.pin){L.classList.remove('on')}else{$('#dots').classList.add('shake');buf='';setTimeout(draw,400)}}}}

/* ---- Démo ---- */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function loadDemo(){const R=rng(7),pick=a=>a[Math.floor(R()*a.length)],ri=(a,b)=>a+Math.floor(R()*(b-a+1)),keep={shop:S.shop,prefs:S.prefs};S=def();S.shop=keep.shop;S.prefs=keep.prefs;if(!S.shop.name)S.shop.name='Boutique Exemple';
 const now=Date.now(),t0=D0(now),defs=[['Pagne wax 6 yards','Mode',9000,14500],['Robe cocktail','Mode',6500,11000],['Sac à main','Accessoires',4500,8500],['Sandales','Chaussures',3500,6500],['Baskets','Chaussures',7000,12500],['Montre homme','Accessoires',5000,9500],['Écouteurs sans fil','Gadgets',3000,6000],['Chargeur rapide','Gadgets',1500,3000],['Bouilloire électrique','Électroménager',6000,10000],['Mixeur','Électroménager',9500,16000]];
 S.articles=defs.map(d=>({id:uid(),name:d[0],cat:d[1],buy:d[2],sell:d[3],stock:ri(160,220),min:5,track:true}));
 S.articles.forEach(a=>S.moves.push({ts:t0-90*864e5+9*36e5,aid:a.id,name:a.name,type:'in',qty:a.stock,note:'Stock initial'}));
 const clients=['Mme Adjovi','M. Kpossou','Fatou','Mariam','Aïcha','Romuald','Mme Dossou'],cn=S.prefs.canals,cw=[.5,.75,.85,.95,1],sales=[];
 const meth=()=>{const m=R();return m<.6?'Espèces':m<.9?'MTN MoMo':'Moov Money'};
 for(let d=89;d>=0;d--){const base=t0-d*864e5,dow=new Date(base).getDay(),n=ri(2,5)+(dow===6||dow===5?2:0);
  for(let k=0;k<n;k++){const hr=pick([8,9,10,10,11,11,12,13,14,15,16,16,17,17,18,19,20]),ts=base+hr*36e5+ri(0,59)*6e4;if(ts>now-6e4)continue;
   const pool=S.articles.filter(a=>a.stock>0);if(!pool.length)continue;const used=new Set(),lines=[],nl=ri(1,3);
   for(let j=0;j<nl;j++){const a=pick(pool);if(used.has(a.id)||a.stock<=0)continue;used.add(a.id);const q=Math.min(a.stock,ri(1,2));a.stock-=q;lines.push({aid:a.id,name:a.name,qty:q,price:R()<.12?a.sell-500:a.sell,cost:a.buy});S.moves.push({ts,aid:a.id,name:a.name,type:'out',qty:q,note:''})}
   if(!lines.length)continue;const total=sum(lines,l=>l.qty*l.price),r=R(),x=R();
   const s={id:uid(),ts,lines,total,cost:sum(lines,l=>l.qty*l.cost),canal:cn[Math.max(0,cw.findIndex(w=>r<=w))]||cn[0],client:'',phone:'',note:'',payments:[],inv:null,void:null};
   if(x<.78)s.payments.push({ts,amount:total,method:meth()});
   else{s.client=pick(clients);s.phone='0197'+ri(100000,999999);s.inv=true;
    if(x<.9){const amt=Math.round(total*.4/500)*500;s.payments.push({ts,amount:amt,method:meth()});if(d>4&&R()<.6)s.payments.push({ts:ts+ri(1,3)*864e5,amount:total-amt,method:meth()})}
    else if(d>4&&R()<.6)s.payments.push({ts:ts+ri(1,4)*864e5,amount:total,method:meth()})}
   sales.push(s)}}
 [1,6].forEach((i,j)=>{const a=S.articles[i],tgt=j?0:3;if(a.stock>tgt){S.moves.push({ts:now-2*864e5,aid:a.id,name:a.name,type:'adj',qty:tgt-a.stock,note:'Casse / perte'});a.stock=tgt}});
 sales.sort((a,b)=>a.ts-b.ts).forEach(s=>{s.ref='VTE-'+pad(++S.seq.vte,4);if(s.inv){const y=new Date(s.ts).getFullYear();S.seq.fac[y]=(S.seq.fac[y]||0)+1;s.inv={ref:`${S.prefs.invPrefix}-${y}-${pad(S.seq.fac[y],4)}`,ts:s.ts+6e4}}});S.sales=sales;demoExtras();
 const ex=[];for(let d=89;d>=0;d--){const base=t0-d*864e5;if(R()<.7){const ts=base+ri(8,18)*36e5+ri(0,59)*6e4;if(ts<now)ex.push({ts,cat:pick(['Transport','Transport','Emballage','Communication']),amount:ri(2,8)*500,from:R()<.8?'caisse':'propres',note:''})}
  if(d%30===12)ex.push({ts:base+9*36e5,cat:'Loyer',amount:40000,from:'propres',note:'Loyer du mois'});if(d%30===7)ex.push({ts:base+17*36e5,cat:'Salaire',amount:30000,from:'caisse',note:'Aide boutique'})}
 ex.sort((a,b)=>a.ts-b.ts).forEach(e=>{e.ref='DEP-'+pad(++S.seq.dep,4)});S.exps=ex;
 [[60,0],[45,1],[30,3],[10,2],[3,4]].forEach(([d,i])=>{const a=S.articles[i],ts=t0-d*864e5+10*36e5;a.stock+=24;S.moves.push({ts,aid:a.id,name:a.name,type:'in',qty:24,cost:24*a.buy,from:'caisse',note:'Réappro'})});
 S.moves.sort((a,b)=>a.ts-b.ts);
 for(let d=5;d>=1;d--){const base=t0-d*864e5;S.fonds[base]=10000;const ce=cashExpected(base);S.closes[base]={fond:10000,expected:ce.exp,counted:ce.exp-(R()<.6?0:500),ts:base+21*36e5}}
 S.onboarded=true;save()}

/* ---- Exports ---- */
function csvAll(){const q=v=>{let t=String(v==null?'':v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'},L=['Ventes'];L.push(['Réf','Date','Heure','Client','Canal','Articles','Total','Payé','Reste','Statut'].map(q).join(';'));
 S.sales.slice().sort((a,b)=>a.ts-b.ts).forEach(s=>L.push([s.ref,new Date(s.ts).toLocaleDateString('fr-FR'),hm(s.ts),s.client,s.canal,s.lines.map(l=>l.qty+'x '+l.name).join(' + '),s.total,paidOf(s),balOf(s),s.void?'Annulée':balOf(s)>0?'À encaisser':'Payée'].map(q).join(';')));
 L.push('','Dépenses',['Réf','Date','Heure','Catégorie','Montant','Payé avec','Note'].map(q).join(';'));S.exps.forEach(e=>L.push([e.ref,new Date(e.ts).toLocaleDateString('fr-FR'),hm(e.ts),e.cat,e.amount,e.from==='caisse'?'Caisse':'Fonds propres',e.note].map(q).join(';')));return'\ufeff'+L.join('\r\n')}
function bilanText(){const r=range(V.bp),st=stats(r.from,r.to),lbl={day:'du jour',week:'des 7 derniers jours',month:'des 30 derniers jours'}[V.bp];
 return`*${S.shop.name||'Cahier Malin'}* — Bilan ${lbl}\n\nVentes : ${F(st.rev)} (${st.n})\nEncaissé : ${F(st.enc)}\nDépenses : ${F(st.expT)}\nBénéfice net : ${F(st.net)}\nÀ encaisser (crédits) : ${F(sum(debts(),balOf))}`}
function invText(s){return`*${S.shop.name||'Facture'}* — ${s.inv.ref}\n${fdt(s.inv.ts)}\n\n`+s.lines.map(l=>`• ${l.name} ${l.qty} × ${N(l.price)} = ${N(l.qty*l.price)} F`).join('\n')+`\n\nTotal : ${F(s.total)}\nPayé : ${F(paidOf(s))}\nReste : ${F(balOf(s))}\n\n${S.prefs.invNote||''}`}

/* ---- Actions (délégation) ---- */
const goto=h=>{location.hash='#/'+h};
const ACT={
 go:d=>{closeSheet();goto(d.to)},goDebts:()=>{V.sTab='d';goto('sales');render()},
 theme:()=>{UI.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme();save();render()},
 themeSet:d=>{UI.theme=d.v;applyTheme();save();render()},
 sTab:d=>{V.sTab=d.v;render()},stCat:d=>{V.cat=d.v;render()},eCat:d=>{V.eCat=d.v;render()},bp:d=>{V.bp=d.v;render()},bs:d=>{V.bs=d.v;render()},
 fab:()=>$('#fab').classList.toggle('open'),
 newSale:()=>openSale(),newInv:()=>openSale({inv:1}),newExp:()=>expSheet(),newArt:()=>artSheet(),restockPick:()=>S.articles.length?pickArticle():toast('Créez d’abord un '+unit().s+'.',1),
 sclose:()=>closeSheet(),pend:()=>{const f=PEND;closeSheet();f&&f()},
 sale:d=>saleDetail(d.id),inv:d=>invSheet(d.id),pay:d=>payForm(d.id),exp:d=>expDetail(d.id),art:d=>artSheet(d.id),restock:d=>restockSheet(d.id),moves:()=>movesSheet(),
 cadd:d=>{const a=art(d.id);const n=(C.lines[d.id]||0)+1;if(a.track&&n>a.stock)return toast(a.stock<=0?'Rupture de stock.':'Stock disponible : '+a.stock,1);C.lines[d.id]=n;refreshSale()},
 cdec:d=>{if(--C.lines[d.id]<=0){delete C.lines[d.id];delete C.prices[d.id]}refreshSale()},
 ccanal:d=>{C.canal=d.v;refreshSale()},cpay:d=>{C.pay=d.v;if(d.v==='credit')C.inv=true;refreshSale()},cmeth:d=>{C.method=d.v;refreshSale()},cinv:()=>{C.inv=!(C.inv||C.pay==='credit');if(C.pay==='credit'&&!C.inv)C.inv=false;refreshSale()},csave:()=>saveSale(),
 xmeth:d=>{X.method=d.v;keepScroll(()=>{$$('[data-act=xmeth]').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v))})},
 paySave:()=>{const s=S.sales.find(x=>x.id===X.id),a=+$('#xamt').value;if(!(a>0))return toast('Montant invalide.',1);if(a>balOf(s))return toast('Supérieur au reste à payer.',1);
  s.payments.push({ts:new Date($('#xts').value).getTime()||Date.now(),amount:a,method:X.method});save();const id=s.id;closeSheet();render();toast('Paiement de '+F(a)+' reçu');setTimeout(()=>saleDetail(id),450)},
 voidAsk:d=>voidForm(d.id),
 voidSave:()=>{const s=S.sales.find(x=>x.id===X.id),r=$('#xreason').value.trim(),ts=Date.now();s.void={ts,reason:r};s.lines.forEach(l=>{const a=art(l.aid);if(a&&a.track)a.stock+=l.qty;S.moves.push({ts,aid:l.aid,name:l.name,type:'void',qty:l.qty,note:s.ref})});save();closeSheet();render();toast('Vente annulée')},
 relance:d=>{const s=S.sales.find(x=>x.id===d.id);openExt(waLink(s.phone,`Bonjour ${s.client||''}, petit rappel de ${S.shop.name||'la boutique'} : il reste ${F(balOf(s))} à régler pour votre achat du ${dlab(s.ts).toLowerCase()} (${s.ref}). Merci !`),'_blank')},
 invWa:d=>{const s=S.sales.find(x=>x.id===d.id);openExt(waLink(s.phone,invText(s)),'_blank')},print:()=>window.print(),
 setcat:d=>{$('#ac').value=d.v},atrack:d=>{X.track=!X.track;$('.tg').classList.toggle('on',X.track)},artSave:()=>saveArt(),
 artDel:d=>ask('Supprimer ?','Cet '+unit().s+' sera retiré du stock. Les ventes passées restent dans le journal.','Supprimer',()=>{S.articles=S.articles.filter(a=>a.id!==d.id);save();render();toast('Supprimé')},1),
 rfrom:d=>{X.from=d.v;$$('[data-act=rfrom]').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v))},restockSave:()=>saveRestock(),
 ecat:d=>{X.cat=d.v;$$('[data-act=ecat]').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v))},efrom:d=>{X.from=d.v;$$('[data-act=efrom]').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v))},expSave:()=>saveExp(),
 expDel:d=>ask('Supprimer la dépense ?','Elle ne comptera plus dans le bilan.','Supprimer',()=>{S.exps=S.exps.filter(e=>e.ref!==d.id);save();render();toast('Supprimée')},1),
 closeDay:()=>{const day=range('day').from,c=$('#compte').value;if(c==='')return toast('Entrez le montant compté.',1);const ce=cashExpected(day);S.closes[day]={fond:ce.fond,expected:ce.exp,counted:+c,ts:Date.now()};save();render();toast('Journée sauvegardée et verrouillée')},
 shareBilan:()=>openExt(waLink('',bilanText()),'_blank'),csv:()=>download('cahier-malin-'+new Date().toISOString().slice(0,10)+'.csv',csvAll(),'text/csv'),
 expJson:()=>{UI.lastBackup=Date.now();save();download('cahier-malin-sauvegarde.json',JSON.stringify(ROOT),'application/json')},impJson:()=>$('#impf').click(),
 edrm:d=>{if(S.prefs[d.k].length<=1)return toast('Gardez au moins un élément dans cette liste.',1);S.prefs[d.k].splice(+d.i,1);save();render()},edadd:d=>{const i=$('#ed-'+d.k),v=i.value.trim();if(!v)return;if(!S.prefs[d.k].includes(v))S.prefs[d.k].push(v);save();render()},
 pinSet:()=>pinSet(),pinSave:()=>{const v=$('#pn').value;if(!/^\d{4}$/.test(v))return toast('Le PIN doit avoir 4 chiffres.',1);S.prefs.pin=v;save();closeSheet();render();toast('PIN activé')},pinOff:()=>{S.prefs.pin='';save();render();toast('PIN retiré')},
 pk:d=>$('#lock')._k(d.v),
 demo:()=>{const go=()=>{loadDemo();closeSheet();$('#ob').classList.remove('on');render();toast('Données d’exemple chargées')};(S.sales.length||S.articles.length)?ask('Charger l’exemple ?','Cela remplace vos données actuelles par 90 jours de données fictives.','Charger',go,1):go()},
 reset:()=>ask('Effacer cette boutique ?','Ses ventes, dépenses et son stock seront supprimés définitivement de cet appareil. Les autres boutiques ne changent pas.','Effacer',()=>{const pin=S.prefs.pin;S=def();S.prefs.pin=pin;save();applyTheme();goto('home');render();showOb()},1),
 act:d=>{$$('.act-o').forEach(b=>b.classList.toggle('on',b===d.el));ACT._act=d.v},
 obGo:()=>{S.shop.name=$('#obn').value.trim();S.shop.act=ACT._act||'';S.onboarded=true;save();$('#ob').classList.remove('on');render()}
};
document.addEventListener('click',e=>{const f=$('#fab');if(f&&!e.target.closest('#fab'))f.classList.remove('open');
 if(e.target===$('#sheetRoot'))return closeSheet();
 const t=e.target.closest('[data-act]');if(t&&ACT[t.dataset.act]){const d=Object.assign({},t.dataset,{el:t});ACT[t.dataset.act](d,t,e);if(['newSale','newInv','newExp','restockPick'].includes(t.dataset.act))f.classList.remove('open')}
 const tp=e.target.closest('[data-tip]');if(tp&&matchMedia('(hover:none)').matches)showTip(tp);else if(!tp)hideTip()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
document.addEventListener('input',e=>{const t=e.target,id=t.id;
 if(id==='sq'){V.q=t.value;const p=t.selectionStart;render();const n=$('#sq');n.focus();n.setSelectionRange(p,p)}
 else if(id==='stq'){V.sq=t.value;const p=t.selectionStart;render();const n=$('#stq');n.focus();n.setSelectionRange(p,p)}
 else if(id==='cq'){C.q=t.value;const q=t.value.toLowerCase();$$('.tl[data-n]').forEach(b=>b.hidden=!!q&&!b.dataset.n.includes(q))}
 else if(id==='cclient')C.client=t.value;else if(id==='cphone')C.phone=t.value;else if(id==='cnote')C.note=t.value;else if(id==='camt')C.amt=t.value;
 else if(id==='cts'){C.ts=new Date(t.value).getTime()||Date.now();C.edited=true}
 else if(t.dataset.cprice){C.prices[t.dataset.cprice]=Math.max(0,+t.value||0);updTot()}
 else if(id==='rp'||id==='rn'){$('#rtot').textContent=N((+$('#rp').value||0)*(+$('#rn').value||0))}
 else if(id==='fond'){S.fonds[range('day').from]=+t.value||0;save();$('#attendu').textContent=F(cashExpected(range('day').from).exp);const c=$('#compte').value;if(c!=='')$('#ecart').innerHTML=ecartTxt(+c-cashExpected(range('day').from).exp)}
 else if(id==='compte'){$('#ecart').innerHTML=t.value===''?'—':ecartTxt(+t.value-cashExpected(range('day').from).exp)}
 else if(t.dataset.set){const[a,b]=t.dataset.set.split('.');S[a][b]=t.type==='number'?(+t.value||0):t.value;save()}});
/* Restauration : le fichier est vérifié et nettoyé, puis confirmé avant de remplacer quoi que ce soit */
const okImg=v=>typeof v==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]*$/.test(v)?v:'';
function readBackup(txt){const r=JSON.parse(txt,(k,v)=>['logo','sign','stamp','img'].includes(k)?okImg(v):(k==='id'||k==='aid')?String(v).replace(/[^\w-]/g,''):v);
 const good=s=>!!s&&typeof s==='object'&&['articles','sales','exps','moves'].every(k=>Array.isArray(s[k]));
 if(r&&r.v===3&&r.shops&&Array.isArray(r.order)&&r.order.length&&r.order.includes(r.cur)&&r.order.every(id=>good(r.shops[id])))return r;
 if(r&&r.v===2&&good(r))return r;throw 0}
function applyBackup(r){if(r.v===3){ROOT=r;ROOT.share=Object.assign({},SHARE0,ROOT.share);ROOT.ui=Object.assign({theme:'auto',accent:'foret'},ROOT.ui);ROOT.order.forEach(id=>{ROOT.shops[id]=fixShop(ROOT.shops[id])});UI=ROOT.ui;S=ROOT.shops[ROOT.cur]}else S=fixShop(r);save();applyTheme();render();toast('Sauvegarde restaurée')}
document.addEventListener('change',e=>{if(e.target.id!=='impf')return;const f=e.target.files[0];e.target.value='';if(!f)return;f.text().then(x=>{const r=readBackup(x);
 ask('Restaurer cette sauvegarde ?',r.v===3?'Toutes les boutiques actuelles de cet appareil seront remplacées par celles du fichier.':'La boutique active sera remplacée par celle du fichier.','Restaurer',()=>applyBackup(r),1)}).catch(()=>toast('Fichier non reconnu.',1))});
/* info-bulles + survol donut */
const tipEl=()=>$('#tip');
function showTip(el){const [a,b]=el.dataset.tip.split('|'),t=tipEl();t.innerHTML=`<b>${esc(a)}</b>${esc(b||'')}`;t.classList.add('on');const r=el.getBoundingClientRect(),w=t.offsetWidth;t.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';t.style.top=Math.max(8,r.top-t.offsetHeight-10)+'px';clearTimeout(showTip._t);showTip._t=setTimeout(hideTip,3200)}
function hideTip(){tipEl().classList.remove('on')}
document.addEventListener('mouseover',e=>{const tp=e.target.closest('[data-tip]');if(tp&&matchMedia('(hover:hover)').matches)showTip(tp);const i=e.target.closest('.dn [data-i]');if(i){const n=i.dataset.i;$$('.dn .sg').forEach(s=>{s.classList.toggle('hot',s.dataset.i===n);s.classList.toggle('dim',s.dataset.i!==n)});$$('.lgd button').forEach(b=>b.classList.toggle('hot',b.dataset.i===n))}});
document.addEventListener('mouseout',e=>{if(e.target.closest('[data-tip]'))hideTip();if(e.target.closest('.dn [data-i]')){$$('.dn .sg').forEach(s=>s.classList.remove('hot','dim'));$$('.lgd button').forEach(b=>b.classList.remove('hot'))}});
window.addEventListener('scroll',hideTip,{passive:true});

/* ---- Rendu et démarrage ---- */

function buildNav(r){const act=['settings','notes','global'].includes(r)?'':r;$('#nav').innerHTML=NAV.map(n=>`<a href="#/${n[0]}" class="${act===n[0]?'on':''}">${ic(n[2])}<span>${n[1]}</span></a>`).join('');
 $('#rail').innerHTML=`<div class="lg ${S.shop.logo?'has':''}" data-act="shops" role="button" title="Mes boutiques">${logoH()}</div>${NAV.map(n=>`<a href="#/${n[0]}" class="${act===n[0]?'on':''}">${ic(n[2])}<span>${n[1]}</span></a>`).join('')}<div class="sp"></div><a href="#/settings" class="${r==='settings'?'on':''}">${ic('gear')}<span>Réglages</span></a>`;
 $('#fab').style.display=r==='settings'?'none':'';}
function render(){const r=route(),m=$('#main'),v={global:vGlobal,home:vHome,sales:vSales,clients:vClients,stock:vStock,exp:vExp,bilan:vBilan,settings:vSettings,notes:vNotes}[r]||vHome;m.innerHTML=v();buildNav(r);animate();const sf=$('#sheetRoot');if(!sf.classList.contains('on')&&!$('#lock').classList.contains('on'))void 0}
window.addEventListener('hashchange',()=>{closeSheet();render();window.scrollTo(0,0)});
function showOb(){if(S.onboarded)return;ACT._act='';const acts=[['Atelier Mode','🧵','Couture, retouches, tenues'],['Beauty Gestion','💄','Salon, soins, produits'],['Cabine Plus','🖨️','Cabine, services, saisie'],['Resto Rapide','🍲','Plats, boissons, livraison'],['Ma Boutique','🛍️','Vente d’articles variés']];
 $('#ob').innerHTML=`<div class="in"><div class="brand" style="display:flex;margin-bottom:26px"><div class="lg">${ic('book')}</div><span>Cahier Malin</span></div><h1 style="font-size:34px;letter-spacing:-.04em;line-height:1.1;margin:0 0 8px">Bienvenue.<br>On configure ?</h1><p class="mut">Deux informations suffisent. Tout se modifie ensuite dans les paramètres.</p><label class="inp"><span>Nom de votre boutique (facultatif)</span><input id="obn" placeholder="Ex. Chez Aïcha"></label><div class="inp"><span>Votre activité</span></div><div class="acts-g">${acts.map(a=>`<button class="act-o" data-act="act" data-v="${a[0]}"><span class="e">${a[1]}</span><span><b>${a[0]}</b><small>${a[2]}</small></span></button>`).join('')}</div><button class="btn full" data-act="obGo" style="margin-top:22px">Commencer</button><button class="btn ghost full" data-act="demo" style="margin-top:10px">Essayer avec des exemples</button></div>`;$('#ob').classList.add('on')}
function boot(){applyTheme();matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(UI.theme==='auto'){applyTheme();render()}});
 $('#fab').innerHTML=`<div class="menu"><button data-act="restockPick">${ic('refill')}Réappro</button><button data-act="newInv">${ic('file')}Facture</button><button data-act="newExp">${ic('wallet')}Dépense</button><button data-act="newSale">${ic('bag')}Vente</button></div><button data-act="fab" aria-label="Actions rapides">${ic('plus')}</button>`;
 $('#app').classList.add('on');render();
 const it=$('#intro'),R=Math.hypot(innerWidth,innerHeight)/2*1.1;setTimeout(()=>{const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/900),e=k*k*(3-2*k),m=e*R;const g=`radial-gradient(circle at 50% 50%,transparent ${m}px,#000 ${m+1}px)`;it.style.webkitMaskImage=g;it.style.maskImage=g;if(k<1)requestAnimationFrame(s);else{it.remove();if(S.prefs.pin)showLock();showOb()}})(t0)},1300);
 setInterval(()=>{const c=$('[data-clock]');if(c)c.textContent=hm(Date.now())},1000);
 let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(S.prefs.pin&&hid&&Date.now()-hid>6e4)showLock()})}
