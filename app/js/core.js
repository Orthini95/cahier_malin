/* Cahier Malin — noyau : données, calculs, graphiques, utilitaires */
/* ===== Cahier Malin V2 — noyau + graphiques ===== */
const LS=window.CM_DEMO?'cm2-demo':'cm2';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=n=>Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,'\u00a0')+'\u00a0F';
const N=n=>Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,'\u00a0');
const pad=(n,l=2)=>String(n).padStart(l,'0');
const uid=()=>Math.random().toString(36).slice(2,9);
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'],JO=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const D0=ts=>{const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime()};
const hm=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dlab=ts=>{const t=D0(Date.now()),d=D0(ts);if(d===t)return'Aujourd’hui';if(d===t-864e5)return'Hier';const x=new Date(ts);return JO[x.getDay()]+' '+x.getDate()+' '+MO[x.getMonth()]};
const dshort=ts=>{const x=new Date(ts);return JO[x.getDay()].slice(0,3)+'. '+x.getDate()};
const fdt=ts=>{const x=new Date(ts);return x.getDate()+' '+MO[x.getMonth()]+' '+x.getFullYear()+' à '+hm(ts)};
const toLocalInput=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const AVC=['#C8F03C','#FFD9A8','#BFE8D4','#CFE6F0','#F7D4CC','#E6DDF7'];
const avc=s=>AVC[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length];
const ini=s=>(String(s).trim()[0]||'?').toUpperCase();

