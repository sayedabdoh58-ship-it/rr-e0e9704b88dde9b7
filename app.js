(function(){
const D=window.APP_DATA, app=document.getElementById("app");
const supportedLanguageCodes=new Set(D.languages.map(l=>l.code));
const initialLanguage=(()=>{
 const saved=localStorage.getItem("lang");
 if(saved&&supportedLanguageCodes.has(saved))return saved;
 const phoneLanguage=String(navigator.language||"").toLowerCase().split(/[-_]/)[0];
 const hasTranslation=supportedLanguageCodes.has(phoneLanguage)&&D.reciters.some(r=>r.excerpts.some(x=>Array.isArray(x.translations[phoneLanguage])&&x.translations[phoneLanguage].length));
 return hasTranslation?phoneLanguage:"en";
})();
const S={lang:initialLanguage,t:0,timer:null,audio:null};
const el=(h)=>{const d=document.createElement("div");d.innerHTML=h.trim();return d.firstChild};
// ===== APP LOGO (placeholder mark, no text: replace this one string to swap the logo) =====
const LOGO=`<svg class="alogo" viewBox="0 0 200 200" aria-label="logo"><defs>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#e2b550"/><stop offset="1" stop-color="#9a6c1c"/></linearGradient>
<radialGradient id="core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1b5a8a"/><stop offset="1" stop-color="#0a1f3d"/></radialGradient></defs>
<circle cx="100" cy="100" r="94" fill="url(#core)" class="lg-disc"/>
<circle cx="100" cy="100" r="94" fill="none" stroke="url(#gold)" stroke-width="3.5" class="lg-ring" pathLength="100"/>
<circle cx="100" cy="100" r="86" fill="none" stroke="url(#gold)" stroke-width="1" stroke-dasharray="1 4" opacity=".7" class="lg-dots"/>
<g class="lg-spin"><rect x="46" y="46" width="108" height="108" fill="none" stroke="url(#gold)" stroke-width="2.6" class="lg-sq" pathLength="100"/><rect x="46" y="46" width="108" height="108" fill="none" stroke="url(#gold)" stroke-width="2.6" transform="rotate(45 100 100)" class="lg-sq" pathLength="100"/></g>
<g class="lg-spin2" fill="url(#gold)">${[0,45,90,135,180,225,270,315].map(d=>`<path d="M100 18l5 9-5 9-5-9z" transform="rotate(${d} 100 100)"/>`).join("")}</g>
<circle cx="100" cy="100" r="30" fill="none" stroke="url(#gold)" stroke-width="1.6" class="lg-in"/>
<g class="lg-core"><path d="M108 78a24 24 0 1 0 0 44 19 19 0 1 1 0-44z" fill="url(#gold)"/><path d="M116 92l3.2 6.6 7.2 1-5.2 5 1.3 7.2-6.5-3.5-6.5 3.5 1.3-7.2-5.2-5 7.2-1z" fill="url(#gold)" transform="translate(4 -2) scale(.9)"/></g>
</svg>`;
const themes={
 tablawi:{c:["#f3c46b","#c9772b","#4a2410"],dot:"#d9962f"},
 basit:{c:["#0a1330","#14275c","#05070f"],dot:"#14275c"},
 minshawi:{c:["#e8f3dc","#a9d3a0","#3c7a55"],dot:"#3c7a55"},
 ismail:{c:["#124e48","#0a2a2c","#05151a"],dot:"#2f9a78"},
 bahtimi:{c:["#46306e","#1c1840","#0c0a1c"],dot:"#9a6ab0"},
 fashni:{c:["#8c4032","#3a1c16","#1a0a0a"],dot:"#d98a4a"}};
function clear(){stop();app.innerHTML=""}
function top(title,back){return `<div class="top">${back?`<button class="back" data-back>‹</button>`:""}<h1>${title}</h1></div>`}
const OWN=()=>{try{return localStorage.getItem("owner")==="1"}catch(e){return false}};document.documentElement.classList.toggle("owner",OWN());
function verse(){clear();const s=el(`<div class="screen splash"><div style="font-family:AmiriQuran,serif;direction:rtl;color:#f3dc9a;font-size:30px;line-height:2.1;padding:0 26px">﴿إِنَّا أَنزَلْنَاهُ قُرْآنًا عَرَبِيًّا لَّعَلَّكُمْ تَعْقِلُونَ﴾</div><div style="color:#d6e8df;opacity:.9;font-size:15px;line-height:1.6;padding:0 30px;margin-top:8px">Indeed We have sent it down as an Arabic Quran so that you may understand.</div></div>`);
 s.onclick=live;app.append(s);
 S.timer=setTimeout(live,1800)}
function splash(){clear();const s=el(`<div class="screen splash"><div class="splogo">${LOGO}</div><h1 style="font-size:34px">${D.appName}</h1><div style="opacity:.8">${D.appNameEn}</div></div>`);
 s.onclick=verse;app.append(s);
 S.timer=setTimeout(verse,1800)} // logo animation plays, then straight into the live channel
function dur(x){const[m,s]=x.duration.split(":").map(Number);return m*60+s}
function stop(){clearInterval(S.timer);S.timer=null;window.__rrHold=true;try{(window.__AUS||[]).forEach(x=>{try{x.pause()}catch(e){}});window.__AUS=(window.__AUS||[]).filter(x=>x===S.audio||x===S.preA)}catch(e){}if(S.audio){S.audio.pause();S.audio=null}if(S.preA){try{S.preA.removeAttribute("src");S.preA.load()}catch(e){}S.preA=null}}
const ORN=`<svg viewBox="0 0 400 34" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#5a4526" stroke-width="1.6" stroke-linecap="round"><path d="M8 17H150"/><path d="M392 17H250"/><path d="M150 17c10 0 14-9 24-9 8 0 10 7 4 9-6 2-8-5-2-6"/><path d="M250 17c-10 0-14-9-24-9-8 0-10 7-4 9 6 2 8-5 2-6"/><path d="M150 17c10 0 14 9 24 9 8 0 10-7 4-9-6-2-8 5-2 6"/><path d="M250 17c-10 0-14 9-24 9-8 0-10-7-4-9 6-2 8 5 2 6"/><path d="M22 12c14 0 14 10 28 10M22 22c14 0 14-10 28-10" opacity=".7"/><path d="M378 12c-14 0-14 10-28 10M378 22c-14 0-14-10-28-10" opacity=".7"/></g><path d="M200 4l12 13-12 13-12-13z" fill="#8a6a2f" stroke="#4a3818" stroke-width="1.2"/><path d="M200 10l6 7-6 7-6-7z" fill="#f1d58a"/><circle cx="8" cy="17" r="2.5" fill="#8a6a2f"/><circle cx="392" cy="17" r="2.5" fill="#8a6a2f"/></svg>`;
const bgUrl=id=>`assets/bg_${(themes[id]?id:"basit")}.jpg`;
function stageHTML(opts){return `<div class="bg"></div><div class="vig"></div>
 <div class="hd">${opts.root?"":`<button class="back" data-back>‹</button>`}<div class="splate"><b id="sur"></b><small class="sur-en" id="sur-en"></small><small id="sub"></small></div>${opts.sched?`<button class="back sm" data-sched>🗓</button>`:`<div class="mark" title="Logo placeholder">${LOGO}</div>`}</div>
 <div class="mid"><div class="orn">${ORN}</div><div class="band"><div class="ar2" id="arv"></div></div><div class="orn flip">${ORN}</div><div class="trl" id="trv"></div></div>
 
 <div class="rplate" id="rb"></div>
 <div class="foot"><div class="note" id="note"></div><div class="lang" id="lg"></div>${opts.live?`<div class="lt"><span class="badge" id="badge"></span></div>`:""}<div class="bar"><i></i></div>${opts.live?`<button class="cta listen" id="listen">▶ ${U("listen")}</button><div class="nextup" id="nx"></div>`:""}</div>`}
function arPh(ar){
 const w=(ar||"").split(/\s+/).filter(Boolean);
 if(!w.length)return [];
 const norm=x=>x.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"");
 const WAQF=/[\u06D6-\u06DB\u06DE\u06E9]/;
 const EX=new Set(["\u0648\u062c\u0647","\u0648\u0644\u064a","\u0648\u0639\u062f","\u0648\u064a\u0644","\u0648\u0647\u0645","\u0648\u0635\u0644","\u0648\u0642\u062a","\u0648\u0644\u062f","\u0648\u0632\u0646","\u0648\u062c\u062f","\u0648\u0631\u062f","\u0648\u0635\u0641","\u0648\u0633\u0637","\u0648\u0636\u0639","\u0648\u0642\u0639","\u0648\u0642\u0641","\u0648\u0643\u0644","\u0648\u0647\u0628","\u0648\u062d\u062f","\u0648\u062a\u0631","\u0648\u062b\u0642","\u0648\u0637\u0646"]);
 const out=[];let c=0;
 for(let i2=0;i2<w.length;i2++){
  const nz=norm(w[i2]);
  const brk=i2>0&&(WAQF.test(w[i2-1])||(/^(\u0648|\u0641|\u0628\u0644|\u062b\u0645|\u0644\u0643\u0646|\u0644\u0640)/.test(nz)&&!EX.has(nz.slice(0,3))));
  if(brk&&c>0){out.push(c);c=0}
  c++;
 }
 if(c)out.push(c);
 const mm=[];out.forEach(x=>{if(x<=1&&mm.length)mm[mm.length-1]+=x;else mm.push(x)});
 return mm;
}
function engSegs(W,P){
 const E=W.length,A=P.reduce((x,y)=>x+y,0)||1;
 if(!P.length||!E)return [[0,E]];
 const CONJ=new Set(["and","but","then","for","so","or","nor","yet","indeed","verily","while","when","thus"]);
 const sc=i=>{if(i<=0||i>=E)return -9;let v=0;
  if(/[,;:.!?\u061F\u061B]$/.test(W[i-1]))v=2;
  if(CONJ.has(W[i].toLowerCase().replace(/[^a-z]/g,"")))v=Math.max(v,1);
  return v};
 const bnds=[];let cum=0;
 for(let j2=0;j2<P.length-1;j2++){
  cum+=P[j2];
  const tgt=Math.max(1,Math.min(E-1,Math.round(cum/A*E)));
  let best=tgt,bs=-99;
  for(let d=0;d<=3;d++){const cand=d?[tgt-d,tgt+d]:[tgt];
   for(const i2 of cand){if(i2<1||i2>E-1)continue;const v=sc(i2)-d*0.5;if(v>bs){bs=v;best=i2}}}
  bnds.push(best);
 }
 for(let j2=1;j2<bnds.length;j2++)if(bnds[j2]<=bnds[j2-1])bnds[j2]=bnds[j2-1]+1;
 for(let j2=bnds.length-1;j2>=0;j2--){const mx=E-(bnds.length-j2);if(bnds[j2]>mx)bnds[j2]=mx;}
 const segs=[];let s0=0;
 bnds.forEach(b=>{if(b>s0&&b<E){segs.push([s0,b]);s0=b}});
 segs.push([s0,E]);
 return segs;
}
function buildTr(t,n,txt,ar){t.textContent="";t.append(document.createTextNode(n==null?"":n+". "));
 const PRON=new Set(["him","her","them","it","us","me","you","allah","his","their","its","your","our","my","himself","herself","themselves","thee","thy","thine","thereof","therein"]);
 const FUNC=new Set(["of","to","for","from","in","with","on","by","upon","at","into","unto","over","under","about","as","that","and","or","nor","but","then","so","is","was","are","were","be","been","being","not","all","every","no","has","have","had","will","shall","may","can","who","whom","which","than","toward","towards","against","among","between","through","without","within"]);
 const BR=new Set(["through","that","and","but","then","for","in","with","of","from","to","as","when","who","whom","which","is","are","will","not","indeed","among","upon","by","or","so","thus","verily","while","if","until"]);
 const W=(txt||"").trim().split(/\s+/).filter(Boolean);
 if(!W.length){window.__trc={cum:[1],rng:[[0,1]],els:[],on:-1};return}
 const P=arPh(ar);
 const NB=[0];{let ib=false;W.forEach(w=>{const o1=ib;if(w.indexOf("[")>=0)ib=true;const br=o1||ib||!/[\p{L}\p{N}]/u.test(w);if(w.indexOf("]")>=0)ib=false;NB.push(NB[NB.length-1]+(br?0:1))})}
 const segs=engSegs(W,P);
 const ch=[];
 segs.forEach(([a,b],si)=>{const words=W.slice(a,b);if(!words.length)return;
  if(words.length<=6){ch.push({t:words.join(" ")+" ",si,w0:a,w1:b,sa:a,sb:b});return}
  let j2=0;while(j2<words.length){let e=j2+1;
   while(e<words.length){const cur=e-j2;const nw=words[e].toLowerCase().replace(/[^a-z]/g,"");if(cur>=2&&BR.has(nw))break;if(cur>=2&&nw==="the"&&/^son/i.test((words[e+1]||"").replace(/[^a-z]/gi,"")))break;if(cur>=2&&words[e-1]==="-")break;if(cur>=3&&/,$/.test(words[e-1])&&/^["\u201C]?O$/.test(words[e-2]))break;if(cur>=5)break;e++}
   ch.push({t:words.slice(j2,e).join(" ")+" ",si,w0:a+j2,w1:a+e,sa:a,sb:b});j2=e}});
 for(let z=0;z<ch.length;z++){
  const ws=ch[z].t.trim().split(/\s+/).filter(Boolean);
  let cut=-1;for(let u=0;u<ws.length-1;u++){if(/[.?!]["\u201D]?$/.test(ws[u])){cut=u+1;break}}
  if(cut>0){const o=ch[z],n2={t:ws.slice(cut).join(" ")+" ",si:o.si,w0:o.w0+cut,w1:o.w1,sa:o.sa,sb:o.sb};o.t=ws.slice(0,cut).join(" ")+" ";o.w1=o.w0+cut;ch.splice(z+1,0,n2)}
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const pw2=ch[z-1].t.trim().split(/\s+/);const lwr=pw2[pw2.length-1];const lw=lwr.toLowerCase().replace(/[^a-z]/g,"");
  const nw2=ch[z].t.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g,"");
  if(["she","he","they","we","i","you"].includes(lw)&&["said","says","say","replied","called","answered"].includes(nw2)&&!/[.,;:!?]["\u201D\u2019']?$/.test(lwr)){
   if(pw2.length===1){ch[z].t=lwr+" "+ch[z].t;ch[z].w0=ch[z-1].w0;ch.splice(z-1,1);z--}
   else{ch[z-1].t=pw2.slice(0,-1).join(" ")+" ";ch[z-1].w1-=1;ch[z].t=lwr+" "+ch[z].t;ch[z].w0-=1}}
 }
 for(let z=0;z<ch.length;z++){
  const ws2=ch[z].t.trim().split(/\s+/).filter(Boolean);let u2=-1;
  for(let u=1;u<ws2.length-1;u++){if(/^(say|said|says)[,:]?$/i.test(ws2[u])&&/^["\u201C\u2018']/.test(ws2[u+1])){u2=u;break}}
  if(u2>0){const o=ch[z],n2={t:ws2.slice(u2).join(" ")+" ",si:o.si,w0:o.w0+u2,w1:o.w1,sa:o.sa,sb:o.sb};o.t=ws2.slice(0,u2).join(" ")+" ";o.w1=o.w0+u2;ch.splice(z+1,0,n2)}
 }
 for(let z=0;z<ch.length-1;z++){
  const ws2=ch[z].t.trim().split(/\s+/).filter(Boolean);
  if(ws2.length>3||!/^(say|said|says)[,:]?$/i.test(ws2[0])||NB[ch[z].w1]-NB[ch[z].w0]>3)continue;
  if(ws2.length+ch[z+1].t.trim().split(/\s+/).length>7)continue;
  ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
 }
 for(let z=0;z<ch.length-1;z++){
  const pw3=ch[z].t.trim().split(/\s+/);const lw3=pw3[pw3.length-1];
  if(!/^(say|said|says|saying)[,:]?$/i.test(lw3))continue;
  if(pw3.length===1){ch[z+1].t=lw3+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--}
  else{ch[z].t=pw3.slice(0,-1).join(" ")+" ";ch[z].w1-=1;ch[z+1].t=lw3+" "+ch[z+1].t;ch[z+1].w0-=1}
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  if(NB[ch[z].w1]-NB[ch[z].w0]!==1)continue;
  if(!/^["\u201C\u2018']/.test(ch[z].t.trim()))continue;
  const cw=ch[z].t.trim().split(/\s+/).length+ch[z+1].t.trim().split(/\s+/).length;if(cw>7)continue;
  ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
 }
 for(let z=1;z<ch.length-1;z++){
  if(ch[z].si!==ch[z-1].si||ch[z].si!==ch[z+1].si)continue;
  if(NB[ch[z].w1]-NB[ch[z].w0]>1)continue;
  if(!/[.!?;\u061F\u061B]["\u201D]?\s*$/.test(ch[z-1].t))continue;
  if(/[.!?]["\u201D]?\s*$/.test(ch[z].t))continue;
  const cw=ch[z].t.trim().split(/\s+/).length+ch[z+1].t.trim().split(/\s+/).length;if(cw>7)continue;
  ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const fw=(ch[z].t.trim().split(/\s+/)[0]||"").toLowerCase().replace(/[^a-z\u2019']/g,"");
  const pw=(ch[z-1].t.trim().split(/\s+/).pop()||"").toLowerCase().replace(/[^a-z]/g,"");
  if(PRON.has(fw)&&FUNC.has(pw)){ch[z-1].t=ch[z-1].t.replace(/\s+$/," ")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--}
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const w1=ch[z].t.trim().split(/\s+/).filter(Boolean);
  if(w1.length!==1)continue;
  const pe=ch[z-1].t.trim();if(/[.!?\u061F\u061B]["\u201D]?$/.test(pe))continue;
  if(/^["\u201C\u201D\u2018\u2019'(]/.test(w1[0]))continue;
  ch[z-1].t=ch[z-1].t.replace(/\s+$/," ")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--;
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const nl=NB[ch[z].w1]-NB[ch[z].w0];if(nl<1||nl>2)continue;
  if(/[.!?;\u061F\u061B]["\u201D]?\s*$/.test(ch[z-1].t))continue;
  if(/^["\u201C\u201D\u2018\u2019'(]/.test(ch[z].t.trim()))continue;
  const cw=ch[z-1].t.trim().split(/\s+/).filter(Boolean).length+ch[z].t.trim().split(/\s+/).filter(Boolean).length;if(cw>7)continue;
  ch[z-1].t=ch[z-1].t.replace(/\s+$/," ")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--;
 }
 for(let z=0;z<ch.length&&ch.length>1;z++){
  if(/[\p{L}\p{N}]/u.test(ch[z].t)&&NB[ch[z].w1]-NB[ch[z].w0]>0)continue;
  if(z>0){ch[z-1].t=ch[z-1].t.replace(/\s+$/,"")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--}
  else{ch[1].t=ch[0].t.trim()+ch[1].t;ch[1].w0=ch[0].w0;ch.splice(0,1);z--}
 }
 for(let z=0;z<ch.length-1;z++){
  const pw3=ch[z].t.trim().split(/\s+/);const lw3=pw3[pw3.length-1];
  if(!/^(say|said|says|saying)[,:]?$/i.test(lw3))continue;
  if(pw3.length===1){ch[z+1].t=lw3+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--}
  else{ch[z].t=pw3.slice(0,-1).join(" ")+" ";ch[z].w1-=1;ch[z+1].t=lw3+" "+ch[z+1].t;ch[z+1].w0-=1}
 }
 for(let z=0;z<ch.length;z++){
  const ws2=ch[z].t.trim().split(/\s+/).filter(Boolean);let u2=-1;
  for(let u=1;u<ws2.length-1;u++){if(/^(say|said|says)[,:]?$/i.test(ws2[u])&&/^["\u201C\u2018']/.test(ws2[u+1])){u2=u;break}}
  if(u2>0){const o=ch[z],n2={t:ws2.slice(u2).join(" ")+" ",si:o.si,w0:o.w0+u2,w1:o.w1,sa:o.sa,sb:o.sb};o.t=ws2.slice(0,u2).join(" ")+" ";o.w1=o.w0+u2;ch.splice(z+1,0,n2)}
 }
 for(let z=0;z<ch.length-1;z++){
  const ws2=ch[z].t.trim().split(/\s+/).filter(Boolean);
  if(ws2.length>3||!/^(say|said|says)[,:]?$/i.test(ws2[0])||NB[ch[z].w1]-NB[ch[z].w0]>3)continue;
  if(ws2.length+ch[z+1].t.trim().split(/\s+/).length>7)continue;
  ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
 }
 for(let z=0;z<ch.length-1;z++){
  const ws3=ch[z].t.trim().split(/\s+/).filter(Boolean);const n3=ws3.length;
  if(n3>2&&ws3[n3-2].toLowerCase()==="the"&&/^son/i.test(ws3[n3-1])){
   ch[z].t=ws3.slice(0,n3-2).join(" ")+" ";ch[z].w1-=2;ch[z+1].t=ws3.slice(n3-2).join(" ")+" "+ch[z+1].t;ch[z+1].w0-=2}
 }
 for(let z=0;z<ch.length;z++){
  const ws3=ch[z].t.trim().split(/\s+/).filter(Boolean);let c3=-1;
  for(let u=2;u<ws3.length;u++){if(ws3[u-1]==="-"){c3=u;break}}
  if(c3>0&&NB[ch[z].w0+c3]-NB[ch[z].w0]>0&&NB[ch[z].w1]-NB[ch[z].w0+c3]>0){const o=ch[z],n2={t:ws3.slice(c3).join(" ")+" ",si:o.si,w0:o.w0+c3,w1:o.w1,sa:o.sa,sb:o.sb};o.t=ws3.slice(0,c3).join(" ")+" ";o.w1=o.w0+c3;ch.splice(z+1,0,n2)}
 }
 for(let z=1;z<ch.length;z++){
  const t3=ch[z].t.trim();
  if(/^(is|are) (he|they|it)[!.,]?$/i.test(t3)&&ch[z-1].t.trim().split(/\s+/).length<=5){
   ch[z-1].t=ch[z-1].t.trim()+" "+t3+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--}
 }
 for(let z=0;z<ch.length&&ch.length>1;z++){
  if(NB[ch[z].w1]-NB[ch[z].w0]>0)continue;
  if(z>0){ch[z-1].t=ch[z-1].t.replace(/\s+$/," ")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--}
  else{ch[1].t=ch[0].t.trim()+" "+ch[1].t;ch[1].w0=ch[0].w0;ch.splice(0,1);z--}
 }
 for(let z=0;z<ch.length-1;z++){
  const a3=ch[z].t.trim().split(/\s+/),b3=ch[z+1].t.trim().split(/\s+/);
  if(a3.length>=2&&/^word$/i.test(a3[a3.length-1])&&b3.length>2&&/^of$/i.test(b3[0])&&/^truth/i.test(b3[1])){
   ch[z].t=a3.join(" ")+" "+b3.slice(0,2).join(" ")+" ";ch[z].w1+=2;ch[z+1].t=b3.slice(2).join(" ")+" ";ch[z+1].w0+=2}
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  const a3=ch[z].t.trim().split(/\s+/);
  if(a3.length===1&&/^(and|but|so|then|or)$/i.test(a3[0])){ch[z+1].t=a3[0]+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;continue}
  if(a3.length>=4&&/^(for|to|with|upon|from)$/i.test(a3[a3.length-2])&&/^(us|them|him|her|me|you)[,;]?$/i.test(a3[a3.length-1])&&!/[.?!]["\u201D]?$/.test(a3[a3.length-1])){
   ch[z].t=a3.slice(0,-2).join(" ")+" ";ch[z].w1-=2;ch[z+1].t=a3.slice(-2).join(" ")+" "+ch[z+1].t;ch[z+1].w0-=2}
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const b3=ch[z].t.trim().split(/\s+/),pv=ch[z-1].t.trim().split(/\s+/);
  if(b3.length<3||!/^(awake|asleep|alive|dead|aware|afraid|ready|present|absent|patient|grateful|truthful|sincere|steadfast|humbled|oblivious|heedless|disbelievers|believers),?$/i.test(b3[0]))continue;
  if(/[,.;:?!\u2014-]["\u201D]?$/.test(pv[pv.length-1])||/^\[/.test(b3[0]))continue;
  ch[z-1].t=pv.join(" ")+" "+b3[0]+" ";ch[z-1].w1+=1;ch[z].t=b3.slice(1).join(" ")+" ";ch[z].w0+=1;
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  const a3=ch[z].t.trim().split(/\s+/),b3=ch[z+1].t.trim().split(/\s+/);
  if(a3.length!==1||!/^(they|she|he|we|i|you)$/i.test(a3[0])||!/^(said|say|says)[,:]?$/i.test(b3[0]))continue;
  if(b3.length<3){ch[z].t=a3[0]+" "+b3.join(" ")+" ";ch[z].w1=ch[z+1].w1;ch.splice(z+1,1);continue}
  ch[z].t=a3[0]+" "+b3[0]+" ";ch[z].w1+=1;ch[z+1].t=b3.slice(1).join(" ")+" ";ch[z+1].w0+=1;
 }
 for(let z=0;z<ch.length-1;z++){
  const a3=ch[z].t.trim().split(/\s+/);
  let n=0;
  if(a3.length>=3&&/^(say|said|says)[,:]?$/i.test(a3[a3.length-1])){n=1;while(n<a3.length-1&&(/^(and|then)$/i.test(a3[a3.length-1-n])||/^\[[^\]]*\]?,?$/.test(a3[a3.length-1-n])||/^[^\[]*\],?$/.test(a3[a3.length-1-n])))n++}
  else if(a3.length>=3&&/^about$/i.test(a3[a3.length-1]))n=1;
  else if(a3.length>=4&&/^(say|said|says)[,:]?$/i.test(ch[z+1].t.trim().split(/\s+/)[0])){while(n<a3.length-2&&(/^(and|then)$/i.test(a3[a3.length-1-n])||/^\[[^\]]*\],?$/.test(a3[a3.length-1-n])))n++}
  if(n>0&&n<a3.length){ch[z].t=a3.slice(0,a3.length-n).join(" ")+" ";ch[z].w1-=n;ch[z+1].t=a3.slice(a3.length-n).join(" ")+" "+ch[z+1].t;ch[z+1].w0-=n}
 }
 // Do not split mid-phrase: a chunk ending in a subordinator (after, before, until...) joins its clause.
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  const a3=ch[z].t.trim().split(/\s+/),b3=ch[z+1].t.trim().split(/\s+/),lw=a3[a3.length-1];
  const sub=a3.length>=2&&/^(after|before|until|since|because|unless|although|while|when|than)$/i.test(lw)&&a3.length+b3.length<=10&&!/[.?!;:]["\u201D]?$/.test(b3[0]);
  if(sub){ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--}
 }
 // Recheck sentence boundaries after the phrase-joining passes.
 for(let z=0;z<ch.length;z++){
  const ws=ch[z].t.trim().split(/\s+/);let cut=-1;
  for(let j=0;j<ws.length-1;j++){if(/[.?!]["\u201D]?$/.test(ws[j])){cut=j+1;break}}
  if(cut>0){const o=ch[z];ch.splice(z+1,0,{...o,t:ws.slice(cut).join(" ")+" ",w0:o.w0+cut});o.t=ws.slice(0,cut).join(" ")+" ";o.w1=o.w0+cut}
 }
 // Clause breaks (; :) inside a chunk: words after the break belong to the next phrase and must not light early.
 for(let z=0;z<ch.length;z++){
  const ws=ch[z].t.trim().split(/\s+/);let cut=-1;
  for(let j=0;j<ws.length-1;j++){if(/[;:]["\u201D]?$/.test(ws[j])){cut=j+1;break}}
  if(cut<=0)continue;
  const o=ch[z],tail=ws.slice(cut),nx=ch[z+1];
  if(tail.length<=2&&nx&&nx.si===o.si){nx.t=tail.join(" ")+" "+nx.t;nx.w0=o.w1-tail.length;o.t=ws.slice(0,cut).join(" ")+" ";o.w1=o.w1-tail.length}
  else{ch.splice(z+1,0,{...o,t:tail.join(" ")+" ",w0:o.w0+cut});o.t=ws.slice(0,cut).join(" ")+" ";o.w1=o.w0+cut}
 }
 for(let z=0;z<ch.length-1;z++){
  if(/^(He|She|They|We|I|You)$/i.test(ch[z].t.trim())&&/^(said|say|says)[,:]?\s/i.test(ch[z+1].t.trim())){
   ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
  }
 }
 for(let z=0;z<ch.length-1;z++){if(/^then indeed,/i.test(ch[z].t.trim())){let y=z,tx=ch[z].t;while(y+1<ch.length&&!/[.!?]["\u201D]?\s*$/.test(tx)&&y-z<4){y++;tx+=ch[y].t}if(y>z&&/free of need/i.test(tx)&&/[.!?]["\u201D]?\s*$/.test(tx)&&tx.trim().split(/\s+/).length<=12){ch[z]={t:tx,si:ch[z].si,w0:ch[z].w0,w1:ch[y].w1,sa:ch[z].sa,sb:ch[y].sb};ch.splice(z+1,y-z)}}}
 // --- Meaning-boundary repair: no chunk may end mid-phrase or straddle a sentence break ---
 const cw2=str=>str.split(/\s+/).filter(x=>x&&!/\[[^\]]*\]/.test(x));
 const lcw=str=>{const c=cw2(str.trim());return c.length?c[c.length-1].toLowerCase().replace(/[^a-z']/g,""):""};
 const BADEND=new Set(["of","in","on","at","to","for","with","from","by","upon","into","over","under","about","through","between","among","unto","toward","towards","against","without","within","like","and","or","but","nor","so","yet","as","if","than","that","which","who","whom","whose","what","whatever","when","where","why","how","while","because","although","though","since","unless","until","before","after","whether","is","are","was","were","be","been","being","has","have","had","do","does","did","will","would","shall","should","can","could","may","might","must","the","a","an","this","these","those","his","her","its","their","our","your","my","no","every","all","any","some","such","not","indeed","also","very","just","then","there","here","he","she","it","they","we","you","i"]);
 for(let z=0;z<ch.length;z++){
  const ws=ch[z].t.trim().split(/\s+/).filter(Boolean);let cut=-1;
  for(let u=2;u<ws.length;u++){if(/,$/.test(ws[u-1])&&/^[A-Z]/.test(ws[u])&&!/^(O|Allah)$/.test(ws[u].replace(/[^A-Za-z]/g,""))&&cw2(ws.slice(0,u).join(" ")).length>=2){cut=u;break}}
  if(cut>0){const o=ch[z],n2={t:ws.slice(cut).join(" ")+" ",si:o.si,w0:o.w0+cut,w1:o.w1,sa:o.sa,sb:o.sb};o.t=ws.slice(0,cut).join(" ")+" ";o.w1=o.w0+cut;ch.splice(z+1,0,n2)}
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  const t0=ch[z].t.trim();if(/[.?!,;:]["\u201D]?\s*$/.test(t0))continue;
  if(!BADEND.has(lcw(t0)))continue;
  const aN=cw2(t0).length,bN=cw2(ch[z+1].t).length;if(!aN||!bN)continue;
  if(aN+bN<=9){ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--}
  else if(aN>=2){const ws=ch[z].t.trim().split(/\s+/);ch[z].t=ws.slice(0,-1).join(" ")+" ";ch[z].w1-=1;ch[z+1].t=ws[ws.length-1]+" "+ch[z+1].t;ch[z+1].w0-=1;z--}
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z].si!==ch[z+1].si)continue;
  const t0=ch[z].t.trim();const aN=cw2(t0).length;
  if(!aN||aN>4||/[.?!,;:]["\u201D]?\s*$/.test(t0))continue;
  const nx=ch[z+1].t.trim();const bN=cw2(nx).length;
  if(!bN||aN+bN>9)continue;
  if(/[.!?;:]["\u201D]?/.test(nx.replace(/[.!?;:'"\u201D\u201C,\s]+$/,"")))continue;
  ch[z+1].t=ch[z].t.trim()+" "+ch[z+1].t;ch[z+1].w0=ch[z].w0;ch.splice(z,1);z--;
 }
 for(let z=1;z<ch.length;z++){
  if(ch[z].si!==ch[z-1].si)continue;
  const t0=ch[z].t.trim();if(!/,$/.test(t0))continue;
  const aN=cw2(t0.replace(/,$/,"")).length;if(!aN||aN>4)continue;
  if(/[.?!:;]["\u201D]?$/.test(ch[z-1].t.trim()))continue;
  ch[z-1].t=ch[z-1].t.replace(/\s+$/," ")+ch[z].t.trim()+" ";ch[z-1].w1=ch[z].w1;ch.splice(z,1);z--;
 }
 for(let z=0;z<ch.length-1;z++){
  if(ch[z+1].si<=ch[z].si)continue;
  const t0=ch[z].t.trim();if(/[.?!,;:]["\u201D]?\s*$/.test(t0))continue;
  const aN=cw2(t0).length,bN=cw2(ch[z+1].t).length;if(!aN||!bN)continue;
  const dang=BADEND.has(lcw(t0));
  if(!dang&&aN>4)continue;
  if(/^["\u201C\u2018'(]/.test(ch[z+1].t.trim()))continue;
  if(aN+bN<=9){const nx=ch[z+1];nx.t=ch[z].t.trim()+" "+nx.t;nx.w0=ch[z].w0;ch.splice(z,1);z--}
  else if(dang&&aN>=2){const ws=ch[z].t.trim().split(/\s+/);ch[z].t=ws.slice(0,-1).join(" ")+" ";ch[z].w1-=1;ch[z+1].t=ws[ws.length-1]+" "+ch[z+1].t;ch[z+1].w0-=1;z--}
 }
 const A=P.reduce((x,y)=>x+y,0)||1;
 const pcum=[];let c0=0;P.forEach(p=>{c0+=p;pcum.push(c0)});
 const rngOf=()=>ch.map(o=>{const s0=o.si?pcum[o.si-1]:0,s1=pcum[o.si]||A;
  const segA=Math.max(1,s1-s0),segW=Math.max(1,NB[o.sb]-NB[o.sa]);
  const f0=(s0+segA*(NB[o.w0]-NB[o.sa])/segW)/A,f1=(s0+segA*(NB[o.w1]-NB[o.sa])/segW)/A;
  return [Math.max(0,Math.min(1,f0)),Math.max(0,Math.min(1,f1))]});
 let rng=rngOf();
 // A stretched word (3 s or more) must not light the words after it: give the first Arabic word of such a chunk its own English share.
 try{const AN=window.__AN,FV=window.__AFULL;if(AN&&AN.length>=4&&FV){
  const fw=FV.split(/\s+/).filter(Boolean),aoff=window.__AOFF||0;let tt=0;const cc=[0];for(const w of fw){tt+=w.length+1;cc.push(tt)}
  const tinv=pp=>{for(let j=0;j<AN.length;j++){if(AN[j][1]>=pp-1e-6){if(j===0)return AN[0][0];const x0=AN[j-1],x1=AN[j];return x1[1]>x0[1]?x0[0]+(x1[0]-x0[0])*(pp-x0[1])/(x1[1]-x0[1]):x1[0]}}return AN[AN.length-1][0]};
  let did=false;
  for(let z=0;z<ch.length;z++){
   const ws=ch[z].t.trim().split(/\s+/);if(ws.length<3||ws.length!==ch[z].w1-ch[z].w0)continue;
   const a0=Math.round(rng[z][0]*A)+aoff,a1=Math.round(rng[z][1]*A)+aoff;if(a1-a0<2||a1>fw.length)continue;
   const dur=tinv(cc[a0+1]/tt)-tinv(cc[a0]/tt);if(!(dur>=5))continue;
   let sum=0;for(let j=a0;j<a1;j++)sum+=fw[j].length+1;let k=Math.max(1,Math.min(Math.ceil(ws.length/(a1-a0)),Math.round(ws.length*(fw[a0].length+1)/sum)));if(/^(and|but|so|then|for|or|nor)$/i.test(ws[0]))k=Math.max(k,2);k=Math.min(k,ws.length-1);if(k<2||ws.length-k<2||/^(of|the|a|an|to|in|on|at|for|from|by|with|and|or|but|that|we|i|he|she|it|they|you|is|are|was|be)$/i.test(ws[k-1].replace(/[^A-Za-z]/g,"")))continue;
   const o=ch[z],n2={...o,t:ws.slice(k).join(" ")+" ",w0:o.w0+k};o.t=ws.slice(0,k).join(" ")+" ";o.w1=o.w0+k;ch.splice(z+1,0,n2);rng=rngOf();did=true;
  }
 }}catch(e){}
 // A bracketed insertion [...] is one aside: a chip must never start or end inside it.
 for(let z=0;z<ch.length;z++){
  const bal=t2=>{let o=0;for(const c2 of t2){if(c2==="[")o++;else if(c2==="]")o--}return o};
  let b2=bal(ch[z].t);
  while(b2>0&&z+1<ch.length){const nx=ch[z+1];ch[z].t=ch[z].t.trim()+" "+nx.t;ch[z].w1=nx.w1;if(nx.si===ch[z].si)ch[z].sb=nx.sb;b2=bal(ch[z].t);ch.splice(z+1,1)}
  if(b2<0&&z>0){const pv=ch[z-1];pv.t=pv.t.trim()+" "+ch[z].t;pv.w1=ch[z].w1;if(ch[z].si===pv.si)pv.sb=ch[z].sb;ch.splice(z,1);z=Math.max(-1,z-2)}
 }
 let tot=0,BRO=false;const cum=[],els=[];
 ch.forEach(o=>{
  const parts=[];{let cur="",cb=BRO;for(const chx of o.t){if(chx==="["&&!cb){if(cur)parts.push([cur,cb]);cur="[";cb=true}else if(chx==="]"&&cb){cur+="]";parts.push([cur,true]);cur="";cb=false}else cur+=chx}if(cur)parts.push([cur,cb]);BRO=cb}
  parts.forEach((pc,pi)=>{if(pi>0&&!pc[1]&&parts[pi-1][1]&&!/[\p{L}\p{N}]/u.test(pc[0]))pc[1]=true});
  const arr=[];
  parts.forEach(pc=>{const e=document.createElement("span");e.className="ph";e.textContent=pc[0];if(pc[1])e.dataset.br="1";t.append(e);arr.push(e)});
  tot+=NB[o.w1]-NB[o.w0];
  cum.push(tot);els.push(arr);
 });
 const nz1_unused=(ar||"").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[\u0671\u0622\u0623\u0625]/g,"\u0627").replace(/[^\u0621-\u064A]/g,"");
 window.__trc={cum:cum.map(v=>v/(tot||1)),rng:rng,els:els,on:-1,nohl:(W.length<=6||ch.length<=1)}}
function hl(c,tp,i){if(i===-100)return;const R=window.__trc;if(!R||(!window.__CH&&(!R.els.length||R.nohl)))return;const cu=c.x.cues;let k=-1;for(let j2=0;j2<cu.length;j2++){if(tp>=cu[j2][0])k=j2;else break}if(k<0||cu[k][1]!==i)return;const sp=c.x.span&&c.x.span[k],a=sp?sp[0]:cu[k][0],b=sp?sp[1]:(cu[k+1]?cu[k+1][0]:a+10),T=tp-0.35,an=c.x.anc&&c.x.anc[k];const vt=(i===-101?((D.bsm&&D.bsm.ar)||""):((c.x.arabic&&c.x.arabic[i])||""));const ww=vt.split(/\s+/);const nw=ww.length;let p;if(an&&an.length>=2){let m=-1;for(let j=0;j<an.length;j++){if(T>=an[j][0])m=j;else break}p=m<0?0:(an[m-(m&1)][1]+((an[m-(m&1)+1]||an[m-(m&1)])[1]))/2;p=Math.max(0,Math.min(1,p));}else p=Math.max(0,Math.min(1,(T-a)/Math.max(b-a,1)));let wi=-1,pw=p,wfr=0;if(nw>1){let tt=0;const cc=[];for(const x of ww){tt+=x.length+1;cc.push(tt)}const tg=p*tt;wi=0;while(wi<cc.length-1&&cc[wi]<tg)wi++;{const st=wi?cc[wi-1]:0;wfr=Math.max(0,Math.min(1,(tg-st)/Math.max(1,cc[wi]-st)))}pw=Math.min(1,(wi+1)/nw)}try{window.__chTick&&window.__chTick(i,wi)}catch(e){}if(!R.els.length||R.nohl)return;let q=-1;try{const TM=c.x.trmap&&c.x.trmap[i];if(TM&&wi>=0){const qq=TM[wi];if(qq!=null)q=qq}}catch(e){}
 if(q<0&&R.rng&&R.rng.length){let off=0;const wwv=vt.split(/\s+/).filter(Boolean);if(wwv.length>4&&wwv[0].replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,"").indexOf("\u0628\u0633\u0645")===0)off=4;const nn=Math.max(1,wwv.length-off);const wf=Math.max(0,Math.min(1,(wi-off+wfr)/nn));q=0;for(let i2=0;i2<R.rng.length;i2++){if(wf>=R.rng[i2][0]-1e-6)q=i2;else break}}
 if(q<0){if(!R.cc||R.cvt!==vt){let w2=vt.split(/\s+/).filter(Boolean);if(w2.length>4&&w2[0].replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,"").indexOf("\u0628\u0633\u0645")===0)w2=w2.slice(4);if(!w2.length)w2=[""];let t2=0;const c2=[];for(const w of w2){t2+=w.length+1;c2.push(t2)}R.cvt=vt;R.cc=R.cum.map(f=>{const kk=Math.max(1,Math.min(w2.length,Math.round(f*w2.length)));return (c2[kk-1]||t2)/t2})}q=0;while(q<R.cc.length-1&&p>R.cc[q])q++;}if(q>=R.els.length)q=R.els.length-1;if(R.on>=0&&q>R.on+1&&tp>=(R.lt||0)&&tp-(R.lt||0)<0.15){q=R.on}else if(R.on>=0&&q>R.on+1&&tp>=(R.lt||0)){q=R.on+1}else if(R.on<0&&q>0){q=0}if(q!==R.on){R.lt=tp;const off=k2=>{const e=R.els[k2];(Array.isArray(e)?e:[e]).forEach(x=>x.classList.remove("on"))};const on=k2=>{const e=R.els[k2];(Array.isArray(e)?e:[e]).forEach(x=>{if(!x.dataset.br)x.classList.add("on")})};try{const tv=document.getElementById("trv");tv&&tv.querySelectorAll(".on").forEach(x=>x.classList.remove("on"))}catch(x){}R.els.forEach((_,k3)=>off(k3));on(q);R.on=q;try{window.__segUpd&&window.__segUpd()}catch(x){}try{const t0=document.getElementById("trv"),e0=Array.isArray(R.els[q])?R.els[q][0]:R.els[q];if(t0&&e0&&t0.scrollHeight>t0.clientHeight+2){const y=e0.getBoundingClientRect().top-t0.getBoundingClientRect().top+t0.scrollTop;t0.scrollTo({top:Math.max(0,y-t0.clientHeight*0.3),behavior:"smooth"})}}catch(x){}}}
function setVerse(s,ar,tr,i,v0){const a=s.querySelector("#arv"),t=s.querySelector("#trv"),midEl=s.querySelector(".mid");window.__CH=null;window.__AFULL=null;if(i===-100){if(midEl)midEl.style.visibility="hidden";try{window.__xUpd&&window.__xUpd(-1)}catch(e){}return}if(midEl)midEl.style.visibility="";if(i===-101){const B=D.bsm||{};a.textContent="";const bb=document.createElement("span");bb.className="bsm";bb.textContent=B.ar||"";a.append(bb);a.className="ar2";try{window.__xUpd&&window.__xUpd(-1)}catch(e){}buildTr(t,null,((B.tr&&(B.tr[S.lang]||B.tr.en))||""),B.ar||"");const bd=s.querySelector(".band");bd.classList.remove("pulse");void bd.offsetWidth;bd.classList.add("pulse");return}v=ar[i]||"",n=(window.__META?window.__META[i].n:(v0||1)+i),d=String(n).replace(/\d/g,x=>"٠١٢٣٤٥٦٧٨٩"[x]);a.textContent="";let bs="",rest=v;{const w=v.split(" "),nz=x=>x.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[\u0671\u0622\u0623\u0625]/g,"\u0627");if(w.length>4&&nz(w.slice(0,4).join(" "))==="\u0628\u0633\u0645 \u0627\u0644\u0644\u0647 \u0627\u0644\u0631\u062d\u0645\u0646 \u0627\u0644\u0631\u062d\u064a\u0645"){bs=w.slice(0,4).join(" ");rest=w.slice(4).join(" ")}}a.append(document.createTextNode(rest));a.className="ar2 "+(rest.length>70?"xl":rest.length>40?"l":"");const mark=document.createElement("span");mark.className="verse-mark";mark.textContent=" ﴿"+d+"﴾";a.append(mark);window.__AFULL=v;window.__AOFF=bs?4:0;try{xChunkSetup(s,a,rest,bs?4:0,mark)}catch(e){window.__CH=null}window.__nhx=false;try{const mm=window.__META&&window.__META[i];const q=mm&&String(mm.r||"").match(/:(\d+)-(\d+)$/);window.__nhx=!!(q&&(+q[2])-(+q[1])+1<=7)}catch(e){}buildTr(t,n,tr[i]||"",rest);try{xTrWin()}catch(e){}try{t.scrollTop=0}catch(e){}const c=s.querySelector("#source-credit");if(c)c.innerHTML=creditHTML();s.querySelector(".band").classList.remove("pulse");void s.querySelector(".band").offsetWidth;s.querySelector(".band").classList.add("pulse");try{window.__xUpd&&window.__xUpd(i,v0)}catch(e){}}function creditHTML(){const L=(D.languages.find(l=>l.code===S.lang)||D.languages[0]),T=(D.sources||{})[L.code]||(D.sources||{}).en;
 return T?'<div>Translation ('+L.name+'): '+T.name+'</div>':''}
function plate(r){return `<small>${U("reciter")}</small><b>${r.nameAr}</b><em>Sheikh ${r.nameEn}</em>`}

// ---------- Live channel: continuous broadcast, on Cairo wall time for every listener (no server) ----------
const q=new URLSearchParams((location.hash.split("&").slice(1)).join("&"));
const simNow=q.get("now"), simDay=q.get("day"); // test only: #live&now=12:00:10&day=20000
const t2s=t=>{const p=t.split(":").map(Number);return p[0]*3600+p[1]*60+(p[2]||0)};
const fmtT=s=>{s=((s%86400)+86400)%86400;const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")};
const fmtC=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;return(h?h+":":"")+String(m).padStart(h?2:1,"0")+":"+String(c).padStart(2,"0")};
const _t0=Date.now();
// Sayed 2026-12-03 (52489230): schedule follows Africa/Cairo wall time for everyone; DST-safe via Intl.
const _czF=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
const _czP=t=>{const p={};_czF.formatToParts(t).forEach(x=>{if(x.type!=="literal")p[x.type]=+x.value});return p};
const nowSec=()=>{if(simNow)return t2s(simNow)+(Date.now()-_t0)/1000;const t=Date.now(),p=_czP(t);return p.hour*3600+p.minute*60+p.second+(t%1000)/1000};
const dayNum=()=>{if(simDay)return +simDay;const p=_czP(Date.now());return Math.floor(Date.UTC(p.year,p.month-1,p.day)/864e5)};
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,seed){const r=rng(seed),a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Each day: reciters always rotate in the same order; each reciter's pool is reshuffled from the date.
let planCache={d:null,p:null};
/* banner: ask the native side to start the ad only after the page has fully loaded */
try{const _bn=()=>setTimeout(()=>{try{if(window.SunNet&&SunNet.bannerReady)SunNet.bannerReady()}catch(e){}},1200);if(document.readyState==="complete")_bn();else window.addEventListener("load",_bn,{once:true})}catch(e){}
/* remote config: RMT+"config.json" (cached in localStorage, bundled defaults as fallback) */
try{window.__cfg=JSON.parse(localStorage.getItem("sqcfg")||"null")}catch(e){window.__cfg=null}
try{fetch("https://sayedabdoh58-ship-it.github.io/rr-e0e9704b88dde9b7/config.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(j&&typeof j==="object"&&j.v){try{localStorage.setItem("sqcfg",JSON.stringify(j))}catch(e){}window.__cfg=j;planCache={d:null,p:null}}}).catch(()=>{}).finally(()=>{window.__cfgDone=1})}catch(e){window.__cfgDone=1}
function dayPlan(d){if(planCache.d===d)return planCache.p;
 const R=D.reciters.filter(r=>r.excerpts.length),byId={};R.forEach(r=>r.excerpts.forEach(x=>byId[x.id]={r,x}));
 // Sayed 2026-12-02: the four longest clips anchor the night window 01:00-07:00 Cairo, never back to back.
 // Fawasil: one after every three short recitations, and one after each long night recitation; never two in a row.
 const anchors=[[3600,"c08"],[9000,"c07"],[14400,"c09"],[19800,"c06"]].map(([t,id])=>({t,id}));
 const anchored=new Set(anchors.map(a=>a.id));
 const pools=R.filter(r=>!r.excerpts.some(x=>x.fasl)).map((r,ri)=>({r,list:shuffle(r.excerpts.filter(x=>!anchored.has(x.id)),d*131+ri*17+7),i:0})).filter(P=>P.list.length);
 let CF=window.__cfg;try{if(CF&&Array.isArray(CF.clips))CF.clips.forEach(c=>{if(c&&typeof c.id==="string"&&typeof c.video==="string"&&typeof c.audio==="string"&&c.sec>0&&!byId[c.id]){byId[c.id]={r:{id:c.reciterId||c.id,theme:"basit",nameAr:c.nameAr||"",nameEn:c.nameEn||""},x:{id:c.id,fasl:1,video:c.video,audio:c.audio,surahAr:c.surahAr||"",surahEn:c.surahEn||"",verses:c.verses||"",v0:0,sec:c.sec,duration:c.duration||"",cues:[[0,-100]],arabic:[],translations:{en:[]}}}}})}catch(e){CF=null}
 let faslIds=["f01","f02"];try{if(CF&&Array.isArray(CF.rotation)){const f=CF.rotation.filter(i=>typeof i==="string"&&byId[i]&&byId[i].x.fasl);if(f.length)faslIds=f}}catch(e){}
 let fi=d%faslIds.length;
 const p=[];let t=0,k=0,ai=0,shorts=0;const lastEnd={};
 const pushFasl=()=>{const {r,x}=byId[faslIds[fi%faslIds.length]];fi++;p.push({start:t,len:x.sec,r,x});t+=x.sec};
 while(t<86400){
  if(ai<anchors.length&&t>=anchors[ai].t){const {r,x}=byId[anchors[ai].id];p.push({start:t,len:x.sec,r,x});t+=x.sec;ai++;shorts=0;lastEnd[r.id]=t;pushFasl();continue}
  if(shorts>=3){pushFasl();shorts=0;continue}
  let P=null;for(let tr=0;tr<pools.length;tr++){const Q=pools[(k+tr)%pools.length];const nextA=ai<anchors.length?byId[anchors[ai].id].r.id:null;if(lastEnd[Q.r.id]!=null&&t-lastEnd[Q.r.id]<2700)continue;if(nextA&&Q.r.id===nextA&&anchors[ai].t-t<2700)continue;P=Q;k+=tr+1;break}
  if(!P){P=pools[k%pools.length];k++}
  const x=P.list[P.i%P.list.length];P.i++;p.push({start:t,len:x.sec,r:P.r,x});t+=x.sec;shorts++;lastEnd[P.r.id]=t;
 }
 for(let m=1;m<p.length;m++){if(p[m-1].x.fasl&&p[m].x.fasl){let q=m+1;while(q<p.length&&p[q].x.fasl)q++;if(q<p.length){const tmp=p[m];p[m]=p[q];p[q]=tmp}}}
 let RU=[{reciter:"ismail",clip:"f03",minGapSec:10800}];try{if(CF&&Array.isArray(CF.afterReciter))RU=CF.afterReciter.filter(u=>u&&typeof u.reciter==="string"&&byId[u.clip]&&byId[u.clip].x.fasl)}catch(e){}
 if(RU.length){const Q=[],lq=RU.map(()=>-1e9);let rq=0;for(let m=0;m<p.length;m++){Q.push(p[m]);rq+=p[m].len;if(p[m].x.fasl)continue;for(let u=0;u<RU.length;u++){const U=RU[u];if(p[m].r.id===U.reciter&&rq-lq[u]>=(+U.minGapSec||0)){const C=byId[U.clip];Q.push({start:0,len:C.x.sec,r:C.r,x:C.x});lq[u]=rq;rq+=C.x.sec;break}}}let tt=0,n2=0;while(n2<Q.length&&tt<86400){tt+=Q[n2].len;n2++}p.length=0;Q.slice(0,n2).forEach(x=>p.push(x))}
 let rt=0;for(let m=0;m<p.length;m++){p[m].start=rt;rt+=p[m].len}
 planCache={d,p};return p}
let DEMO_T=0;
// Review pin (temporary, self-expiring): cycle the newest clips in the app until the deadline, then normal rotation resumes on its own.
let REVIEW=null;try{const U2=Date.parse("2026-12-02T17:00:00+02:00");if(Date.now()<U2){const pick=id=>{let r0,x0;D.reciters.forEach(r=>r.excerpts.forEach(x=>{if(x.id===id){r0=r;x0=x}}));return r0&&x0?{r:r0,x:x0,len:x0.sec}:null};const RL=[pick("c18"),pick("f01"),pick("f02")].filter(Boolean);if(RL.length){const cum=[0];for(let k=1;k<RL.length;k++)cum[k]=cum[k-1]+RL[k-1].len;REVIEW={until:U2,L:RL,cum,tot:cum[RL.length-1]+RL[RL.length-1].len,anchor:Date.parse("2026-12-02T17:20:00+02:00"),n0:62400}}}}catch(e){}
function reviewState(n){const L=REVIEW.L,C=REVIEW.cum,tot=REVIEW.tot,el2=(Date.now()-REVIEW.anchor)/1000,cyc=Math.floor(el2/tot);let t=el2-cyc*tot,i=0;while(t>=L[i].len){t-=L[i].len;i++}
 const Lr=[];let st=REVIEW.n0+cyc*tot+C[i];for(let k=0;k<L.length;k++){const it=L[(i+k)%L.length];Lr.push({...it,start:st});st+=it.len}
 return{cur:{...Lr[0],off:t},next:{...Lr[1%L.length],wait:Lr[0].len-t},L:Lr,i:0}}
let RES=null;                                  /* restore-where-he-left (localStorage "rrses") */
const sesGet=()=>{try{const o=JSON.parse(localStorage.getItem("rrses")||"null");if(!o||typeof o.id!=="string"||typeof o.t!=="number"||typeof o.ts!=="number")return null;if(!(Date.now()-o.ts<6*3600*1000))return null;return o}catch(e){return null}};
const sesPut=(id,t,p)=>{try{if(typeof id!=="string"||!(t>0))return;localStorage.setItem("rrses",JSON.stringify({id:id,t:Math.round(t*100)/100,p:p?1:0,ts:Date.now()}))}catch(e){}};
const sesFind=id=>{try{const P=dayPlan(dayNum());for(let j=0;j<P.length;j++){if(P[j].x.id===id)return{r:P[j].r,x:P[j].x}}}catch(e){}try{let h=null;D.reciters.forEach(r=>(r.excerpts||[]).forEach(x=>{if(x.id===id)h={r:r,x:x}}));return h}catch(e){}return null};
function liveState(n,d){const _st=liveStateRaw(n,d);if(!RES||q.get('clip'))return _st;const f=sesFind(RES.id);if(!f){RES=null;return _st}const el=RES.p?(Date.now()-RES.ts)/1000:0;const off=RES.t+el;if(off>=f.x.sec-0.6){RES=null;return _st}const c={start:0,len:f.x.sec,r:f.r,x:f.x,off:off};return{cur:c,next:{start:f.x.sec,len:_st.next.len,r:_st.next.r,x:_st.next.x,wait:Math.max(1,f.x.sec-off)},L:[c],i:0}}
function liveStateRaw(n,d){const dc=q.get('clip');if(dc){let r0,x0;D.reciters.forEach(r=>r.excerpts.forEach(x=>{if(x.id===dc){r0=r;x0=x}}));if(x0){const off=x0.sec?((DEMO_T+(Date.now()-_t0)/1000)%x0.sec):0;const c={start:0,len:x0.sec,r:r0,x:x0,off};return{cur:c,next:{...c,start:x0.sec,wait:Math.max(1,x0.sec-off)},L:[c],i:0}}}if(REVIEW&&Date.now()<REVIEW.until)return reviewState(n);
 d=d==null?dayNum():d;const L=dayPlan(d);let i=L.findIndex(it=>n>=it.start&&n<it.start+it.len);if(i<0)i=L.length-1;
 const cur={...L[i],off:Math.max(0,n-L[i].start)};let nx=L[i+1];let wait;
 if(nx)wait=nx.start-n;else{nx=dayPlan(d+1)[0];wait=86400-n}
 return{cur,next:{...nx,wait},L,i}}
function schedule(){if(!OWN()){live();return}clear();const n=nowSec(),st=liveState(n);
 const s=el(`<div class="screen light">${top(U("sched"),1)}<p class="sub">${U("schedSub")}</p></div>`);
 st.L.slice(st.i,st.i+9).forEach((it,j)=>{
  s.append(el(`<div class="item"><span class="grow"><b>${fmtT(it.start)} · ${it.r.nameAr}</b><small>${it.x.surahAr} · ${it.x.verses} · ${fmtC(it.len)}</small></span>${j===0?`<span class="onair">${U("live")}</span>`:j===1?`<span class="tick">${U("next")}</span>`:""}</div>`))});
 s.querySelector("[data-back]").onclick=live;app.append(s)}
/* ===== long ayah chunks: at most 3 lines per screen, advancing with the recitation (switches one word late) ===== */
function xChunkSetup(s,a,rest,off,mark){window.__CH=null;const band=s.querySelector(".band");band.style.minHeight="";
 const W=rest.split(" ").filter(Boolean),n=W.length;if(n<8||!a.clientWidth)return;
 const cs=getComputedStyle(a),FS=26,mk=document.createElement("div");mk.className="ar2 l";mk.style.cssText="position:absolute;visibility:hidden;left:0;top:-9999px;width:"+a.clientWidth+"px;font-size:"+FS+"px;white-space:normal";(a.parentNode||s).append(mk);
 const lh=parseFloat(getComputedStyle(mk).lineHeight)||FS*2.05,MARKT=mark.textContent;
 const lines=(ws,last)=>{mk.textContent=ws.join(" ")+(last?MARKT:"");return Math.round(mk.getBoundingClientRect().height/lh)};
 if(lines(W,true)<=3){mk.remove();return}
 const WQ=/[\u06D6-\u06DB]/;
 const split=lim=>{const S=[0];let st=0;while(st<n){let e=st+1;while(e<n&&e-st<lim&&lines(W.slice(st,e+1),e+1===n)<=3)e++;
  if(e<n){let b=-1;for(let j=e-1;j>=st+Math.ceil((e-st)*.7);j--){if(WQ.test(W[j])){b=j+1;break}}if(b>st)e=b}
  st=e;if(st<n)S.push(st)}return S};
 let starts=split(1e9);const nc=starts.length,s2=split(Math.ceil(n/nc));if(s2.length===nc)starts=s2;
 const ch=starts.map((p,j)=>W.slice(p,starts[j+1]||n).join(" "));
 let hmax=0;ch.forEach((t,j)=>{mk.textContent=t+(j===ch.length-1?MARKT:"");hmax=Math.max(hmax,mk.getBoundingClientRect().height)});mk.remove();
 const pad=parseFloat(getComputedStyle(band).paddingTop)+parseFloat(getComputedStyle(band).paddingBottom);band.style.minHeight=Math.ceil(hmax+pad)+"px";band.dataset.mh=Math.ceil(hmax+pad);
 a.className="ar2 l";window.__CH={chunks:ch,starts,off,cur:-1,a,mark,nW:n};xChunkShow(0)}
function xTrWin(){const H=window.__CH,R=window.__trc;if(!H||!R||!R.rng||!R.els||R.els.length<2||R.nohl||!H.nW)return;
 const j=H.cur<0?0:H.cur,f0=H.starts[j]/H.nW,f1=(H.starts[j+1]||H.nW)/H.nW,last=j===H.chunks.length-1;
 R.els.forEach((arr,z)=>{const r=R.rng[z]||[0,1],mz=(r[0]+r[1])/2,vis=mz>=f0-1e-6&&(mz<f1-1e-6||last&&mz<=f1+1e-6);arr.forEach(e=>{e.style.display=vis?"":"none"})})}
function xChunkShow(j){const H=window.__CH;if(!H||H.cur===j)return;const fr=H.cur>=0;H.cur=j;H.a.textContent="";H.a.append(document.createTextNode(H.chunks[j]));if(j===H.chunks.length-1)H.a.append(H.mark);
 try{xTrWin()}catch(e){}
 if(fr){H.a.classList.remove("cf");void H.a.offsetWidth;H.a.classList.add("cf")}}
window.__chTick=function(i,wi){const H=window.__CH;if(!H||wi<0)return;let j=H.cur<0?0:H.cur;while(j+1<H.chunks.length&&wi>=H.off+H.starts[j+1]+1)j++;while(j>0&&wi<H.off+H.starts[j])j--;if(j!==H.cur)xChunkShow(j)};
function fit(s){const a=s.querySelector("#arv"),t=s.querySelector("#trv"),mid=s.querySelector(".mid");if(!mid)return;
 {const se=s.querySelector("#sur");if(se){se.style.fontSize="";const cw0=se.clientWidth;if(cw0>0){try{const cx=document.createElement("canvas").getContext("2d");cx.font="26px "+getComputedStyle(se).fontFamily;const w26=cx.measureText(se.textContent).width;if(w26>cw0-4){const fs=Math.max(11,Math.floor(26*(cw0-4)/w26));se.style.fontSize=fs+"px"}}catch(x){}}}}
 if(window.ResizeObserver&&!mid._ro){let lh=mid.clientHeight,lw=mid.clientWidth;mid._ro=new ResizeObserver(()=>{if(mid.clientHeight!==lh||mid.clientWidth!==lw){lh=mid.clientHeight;lw=mid.clientWidth;fit(s)}});mid._ro.observe(mid)}
 const arBase=a.classList.contains("xl")?22:a.classList.contains("l")?26:31;let af=arBase,tf=15.5;
 const bd=s.querySelector(".band"),mh=window.__CH&&bd&&+bd.dataset.mh;if(bd&&mh)bd.style.minHeight=mh+"px";
 t.classList.remove("seg");t.style.minHeight="";t.querySelectorAll(".ph.sg").forEach(e=>e.classList.remove("sg"));
 a.style.fontSize=af+"px";t.style.fontSize=tf+"px";
 const over=()=>mid.scrollHeight>mid.clientHeight+1||t.scrollHeight>t.clientHeight+1;
 let g=0;while(over()&&g++<160){const ra=af/arBase,rt=tf/15.5;
  if(tf>11&&(window.__CH||rt<=ra||af<=12))tf-=.5;
  else if(!window.__CH&&af>12)af-=1;
  else if(window.__CH&&af>16)af-=1;
  else if(tf>9)tf-=.5;
  else break;
  a.style.fontSize=af+"px";t.style.fontSize=tf+"px";if(bd&&mh)bd.style.minHeight=Math.ceil(mh*Math.min(1,af/arBase))+"px"}
 // long verse: translation too big for a readable size -> split into parts, show the part being recited
 window.__segUpd=null;const ps=[...t.querySelectorAll(".ph")];
 if(tf<13&&ps.length>1&&!window.__CH){const tot=ps.reduce((x,e)=>x+e.textContent.length,0);
  for(let n=2;n<=4;n++){let c=0;ps.forEach(e=>{const m=c+e.textContent.length/2;e.dataset.pg=Math.min(n-1,Math.floor(m/tot*n));c+=e.textContent.length});
   t.classList.add("seg");tf=15.5;af=arBase;t.style.fontSize=tf+"px";t.style.minHeight="";
   let mx=0;for(let p=0;p<n;p++){ps.forEach(e=>e.classList.toggle("sg",+e.dataset.pg!==p));mx=Math.max(mx,t.scrollHeight)}
   t.style.minHeight=mx+"px";a.style.fontSize=af+"px";if(bd&&mh)bd.style.minHeight=mh+"px";
   let g2=0;while(over()&&g2++<80){if(window.__CH?af>16:af>12)af-=1;else break;a.style.fontSize=af+"px";if(bd&&mh)bd.style.minHeight=Math.ceil(mh*Math.min(1,af/arBase))+"px"}
   if(!over())break}
  const upd=()=>{const R=window.__trc;let cp=0;try{if(R&&R.on>=0){const e=Array.isArray(R.els[R.on])?R.els[R.on][0]:R.els[R.on];if(e&&e.dataset.pg!=null)cp=+e.dataset.pg}}catch(x){}ps.forEach(e=>e.classList.toggle("sg",+e.dataset.pg!==cp))};
  window.__segUpd=upd;upd()}}
window.addEventListener("resize",()=>{const s=document.querySelector(".stage");s&&fit(s)});document.fonts&&document.fonts.ready.then(()=>{const s=document.querySelector(".stage");s&&fit(s)});
/* ===== extras: tafsir dot, extras menu, Nawawi 40, prayer banner ===== */
const XD="٠١٢٣٤٥٦٧٨٩";
const xKV=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const UL={
 ar:{langName:"العربية",lang:"اللغة",extras:"إضافات",tafUnder:"التفسير تحت الآية",taf:"تفسير الجلالين",hadith:"الأحاديث",adkHome:"أذكار الصباح والمساء",nawawi:"الأربعون النووية",hadithN:"الحديث ",prev:"السابق",next:"التالي",adkM:"أذكار الصباح",adkE:"أذكار المساء",morn:"الصباح",eve:"المساء",times:"مرة",pray:"حان الآن موعد صلاة ",prayEnd:"",reciter:"القارئ",listen:"استمع الآن · Listen",sched:"الجدول · Schedule",schedSub:"بث متواصل، يتجدد كل يوم حسب ساعة الموبايل · Continuous, new order every day",live:"● مباشر",tap:"اضغط للاستماع من اللحظة الحالية",nextUp:"التالي: ",after:"بعد "},
 en:{langName:"English",lang:"Language",extras:"Extras",tafUnder:"Tafsir under the verse",taf:"Tafsir al-Jalalayn",hadith:"Hadith",adkHome:"Morning & evening adhkar",nawawi:"Forty Hadith of an-Nawawi",hadithN:"Hadith ",prev:"Previous",next:"Next",adkM:"Morning adhkar",adkE:"Evening adhkar",morn:"Morning",eve:"Evening",times:"times",pray:"It is now time for ",prayEnd:" prayer",reciter:"Reciter",listen:"Listen now",sched:"Schedule",schedSub:"Continuous broadcast, new order every day by your phone clock",live:"● Live",tap:"Tap to listen from the current moment",nextUp:"Next: ",after:"in "}};
const PNE={fajr:"Fajr",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Isha"};
const PNT={en:PNE,fr:PNE,es:PNE,de:PNE,tr:{fajr:"Sabah",dhuhr:"Öğle",asr:"İkindi",maghrib:"Akşam",isha:"Yatsı"},id:{fajr:"Subuh",dhuhr:"Dzuhur",asr:"Ashar",maghrib:"Maghrib",isha:"Isya"},ur:{fajr:"فجر",dhuhr:"ظہر",asr:"عصر",maghrib:"مغرب",isha:"عشاء"}};
const PTL={ar:["حان الآن موعد صلاة ",""],en:["It is now time for "," prayer"],fr:["C'est l'heure de la prière de ",""],es:["Es la hora de la oración de ",""],de:["Es ist jetzt Zeit für das ","-Gebet"],tr:["Şimdi "," namazı vakti"],id:["Sekarang waktu salat ",""],ur:["ابھی "," کی نماز کا وقت ہے"]};
const XBK='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v13"/></svg>';
let ULG=(()=>{const s=xKV("ul");if(s&&UL[s])return s;const p=String(navigator.language||"").toLowerCase().split(/[-_]/)[0];return UL[p]?p:"en"})();
const U=k=>(UL[ULG]&&UL[ULG][k])||UL.en[k]||k;
const xn=n=>ULG==="ar"?String(n).replace(/\d/g,x=>XD[x]):String(n);
let CH=ULG==="ar"?"‹":"›",BKA=ULG==="ar"?"›":"‹";
const XMENU='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
// ---- prayer times (Egyptian General Authority of Survey: Fajr 19.5, Isha 17.5, Asr shadow 1) ----
function prayerTimes(date,lat,lng){const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),tan=x=>Math.tan(x*R);
 const noon=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12)-lng/15*3600000,ref=new Date(noon),u0=Date.UTC(ref.getUTCFullYear(),ref.getUTCMonth(),ref.getUTCDate());
 const d=(noon/86400000+2440587.5)-2451545,fx=(x,m)=>((x%m)+m)%m,g=fx(357.529+0.98560028*d,360),q=fx(280.459+0.98564736*d,360),L=fx(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*d;
 let RA=Math.atan2(cos(e)*sin(L),cos(L))/R/15;RA=fx(RA,24);const eqt=q/15-RA,dec=Math.asin(sin(e)*sin(L))/R,dh=12-lng/15-fx(eqt+12,24)+12;
 const T=a=>Math.acos((-sin(a)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/R/15;
 const asrA=Math.atan(1/(1+tan(Math.abs(lat-dec))))/R,AS=Math.acos((sin(asrA)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/R/15;
 const t=h=>new Date(u0+h*3600000);
 return{fajr:t(dh-T(19.5)),sunrise:t(dh-T(0.833)),dhuhr:t(dh),asr:t(dh+AS),maghrib:t(dh+T(0.833)),isha:t(dh+T(17.5))}}
const PN={fajr:"الفجر",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء"};
let PLOC=null;(function(){try{PLOC=JSON.parse(xKV("ploc")||"null")}catch(e){}if(!PLOC)PLOC={lat:30.0444,lng:31.2357,def:1};
 try{if(navigator.geolocation&&xKV("ploc_try")!==String(new Date().toDateString())){xKV("ploc_try",String(new Date().toDateString()));navigator.geolocation.getCurrentPosition(p=>{PLOC={lat:p.coords.latitude,lng:p.coords.longitude};xKV("ploc",JSON.stringify(PLOC))},()=>{},{timeout:8000,maximumAge:86400000})}}catch(e){}})();
function prayerNow(now){const out=[];for(const off of[-1,0]){const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+off,12),T=prayerTimes(dt,PLOC.lat,PLOC.lng);for(const k in PN){const t=T[k].getTime();if(now.getTime()>=t&&now.getTime()<t+90000)out.push({k,t,day:dt.toDateString()})}}return out[out.length-1]||null}
function xInit(s){
 const sh=s.querySelector(".hd");s.classList.toggle("xen",ULG!=="ar");const eb=document.createElement("button");eb.className="xbtn";eb.setAttribute("data-x","");eb.innerHTML=XMENU;eb.setAttribute("aria-label","إضافات");sh.insertBefore(eb,sh.firstChild);
 const dot=document.createElement("button");dot.className="tdot";dot.innerHTML=XBK;dot.style.display="none";s.append(dot);
 const pan=document.createElement("div");pan.className="tpan";pan.style.display="none";pan.innerHTML='<div class="tph"><span>'+U("taf")+'</span><small></small><button class="tx" aria-label="close">×</button></div><div class="tpb"></div>';s.append(pan);
 let cur=null,open=false;const $p=q=>pan.querySelector(q);
 function place(){if(!cur)return;const sr=s.getBoundingClientRect(),o=s.querySelector(".orn.flip").getBoundingClientRect();
  dot.style.top=(o.top-sr.top+o.height/2-17)+"px";dot.style.left=(sr.width/2-17)+"px";
  if(!open)return;const ph=s.querySelectorAll("#trv .ph:not(.sg)"),tl=ph.length?ph[ph.length-1]:s.querySelector("#trv"),lb=tl.getBoundingClientRect().bottom-sr.top,rb=s.querySelector("#rb").getBoundingClientRect(),bot=sr.bottom-rb.bottom;
  let top=lb+10;if(sr.height-bot-top<150)top=o.bottom-sr.top+14;pan.style.top=top+"px";pan.style.bottom=bot+"px"}
 function show(){const ok=!!(cur&&cur.text)&&xKV("xtaf")!=="0";dot.style.display=ok?"flex":"none";if(!ok&&open)setOpen(false);if(ok)place()}
 function fill(){$p(".tpb").textContent=cur?cur.text:"";$p(".tpb").scrollTop=0;$p("small").textContent=cur?cur.name+" "+xn(cur.a):""}
 function setOpen(v){open=v;pan.style.display=v?"flex":"none";s.classList.toggle("xopen",v);dot.classList.toggle("on",v);if(v){fill();place();setTimeout(place,60)}}
 dot.onclick=e=>{e.stopPropagation();setOpen(!open)};$p(".tx").onclick=e=>{e.stopPropagation();setOpen(false)};
 window.__xUpd=(i,v0)=>{if(i<0){cur=null;show();return}const M=window.__META&&window.__META[i];let sn,a,nm;
  if(M){sn=+String(M.r).split(":")[0];a=M.n;nm=M.s}else{sn=+String(window.__CV||"").split(":")[0];a=(v0||1)+i;nm=(s.querySelector("#sur").textContent||"").replace(/^سورة\s*/,"")}
  const T=window.TAF&&window.TAF[sn];cur={sn,a,name:nm,text:T&&T[a]};if(open)fill();show();setTimeout(place,80)};
 setInterval(place,400);
 // ---- live language switch (no reload) ----
 function setUL(v){ULG=v;CH=v==="ar"?"‹":"›";BKA=v==="ar"?"›":"‹";xKV("ul",v);s.classList.toggle("xen",v!=="ar");
  s.querySelectorAll(".xov").forEach(x=>x.remove());
  const sm=s.querySelector("#rb small");if(sm)sm.textContent=U("reciter");
  const ls=s.querySelector("#listen");if(ls)ls.textContent="▶ "+U("listen");
  const th=pan.querySelector(".tph span");if(th)th.textContent=U("taf");
  if(adkB.style.display!=="none"&&adkK)adkShow(adkK);
  try{window.RR&&RR.setLang&&RR.setLang(v)}catch(e){}
  try{window.__pcheck&&window.__pcheck()}catch(e){}}
 window.__setUL=setUL;
 function langPick(){const p=ov(U("lang"));const b=p.querySelector(".xob");
  b.innerHTML=Object.keys(UL).map(k=>`<button class="xr" data-k="${k}"><span>${UL[k].langName}</span><b>${k===ULG?"✓":""}</b></button>`).join("");
  b.onclick=e=>{const x=e.target.closest("[data-k]");if(!x)return;setUL(x.dataset.k);sheet()}}
 // ---- extras sheet ----
 function sheet(){const o=document.createElement("div");o.className="xsheet";const on=xKV("xtaf")!=="0";
  o.innerHTML=`<div class="xbd"></div><div class="xs"><div class="xh">${U("extras")}</div><button class="xr" data-t><span>${XBK} ${U("tafUnder")}</span><i class="sw ${on?"on":""}"></i></button><button class="xr" data-h><span><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg> ${U("hadith")}</span><b>${CH}</b></button><button class="xr" data-l><span><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg> ${U("lang")}</span><b style="font-size:15px">${U("langName")}</b></button></div>`;
  s.append(o);const cl=()=>o.remove();o.querySelector(".xbd").onclick=cl;
  o.querySelector("[data-t]").onclick=()=>{const v=xKV("xtaf")!=="0";xKV("xtaf",v?"0":"1");o.querySelector(".sw").classList.toggle("on",!v);show()};
  o.querySelector("[data-l]").onclick=()=>{cl();langPick()};o.querySelector("[data-h]").onclick=()=>{cl();books()};0}
 eb.onclick=sheet;
 // ---- hadith ----
 const HX=(t)=>{const pos=[];let p="";for(let k=0;k<t.length;k++){if(!/[\u064B-\u0652\u0670\u0640]/.test(t[k])){p+=t[k];pos.push(k)}}const m=/(?:صلى الله عليه و? ?سلم|رضي الله عنهما?|رضي الله عنه)[\s\-]*(?:يقول|قال|فقال)?\s*:?[\s"«“]*/g;let e=-1,x;while((x=m.exec(p))&&x.index<160)e=x.index+x[0].length;const r=(e>0&&e<p.length?t.slice(pos[e]):t).replace(/^[\s:،"«“]+/,""),w=r.split(/\s+/);return w.slice(0,9).join(" ")+(w.length>9?"…":"")};
 function ov(title,back){const o=document.createElement("div");o.className="xov";o.innerHTML=`<div class="xoh"><button class="back" data-b>${BKA}</button><h2>${title}</h2><span style="width:40px"></span></div><div class="xob"></div>`;s.append(o);o.querySelector("[data-b]").onclick=back||(()=>o.remove());return o}
 function books(){const o=ov(U("hadith"));const b=o.querySelector(".xob");b.innerHTML=`<button class="xr bk"><span>${U("nawawi")}</span><b>${CH}</b></button>`;b.querySelector(".bk").onclick=()=>list(o)}
 function list(p){const o=ov(U("nawawi"),()=>o.remove());const H=window.NAW||[];const HE=ULG!=="ar"&&window.NAWT&&window.NAWT[ULG];const b=o.querySelector(".xob");b.innerHTML=H.map((t,i)=>`<button class="hi" data-i="${i}"><b>${xn(i+1)}</b><span class="${HE?"en":""}">${HE&&HE[i]?(w=>w.slice(0,12).join(" ")+(w.length>12?"…":""))(HE[i].split(/\s+/)):HX(t)}</span></button>`).join("");b.onclick=e=>{const x=e.target.closest(".hi");if(x)det(+x.dataset.i,o)}}
 function det(i,p){const H=window.NAW||[];const o=ov(U("hadithN")+xn(i+1),()=>o.remove());const HE=ULG!=="ar"&&window.NAWT&&window.NAWT[ULG];const b=o.querySelector(".xob");b.className="xob det";
  b.innerHTML=`<div class="ht">${H[i]}</div>${HE&&HE[i]?`<div class="ht en">${HE[i]}</div>`:""}<div class="hn"><button ${i<=0?"disabled":""} data-p>${U("prev")}</button><button ${i>=H.length-1?"disabled":""} data-n>${U("next")}</button></div>`;
  b.querySelector("[data-p]").onclick=()=>{o.remove();det(i-1,p)};b.querySelector("[data-n]").onclick=()=>{o.remove();det(i+1,p)}}
 // ---- prayer ticker: runs right to left on loop for ~75 s after the prayer time, then goes away ----
 const strip=document.createElement("div");strip.className="pstrip";strip.style.display="none";{const b0=s.querySelector(".band");if(b0&&b0.parentNode)b0.parentNode.insertBefore(strip,b0);else sh.after(strip)}
 const pb=document.createElement("div");pb.className="pbn";pb.style.display="none";pb.innerHTML='<div class="pm"><span class="pt"></span></div>';strip.append(pb);let pk=null,shown=false;
 const hideP=()=>{pb.style.display="none";strip.style.display="none";shown=false};
 function pcheck(){const f=window.__pray,n=f?{k:f,t:Date.now(),day:"demo"}:prayerNow(new Date());if(!n){hideP();pk=null;return}pk=f?null:n.day+n.k;if(!shown){{const lg0=(typeof S!=="undefined"&&S.lang)?S.lang:ULG,lg=PTL[lg0]?lg0:"en",arb=(lg0==="ar"||lg0==="ur"),pe=pb.querySelector(".pt");pe.textContent=PTL[lg][0]+(lg0==="ar"?PN[n.k]:(PNT[lg]||PNE)[n.k])+PTL[lg][1];pe.style.direction=arb?"rtl":"ltr";pe.style.fontFamily=arb?"":"system-ui,sans-serif";pe.style.fontSize=arb?"":"16px";}strip.style.display="";pb.style.display="flex";shown=true}}
 pcheck();setInterval(pcheck,4000);window.__pcheck=pcheck;
 // ---- adhkar: morning / evening (extras entry + once-per-window banner) ----
 const ADKI={m:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',e:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>'};
 const ADKN={get m(){return U("adkM")},get e(){return U("adkE")}};
 function adkHome(){const o=ov(U("adkHome"));const b=o.querySelector(".xob");b.innerHTML=`<button class="xr bk" data-k="m"><span>${ADKI.m} ${U("adkM")}</span><b>${CH}</b></button><button class="xr bk" data-k="e"><span>${ADKI.e} ${U("adkE")}</span><b>${CH}</b></button>`;b.onclick=ev=>{const x=ev.target.closest("[data-k]");if(x)adkList(x.dataset.k)}}
 function adkNow(){try{const now=new Date(),T=prayerTimes(now,PLOC.lat,PLOC.lng);return now>=T.fajr&&now<T.asr?"m":"e"}catch(x){return "m"}}
 function adkList(k){const o=ov(ADKN[k],()=>o.remove());adkDn(k);const L=(window.ADK&&window.ADK[k])||[];const TT=ULG!=="ar"&&window.ADKT&&window.ADKT[ULG]&&window.ADKT[ULG][k];const b=o.querySelector(".xob");b.classList.add("adk");
  {const ok=k==="m"?"e":"m",sp=o.querySelector(".xoh>span:last-child"),sw=document.createElement("button");sw.className="adksw";sw.innerHTML=ADKI[ok]+"<span>"+(ok==="m"?U("morn"):U("eve"))+"</span>";sw.onclick=()=>{o.remove();adkList(ok)};if(sp)sp.replaceWith(sw)}
  b.innerHTML=L.map((x,i)=>`<div class="ac" data-i="${i}"><div class="at">${x.t}</div>${TT&&TT[i]?`<div class="ae">${TT[i]}</div>`:""}${x.n>1?`<button class="acn" data-n="${x.n}"><b>${xn(x.n)}</b><span>${U("times")}</span></button>`:""}</div>`).join("")+'<div class="adone"></div>';
  b.onclick=ev=>{const c=ev.target.closest(".acn");if(!c)return;let n=+c.dataset.n;if(n<=0)return;n--;c.dataset.n=n;c.firstChild.textContent=n>0?xn(n):"✓";if(n<=0){c.classList.add("dn");c.parentNode.classList.add("dn");c.querySelector("span").textContent=""}}}
 window.__adk=k=>{adkList(k)};
 const adkB=document.createElement("button");adkB.className="adkb";adkB.style.display="none";adkB.innerHTML='<span class="adki"></span><span class="adkt"></span><i class="adkx" aria-label="close">×</i>';sh.after(adkB);let adkK=null;
 const adkDn=k=>{try{window.RR&&RR.adkDone&&RR.adkDone(k)}catch(e){}};
 adkB.onclick=ev=>{const k=adkK;adkB.style.display="none";if(ev.target.closest(".adkx")){if(k)adkDn(k);return}if(k)adkList(k)};
 function adkShow(k){adkK=k;adkB.querySelector(".adki").innerHTML=ADKI[k];adkB.querySelector(".adkt").textContent=ADKN[k];adkB.style.display="flex"}
 window.__adkBanner=adkShow;
 function adkCheck(){try{const now=new Date(),T=prayerTimes(now,PLOC.lat,PLOC.lng),day=now.toDateString(),noon=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
  let k=null;if(now>=T.fajr&&now<noon)k="m";else if(now>=T.asr)k="e";
  if(!k||xKV("adk_"+k)===day)return;if(s.querySelector(".xov"))return;xKV("adk_"+k,day);adkShow(k)}catch(x){}}
 function adkSync(){try{const R=window.RR;if(!R||!R.adhkar)return;const now=new Date(),w=off=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+off,12),T=prayerTimes(d,PLOC.lat,PLOC.lng);return{m:[T.fajr.getTime(),new Date(d.getFullYear(),d.getMonth(),d.getDate(),12).getTime()],e:[T.asr.getTime(),new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()]}};let a=w(0),b=w(1);const pk=k=>a[k][1]>now.getTime()?a[k]:b[k],m=pk("m"),e=pk("e");R.adhkar(m[0],m[1],e[0],e[1])}catch(x){}}
 setTimeout(()=>{try{window.RR&&RR.setLang&&RR.setLang(ULG)}catch(e){}},1200);
 setTimeout(adkSync,1500);setInterval(adkSync,1800000);
 try{const p=window.RR&&RR.pending&&RR.pending();if(p)setTimeout(()=>window.__adkOpen(p),900)}catch(x){}
 setTimeout(adkCheck,900);setInterval(adkCheck,300000);
 try{const m=/[&#]adk=([me])/.exec(location.hash);if(m){setTimeout(()=>adkList(m[1]),500);xKV("adk_"+m[1],new Date().toDateString())}}catch(x){}
 window.__adkOpen=k=>{if(k==="m"||k==="e"){adkB.style.display="none";const x=s.querySelector(".xov");if(x)x.remove();adkList(k);xKV("adk_"+k,new Date().toDateString())}};
}
const RMT="https://sayedabdoh58-ship-it.github.io/rr-e0e9704b88dde9b7/";
function postUrl(c){return (c&&c.x&&c.x.id)?((window.__bgRmt?RMT:"")+"assets/posters/"+c.x.id+".jpg"):null}
function postPre(c){const u=postUrl(c);if(!u)return null;const k="__post_"+c.x.id;if(window[k])return window[k];try{const im=new Image();im.src=u;window[k]=im}catch(e){}return null}
function faslPost(s,c){const u=postUrl(c);if(!u)return;const vv=s.querySelector("video.fv");if(vv&&!vv.paused&&vv.readyState>=3&&vv.src&&vv.src.endsWith(c.x.video)){faslUnpost(s);return}let p=s.querySelector(".post");
 if(!p){p=document.createElement("div");p.className="post";const v=s.querySelector("video.fv");s.insertBefore(p,v&&v.parentNode?v.nextSibling:s.querySelector(".vig"))}
 if(p.getAttribute("data-u")!==u){p.setAttribute("data-u",u);p.style.backgroundImage="url("+u+")"}
 p.classList.add("on")}
function faslUnpost(s){const p=s.querySelector(".post");if(p)p.classList.remove("on")}
function faslHide(v){if(!v)return;v.style.transition="none";v.style.opacity="0"}
function faslBg(s,c){const b=s.querySelector(".bg");const L="audio/fasl_bg.jpg";const pre=window.__bgRmt?RMT:"";
 const shared=()=>{b.style.backgroundImage="url("+pre+L+")";if(window.__bgP)return;window.__bgP=1;const im=new Image();im.onerror=()=>{window.__bgRmt=1;b.style.backgroundImage="url("+RMT+L+")"};im.src=(pre||"")+L+"?p=1"};
 const P=(c&&c.x&&c.x.id)?("assets/posters/"+c.x.id+".jpg"):null;
 if(!P){shared();return}
 b.style.transition="none";b.style.backgroundImage="url("+pre+P+")";const im=new Image();im.onerror=()=>{shared()};im.src=pre+P}
function faslRel(s){const pp=s.querySelector(".post");if(pp)pp.remove();const v=s.querySelector("video.fv");if(!v)return;try{v.pause()}catch(e){}try{v.removeAttribute("src");v.load()}catch(e){}try{v.remove()}catch(e){}}
function faslSync(s,c,tp){let v=s.querySelector("video.fv");if(v&&window.__rrHold&&!v.paused){try{v.pause()}catch(e){}}if(!v){v=document.createElement("video");v.className="fv";v.style.cssText="opacity:0";v.poster=(window.__bgRmt?RMT:"")+"assets/posters/"+c.x.id+".jpg";v.addEventListener("playing",()=>{requestAnimationFrame(()=>{v.style.transition="none";v.style.opacity="1";faslUnpost(s)})});v.addEventListener("loadedmetadata",()=>{try{const st=window.__live&&window.__live.liveState(window.__live.nowSec());if(st&&st.cur.x.fasl){const t3=Math.min(st.cur.off,st.cur.x.sec-0.05);if(Math.abs(v.currentTime-t3)>0.6)v.currentTime=t3}}catch(e){}});v.muted=true;v.defaultMuted=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="none";v.loop=false;v.addEventListener("error",()=>{if(!window.__useRmt&&!window.__rrHold){window.__useRmt=1;v.src=RMT+c.x.video;v.play().catch(()=>{})}});v.src=(window.__useRmt?RMT:"")+c.x.video;s.insertBefore(v,s.querySelector(".post")||s.querySelector(".vig"));faslPost(s,c)}
 if(!v.src.endsWith(c.x.video)){faslHide(v);v.src=(window.__useRmt||window.__vRmt?RMT:"")+c.x.video;v.poster=(window.__bgRmt?RMT:"")+"assets/posters/"+c.x.id+".jpg";faslPost(s,c)}
 if(!v.__wd){v.__wd=1;let n=0;const iv=setInterval(()=>{try{if(!document.contains(v)){clearInterval(iv);return}const st=window.__live&&window.__live.liveState(window.__live.nowSec());if(!st||!st.cur.x.fasl)return;if(!v.paused&&v.readyState>=3){n=0;return}if(++n>=4&&!window.__vRmt){window.__vRmt=1;v.style.opacity="0";v.src=RMT+st.cur.x.video;v.play().catch(()=>{})}}catch(e){}},1000)}
 const t=Math.min(tp,c.x.sec-0.05);if(Math.abs(v.currentTime-t)>0.6){try{v.currentTime=t}catch(e){}}
 if(v.paused&&!window.__rrHold&&t<c.x.sec-0.3){v.play().catch(()=>{})}}
function live(){clear();if(!window.__cfgDone){if(!window.__cfgT0)window.__cfgT0=Date.now();if(Date.now()-window.__cfgT0<1500){S.timer=setTimeout(live,80);return}}
 const s=el(`<div class="screen player stage">${stageHTML({live:1,sched:1,root:1})}</div>`);app.append(s);
 s.querySelector("[data-sched]").onclick=schedule;xInit(s);
 const $=id=>s.querySelector("#"+id),bar=s.querySelector(".bar i");
 let key=null,cur=-1,wantSound=(localStorage.getItem("want")==="1"),errMsg="",lastTick=0,lastRetry=0,AR=[],TR=[],CUES=[],V0=1,pre=null,preKey=null;
 const dbgBox=document.createElement("div");dbgBox.style.cssText="position:absolute;z-index:9;left:3px;bottom:1px;font:9px/1.2 monospace;color:#fff;opacity:.65;pointer-events:none;direction:ltr;text-align:left;text-shadow:0 0 2px #000;max-width:96%;white-space:pre-wrap";dbgBox.style.display="none";s.append(dbgBox);
 let DL=[];try{DL=JSON.parse(localStorage.getItem("dbg")||"[]")}catch(e){}
 const hh=()=>{const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+":"+String(d.getSeconds()).padStart(2,"0")};
 const dbg=m=>{DL.push(hh()+" "+m);if(DL.length>40)DL=DL.slice(-40);try{localStorage.setItem("dbg",JSON.stringify(DL))}catch(e){}dbgBox.textContent=DL.slice(-6).join("\n")};
 dbg("launch build9 want="+wantSound);let lastPlay=Date.now(),lastPlayedAt=0,taps=0,tapT=0;const playingNow=()=>{try{return !A.paused&&!A.ended&&A.readyState>=3&&A.currentTime>0}catch(e){return false}};if(!window.__visDbg){window.__visDbg=1;document.addEventListener("visibilitychange",()=>dbg("page "+document.visibilityState))}
 const mk=()=>{const e=new Audio();(window.__AUS=window.__AUS||[]).push(e);e.preload="auto";["stalled","waiting","error","ended","pause","playing","emptied","abort"].forEach(n=>e.addEventListener(n,()=>{if(e!==A&&n!=="error")return;const f=(e.src||"").split("/").pop();dbg(n+" "+f+" t="+Math.round(e.currentTime)+(e.error?" code"+e.error.code:""));if(n==="playing")errMsg="";if(n==="error")errMsg="Audio error code "+(e.error?e.error.code:"?")+" "+f+" ready="+e.readyState+" net="+e.networkState;if(n==="ended"&&e===A)tick()}));e.addEventListener("timeupdate",()=>{if(e===A&&Date.now()-lastTick>400)tick()});e.addEventListener("play",()=>{if(S.audio!==e){try{e.pause();dbg("stray audio stopped")}catch(x){}return}try{window.RR&&RR.playing&&RR.playing();dbg("build9 focus grab sent")}catch(x){dbg("build9 focus grab ERR")}});e.addEventListener("pause",()=>{try{if(e!==A||window.__rrHold||!wantSound)return;if(document.hidden||window.__rrSys){window.__rrHold=true;window.__rrSys=false;dbg("sys pause respected");return}const nw2=Date.now();if(window.__rrAuto&&nw2-window.__rrAuto<9000){window.__rrHold=true;window.__rrAuto=0;dbg("repeat pause held (call/interruption)");return}window.__rrAuto=nw2;window.__rrN=0;setTimeout(window.__rrGo,window.__rrDelay[window.__rrN++])}catch(x){}});return e};
 let A=mk();S.audio=A;
 const lsel=()=>D.languages.map(l=>`<option value="${l.code}" ${l.code===S.lang?"selected":""}>${l.name}</option>`).join("");
 function verseIdx(c,tp){let i=c.x.cues[0][1];for(const cu of c.x.cues){if(tp>=cu[0])i=cu[1];else break}return i}
 function loadClip(c){if(pre&&pre.src&&pre.src.endsWith(c.x.audio)&&!pre.error){const old=A;A=pre;pre=null;preKey=null;S.audio=A;S.preA=null;try{old.pause();old.removeAttribute("src");old.load()}catch(e){}dbg("swap preloaded "+c.x.audio)}else{A.src=(window.__useRmt?RMT:"")+c.x.audio;dbg("load "+c.x.audio)}
  const go=()=>{try{A.currentTime=Math.min(c.off,(A.duration||1e9)-0.3)}catch(e){}if(wantSound&&!window.__rrHold&&S.audio===A)A.play().catch(e=>{errMsg="Cannot play: "+e.name+" "+e.message;dbg(errMsg)})};
  A.readyState>=1?go():A.addEventListener("loadedmetadata",go,{once:true});A.load&&0}
 function render(st){const c=st.cur,k=c.start+"|"+c.r.id+"|"+c.x.id+"|"+S.lang;
  if(k!==key){const changed=key!==null;key=k;cur=-1;
   TR=c.x.translations[S.lang]||c.x.translations.en||[];AR=c.x.arabic;V0=c.x.v0;window.__META=c.x.meta||null;window.__CV=c.x.verses;
   if(c.x.fasl)faslPost(s,c);
   try{const LL=st.L||[];for(let j=(st.i||0)+1;j<LL.length&&j<=(st.i||0)+3;j++)postPre(LL[j])}catch(e){}
   s.querySelector(".bg").style.transition=c.x.fasl?"none":"";   s.querySelector(".bg").style.backgroundImage=`url(${bgUrl(c.r.theme)})`;s.classList.toggle("fasl",!!c.x.fasl);if(c.x.fasl)faslBg(s,c);
   {const se=$("sur");se.textContent="سورة "+c.x.surahAr;se.style.fontSize="";if(se.clientWidth>0){try{const cx=document.createElement("canvas").getContext("2d");cx.font="26px "+getComputedStyle(se).fontFamily;const w26=cx.measureText(se.textContent).width;if(w26>se.clientWidth-4){se.style.fontSize=Math.max(11,Math.floor(26*(se.clientWidth-4)/w26))+"px"}}catch(x){}}}$("sur-en").textContent=c.x.surahEn;$("sub").textContent=c.x.verses;try{if(window.RR&&window.RR.nowPlaying)window.RR.nowPlaying("سورة "+c.x.surahAr+" — "+c.r.nameAr,c.r.nameAr+" · "+c.x.surahEn)}catch(x){}
   $("rb").innerHTML=plate(c.r);
   $("lg").innerHTML=`<select id="lsel">${lsel()}</select>`;$("lg").querySelector("select").onchange=e=>{S.lang=e.target.value;localStorage.setItem("lang",S.lang)};
   if(!A.src||!A.src.endsWith(c.x.audio)){loadClip(c)}
   if(changed){const rp=$("rb");rp.classList.remove("swap");void rp.offsetWidth;rp.classList.add("swap")}}
  const f=c.off/c.len;bar.style.width=(f*100)+"%";
  try{clearTimeout(window.__bTo)}catch(e){}const bms=(c.start+c.len-nowSec())*1000;if(bms>0&&bms<4000)window.__bTo=setTimeout(()=>{if(window.__tick)window.__tick()},bms+15);
  const tp=(wantSound&&A.src&&!A.error&&A.readyState>=1)?A.currentTime:c.off;
  if(dbgBox.style.display!=="none"){try{dbgBox.textContent=DL.slice(-4).join("\n")+"\nclip "+c.x.id+" audio="+A.currentTime.toFixed(1)+" sched="+c.off.toFixed(1)+" hl="+tp.toFixed(1)+" dur="+(A.duration||0).toFixed(1)+" rs="+A.readyState+" paused="+(A.paused?1:0)+" seeking="+(A.seeking?1:0)+" want="+(wantSound?1:0)}catch(e){}}
  const rvMode=(REVIEW&&Date.now()<REVIEW.until)||q.get('clip');
  if(wantSound&&!rvMode&&!A.paused&&Math.abs(A.currentTime-c.off)>4&&A.readyState>1){try{A.currentTime=Math.min(c.off,(A.duration||1e9)-0.3)}catch(e){}}
  if(wantSound&&A.error&&Date.now()-lastRetry>3000){lastRetry=Date.now();if(!window.__useRmt){window.__useRmt=1;dbg("audio remote")}dbg("retry after error");const o=A;A=mk();S.audio=A;try{o.removeAttribute("src");o.load()}catch(e){}loadClip(c)}
  if(wantSound&&!window.__rrHold&&A.paused&&!A.ended&&A.src&&A.readyState>=1&&!A.error){A.play().catch(e=>{errMsg="Cannot play: "+e.name+" "+e.message;dbg(errMsg)})}if(c.x.fasl){faslSync(s,c,tp);}else{faslRel(s);const i=verseIdx(c,tp);if(i!==cur){cur=i;try{const cu=c.x.cues;let kk=-1;for(let j=0;j<cu.length;j++){if(tp>=cu[j][0])kk=j;else break}window.__AN=(c.r.id==="tablawi"&&kk>=0&&c.x.anc&&c.x.anc[kk])||null}catch(e){window.__AN=null}setVerse(s,AR,TR,i,V0);if(window.__META){const m=window.__META[i];if(m){$("sur").textContent="سورة "+m.s;$("sur-en").textContent=m.e;$("sub").textContent=m.r}}fit(s)}hl(c,tp,i);}
  $("badge").innerHTML=`<span class="onair">${U("live")}</span>`;
  const pl=playingNow();if(pl){lastPlay=Date.now();lastPlayedAt=lastPlay}const idle=!pl&&Date.now()-lastPlay>2500;$("note").textContent=idle?U("tap"):"";
  $("listen").style.display=idle?"":"none";
  $("nx").innerHTML=`${U("nextUp")}${fmtT(st.next.start)} · ${st.next.r.nameAr} · ${st.next.x.surahAr} <b>(${U("after")}${fmtC(st.next.wait)})</b>`;
  if(st.next.wait<25&&preKey!==st.next.x.id){preKey=st.next.x.id;try{postPre(st.next)}catch(e){}if(pre){try{pre.removeAttribute("src");pre.load()}catch(e){}}pre=mk();pre.src=st.next.x.audio;S.preA=pre;window.__AUS=(window.__AUS||[]).filter(x=>x===A||x===pre)}}
 A.addEventListener("playing",()=>{errMsg=""});window.__tapStart=()=>{if(!playingNow())$("listen").onclick()};if(!window.__tapBound){window.__tapBound=1;document.addEventListener("pointerdown",()=>{if(window.__tapStart)window.__tapStart()},true)}s.querySelector(".hd").addEventListener("click",e=>{if(e.target.closest("button"))return;const n=Date.now();taps=(n-tapT<2500)?taps+1:1;tapT=n;if(taps>=5){taps=0;dbgBox.style.display=dbgBox.style.display==="none"?"block":"none"}});{let ot=0,oT=0;$("badge").addEventListener("click",()=>{const n=Date.now();ot=(n-oT<3000)?ot+1:1;oT=n;if(ot>=7){ot=0;try{localStorage.setItem("owner",OWN()?"0":"1")}catch(e){}document.documentElement.classList.toggle("owner",OWN());live()}})}$("listen").onclick=()=>{window.__rrHold=false;window.__rrUser=false;wantSound=true;localStorage.setItem("want","1");const st=liveState(nowSec());if(!A.src||!A.src.endsWith(st.cur.x.audio))loadClip(st.cur);else{try{A.currentTime=st.cur.off}catch(e){}A.play().catch(e=>{errMsg="Cannot play: "+e.name+" "+e.message;dbg(errMsg)})}};
 window.__live={liveState,nowSec,dayNum,dayPlan};window.__setT=t=>{DEMO_T=t;render(liveState(0))};
window.__rrHold=false;window.__rrSys=false;window.__rrA=()=>A;
try{RES=sesGet();if(RES&&RES.p===0){window.__rrHold=true;dbg("resume paused "+RES.id+" @"+RES.t)}}catch(e){}
try{if(navigator.mediaSession){navigator.mediaSession.setActionHandler("pause",()=>{window.__rrSys=true;window.__rrUser=true;window.__rrPause(true)});navigator.mediaSession.setActionHandler("play",()=>{window.__rrUser=false;window.__rrResume()})}}catch(x){}
try{clearInterval(window.__rrSI)}catch(e){}window.__rrLast=null;window.__rrSI=setInterval(()=>{try{if(!window.RR||!window.RR.state)return;const p=!!(A&&!A.paused&&!A.ended&&A.readyState>1);if(p!==window.__rrLast){window.__rrLast=p;window.RR.state(p)}}catch(e){}},1500);
window.__rrPause=(u)=>{dbg("nativePause u="+u);window.__rrHold=true;window.__rrUser=!!u;try{if(A&&!A.paused)A.pause()}catch(e){}};
window.__rrResume=()=>{dbg("nativeResume");window.__rrHold=false;window.__rrUser=false;try{if(!wantSound)return;const st=liveState(nowSec());if(!A.src||!A.src.endsWith(st.cur.x.audio)){loadClip(st.cur)}else{try{A.currentTime=Math.min(st.cur.off,(A.duration||1e9)-0.3)}catch(e){}A.play().catch(()=>{})}}catch(e){}};
window.__rrN=0;window.__rrDelay=[1500,4000];
window.__rrGo=()=>{try{if(!wantSound||window.__rrHold)return;const st=liveState(nowSec());if(!A.src||!A.src.endsWith(st.cur.x.audio)){window.__rrHold=false;loadClip(st.cur)}else{try{A.currentTime=Math.min(st.cur.off,(A.duration||1e9)-0.3)}catch(e){}A.play().then(()=>{window.__rrHold=false}).catch(()=>{if(window.__rrN<window.__rrDelay.length){setTimeout(window.__rrGo,window.__rrDelay[window.__rrN++])}})}}catch(e){}};
if(!window.__visRes){window.__visRes=1;document.addEventListener("visibilitychange",()=>{try{if(document.visibilityState==="visible"&&window.__rrHold&&!window.__rrUser&&localStorage.getItem("want")==="1")window.__rrResume()}catch(e){}},true)}
if(!window.__rrHide){window.__rrHide=1;const hid=()=>{try{const a=!!(A&&!A.paused);try{const _s=liveState(nowSec());const _c=_s.cur;if(_c&&_c.x&&A&&A.src)sesPut(_c.x.id,(A.readyState>=1&&A.currentTime>0?A.currentTime:_c.off),a)}catch(e){}const v=document.querySelector("video.fv");const vp=!!(v&&!v.paused);if(!a&&!vp)return;window.__rrHold=true;if(a){try{A.pause()}catch(e){}}if(vp){try{v.pause()}catch(e){}}dbg("page hidden: paused")}catch(e){}};
 window.addEventListener("pagehide",hid,true);document.addEventListener("freeze",hid,true);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")hid()},true);
 window.addEventListener("pageshow",()=>{try{if(window.__rrHold&&!window.__rrUser&&localStorage.getItem("want")==="1")window.__rrResume()}catch(e){}},true)}


 const tick=()=>{const n=Date.now();if(lastTick&&n-lastTick>2500)dbg("tick gap "+((n-lastTick)/1000).toFixed(1)+"s");lastTick=n;const _st=liveState(nowSec());render(_st);if(RES&&A.src&&A.readyState>=1&&!A.seeking){const _d=A.currentTime-_st.cur.off;if(_d<-2.5||_d>2.5){try{A.currentTime=Math.min(Math.max(0,_st.cur.off),(A.duration||1e9)-0.3)}catch(e){}}}if(!document.hidden&&n-(window.__rrSave||0)>3000){window.__rrSave=n;try{const _c=_st.cur;if(_c&&_c.x&&A.src&&A.readyState>=1&&A.currentTime>0)sesPut(_c.x.id,A.currentTime,!A.paused)}catch(e){}}};window.__tick=tick;tick();S.timer=setInterval(tick,150)}

const h=location.hash;
if(h.startsWith("#live"))live();else if(h.startsWith("#schedule"))schedule();else if(!h&&sesGet())live();else splash();
})();

/*tick150*/