/* icônes */
const IC={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',bag:'<path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',box:'<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5L12 12l9-4.5M12 12v9"/>',wallet:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M3 10V7a2 2 0 0 1 2-2h12v2"/><circle cx="16.5" cy="13.5" r="1.2"/>',chart:'<path d="M4 20h16"/><path d="M7 20v-7M12 20V5M17 20v-10"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',file:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',refill:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',down:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',up:'<path d="M12 16V5M7 9l5-5 5 5M4 20h16"/>',print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',tup:'<path d="M7 17L17 7M9 7h8v8"/>',tdn:'<path d="M7 7l10 10M17 9v8H9"/>',book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h4"/>',store:'<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-6h4v6"/>',edit:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'};
Object.assign(IC,{notes:'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',star:'<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.7l6.2-.9z"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.2 1 2.1h5c0-.9.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',stamp:'<path d="M8 14h8a3 3 0 0 0 0-6h-1a3 3 0 1 0-6 0H8a3 3 0 0 0 0 6zM5 18h14v3H5z"/>'});
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;

/* ===== état ===== */
const def=()=>({v:2,shop:{name:'',act:'',phone:'',addr:'',logo:'',sign:'',stamp:''},prefs:{theme:'auto',pin:'',low:5,canals:['Boutique','WhatsApp','Facebook','Instagram','TikTok'],cats:['Loyer','Transport','Emballage','Communication','Salaire','Autre'],pay:['Espèces','MTN MoMo','Moov Money','Autre'],invPrefix:'FAC',invNote:'Merci pour votre confiance !'},seq:{vte:0,dep:0,fac:{}},articles:[],sales:[],exps:[],moves:[],clients:[],notes:[],goals:{period:'month',sales:0,ca:0},closes:{},fonds:{},onboarded:false});
const SHARE0={global:true,clients:false,expenses:false};
function fixShop(r){const d=def();return Object.assign(d,r,{prefs:Object.assign(d.prefs,r.prefs||{}),shop:Object.assign(d.shop,r.shop||{}),seq:Object.assign(d.seq,r.seq||{}),clients:r.clients||[],notes:r.notes||[],goals:r.goals||d.goals})}
function loadRoot(){try{const r=JSON.parse(localStorage.getItem(LS));if(r&&r.v===3&&r.shops&&r.order&&r.shops[r.cur])return r;if(r&&r.v===2){const id=uid();return{v:3,cur:id,order:[id],ui:{theme:(r.prefs&&r.prefs.theme)||'auto',accent:'foret'},share:Object.assign({},SHARE0),shops:{[id]:r}}}}catch(e){}const id=uid();return{v:3,cur:id,order:[id],ui:{theme:'auto',accent:'foret'},share:Object.assign({},SHARE0),shops:{[id]:def()}}}
let ROOT=loadRoot();ROOT.share=Object.assign({},SHARE0,ROOT.share);ROOT.ui=Object.assign({theme:'auto',accent:'foret'},ROOT.ui);ROOT.order.forEach(id=>{ROOT.shops[id]=fixShop(ROOT.shops[id])});
let UI=ROOT.ui,S=ROOT.shops[ROOT.cur];
function save(){ROOT.shops[ROOT.cur]=S;try{localStorage.setItem(LS,JSON.stringify(ROOT))}catch(e){toast('Stockage plein : exportez vos données.',1)}}
const art=id=>S.articles.find(a=>a.id===id);
const paidOf=s=>sum(s.payments,p=>p.amount);
const balOf=s=>s.void?0:Math.max(0,s.total-paidOf(s));
const live=()=>S.sales.filter(s=>!s.void);
const unit=()=>S.shop.act==='Resto Rapide'?{s:'plat',p:'plats',A:'Plats'}:{s:'article',p:'articles',A:'Articles'};

/* ===== statistiques ===== */
function range(p){const t=D0(Date.now()),n=p==='day'?1:p==='week'?7:30,from=t-(n-1)*864e5;return{from,to:t+864e5,n,pf:from-n*864e5}}
function stats(from,to){const sl=live().filter(s=>s.ts>=from&&s.ts<to),ex=S.exps.filter(e=>e.ts>=from&&e.ts<to);
 const rev=sum(sl,s=>s.total),cost=sum(sl,s=>s.cost),expT=sum(ex,e=>e.amount);
 const enc=sum(live(),s=>sum(s.payments.filter(p=>p.ts>=from&&p.ts<to),p=>p.amount));
 return{sl,ex,rev,cost,gross:rev-cost,expT,net:rev-cost-expT,n:sl.length,enc}}
function byDay(from,n){const out=[];for(let i=0;i<n;i++){const a=from+i*864e5,s=stats(a,a+864e5);out.push({ts:a,rev:s.rev,n:s.n,gross:s.gross,exp:s.expT,net:s.net})}return out}
const debts=()=>live().filter(s=>balOf(s)>0);
function cashExpected(day){const a=day,b=a+864e5,fond=+S.fonds[a]||0;
 const inc=sum(live(),s=>sum(s.payments.filter(p=>p.ts>=a&&p.ts<b&&p.method==='Espèces'),p=>p.amount));
 const ex=sum(S.exps.filter(e=>e.ts>=a&&e.ts<b&&e.from==='caisse'),e=>e.amount);
 const pu=sum(S.moves.filter(m=>m.type==='in'&&m.cost&&m.from==='caisse'&&m.ts>=a&&m.ts<b),m=>m.cost);
 return{fond,inc,ex,pu,exp:fond+inc-ex-pu}}

/* ===== utilitaires UI ===== */
function toast(m,err,act){const d=document.createElement('div');d.className='toast'+(err?' err':'');d.innerHTML='<span>'+esc(m)+'</span>'+(act?'<button>'+esc(act.l)+'</button>':'');if(act)d.querySelector('button').onclick=()=>{act.f();d.remove()};$('#toasts').append(d);setTimeout(()=>d.remove(),act?5200:2800)}
function download(name,text,mime){try{if(window.CMNative&&CMNative.isNative()){CMNative.save(name,text,mime);return}const b=new Blob([text],{type:mime||'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},500);toast('Fichier « '+name+' » prêt.')}catch(e){toast('Téléchargement impossible ici.',1)}}
/* Ouvre un lien externe (WhatsApp, site…) : navigateur intégré sur Android, nouvel onglet sur le web */
function openExt(url){if(window.CMNative&&CMNative.isNative())CMNative.open(url);else window.open(url,'_blank','noopener')}
function waLink(phone,text){const raw=String(phone||'').trim();let d=raw.replace(/\D/g,'');if(d&&!/^(\+|00)/.test(raw)){if(d.startsWith('229')&&d.length>=11)d=d.slice(3);if(d.length===8)d='01'+d;d='229'+d}else d=d.replace(/^00/,'');return'https://wa.me/'+d+'?text='+encodeURIComponent(text)}
function countUp(el){const to=+el.dataset.count,f=el.dataset.f==='F'?F:N,t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent=f(to*e);if(k<1)requestAnimationFrame(s)})(t0)}
function animate(){const p=$('.page');if(!p)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('go');$$('[data-w]',p).forEach(i=>i.style.width=i.dataset.w+'%');$$('.spark i[data-h]',p).forEach(i=>i.style.height=i.dataset.h+'%');$$('[data-count]',p).forEach(countUp)}))}

/* ===== graphiques (SVG) ===== */
const nice=m=>{if(m<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(m))),r=m/p;return(r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*p};
const kf=v=>v>=1e6?(Math.round(v/1e5)/10+'M').replace('.',','):v>=1000?(Math.round(v/100)/10+'k').replace('.',','):String(Math.round(v));
function bars(data,o={}){const W=320,H=156,L=34,B=22,T=8,n=data.length,mx=Math.max(1,...data.map(d=>d.v)),top=nice(mx),sl=(W-L-4)/n,bw=Math.min(26,sl*.58),hot=o.hot!=null?o.hot:(mx>0?data.findIndex(d=>d.v===mx):-1),step=Math.ceil(n/8);let g='';
 for(let i=0;i<=3;i++){const y=T+(H-T-B)*(1-i/3);g+=`<line class="gl" x1="${L}" x2="${W}" y1="${y}" y2="${y}"/><text x="${L-6}" y="${y+3}" text-anchor="end">${kf(top*i/3)}</text>`}
 data.forEach((d,i)=>{const h=(H-T-B)*d.v/top,x=L+i*sl+(sl-bw)/2,y=H-B-h;g+=`<g class="bg" data-tip="${esc(d.t)}"><rect class="bgx" x="${L+i*sl}" y="${T}" width="${sl}" height="${H-T-B}"/><rect class="bx ${i===hot?'a':'b'}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(d.v>0?3:0,h).toFixed(1)}" rx="${Math.min(7,bw/2).toFixed(1)}" style="--d:${(i*.03).toFixed(2)}s"/></g>`;if(i%step===0)g+=`<text x="${(L+i*sl+sl/2).toFixed(1)}" y="${H-6}" text-anchor="middle">${esc(d.l)}</text>`});
 return`<svg class="svgc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'Graphique en barres')}">${g}</svg>`}
function lineC(data,o={}){const W=320,H=156,L=38,B=22,T=10,n=data.length,vals=data.map(d=>d.v);let mn=Math.min(0,...vals),mx=Math.max(0,...vals);if(mx===mn)mx=mn+1;
 const sy=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn)),sx=i=>L+(W-L-10)*i/Math.max(1,n-1);let g='';
 for(let i=0;i<=3;i++){const v=mn+(mx-mn)*i/3,y=sy(v);g+=`<line class="gl" x1="${L}" x2="${W}" y1="${y}" y2="${y}"/><text x="${L-6}" y="${y+3}" text-anchor="end">${(v<0?'-':'')+kf(Math.abs(v))}</text>`}
 let d='';data.forEach((p,i)=>{const x=sx(i),y=sy(p.v);if(!i)d+=`M${x.toFixed(1)} ${y.toFixed(1)}`;else{const px=sx(i-1),py=sy(data[i-1].v),mx2=(px+x)/2;d+=` C${mx2.toFixed(1)} ${py.toFixed(1)} ${mx2.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`}});
 const area=d+` L${sx(n-1).toFixed(1)} ${H-B} L${sx(0).toFixed(1)} ${H-B}Z`;
 g+=`<path class="ar" d="${area}"/><path class="ln" pathLength="1" d="${d}"/>`;
 const step=Math.ceil(n/6);data.forEach((p,i)=>{const x=sx(i);g+=`<g class="bg" data-tip="${esc(p.t)}"><rect class="bgx" x="${(x-(W-L)/n/2).toFixed(1)}" y="${T}" width="${((W-L)/n).toFixed(1)}" height="${H-T-B}"/></g>`;if(i%step===0)g+=`<text x="${x.toFixed(1)}" y="${H-6}" text-anchor="middle">${esc(p.l)}</text>`});
 g+=`<circle class="pt" cx="${sx(n-1).toFixed(1)}" cy="${sy(vals[n-1]).toFixed(1)}" r="4.5"/>`;
 return`<svg class="svgc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'Courbe')}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c3);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--c3);stop-opacity:0"/></linearGradient></defs>${g}</svg>`}
const PAL=['var(--c1)','var(--c2)','var(--c3)','var(--c5)','var(--c6)','var(--c4)'];
function donut(items,centerTop,centerSub){const tot=sum(items,i=>i.v)||1;let acc=0,s='',lg='';
 items.forEach((it,i)=>{const len=it.v/tot*100,c=PAL[i%PAL.length];s+=`<circle class="sg" data-i="${i}" data-tip="${esc(it.l+'|'+F(it.v)+' · '+Math.round(len)+' %')}" cx="21" cy="21" r="15.9155" transform="rotate(-90 21 21)" stroke="${c}" style="--len:${Math.max(.1,len-(items.length>1?1.2:0)).toFixed(2)};stroke-dashoffset:${(-acc).toFixed(2)};--d:${(i*.08).toFixed(2)}s"/>`;acc+=len;lg+=`<button data-i="${i}"><i style="background:${c}"></i><span>${esc(it.l)}</span><em>${Math.round(len)} %</em></button>`});
 return`<div class="dn"><svg viewBox="0 0 42 42" role="img" aria-label="Répartition"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--chip)" stroke-width="5.2"/>${s}<text x="21" y="22.6">${esc(centerTop)}</text><text class="s" x="21" y="27.4">${esc(centerSub)}</text></svg><div class="lgd">${lg}</div></div>`}
function hbars(items,money=true){const mx=Math.max(1,...items.map(i=>i.v));return'<div class="hb">'+items.map((it,i)=>`<div><div class="l"><span>${esc(it.l)}</span><span>${it.txt||(money?F(it.v):N(it.v))}</span></div><div class="bar"><i data-w="${(it.v/mx*100).toFixed(1)}" style="--d:${(i*.07).toFixed(2)}s;${it.c?'background:'+it.c:''}"></i></div></div>`).join('')+'</div>'}
