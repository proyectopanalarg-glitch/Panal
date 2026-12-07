/* Panal · Campus · motor compartido de todos los cursos.
   Cada curso carga sus datos (PATHS, TESTS, BADGES y SITE) y después este archivo. */
(function(){
const OSCURO=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;
const tono=c=>OSCURO&&c?`color-mix(in srgb, ${c} 45%, #fff)`:c;
const tinte=c=>OSCURO&&c?`color-mix(in srgb, ${c} 22%, var(--papel))`:c;
/* ===== CONFIGURACIÓN DE TRAZABILIDAD (ver guía en trazabilidad-apps-script.gs) =====
   sheetUrl: URL de la aplicación web de Google Apps Script que guarda el avance en una planilla.
             Solo funciona si el campus se publica en un hosting propio (Netlify, GitHub Pages, etc.).
   formUrlTemplate: link prellenado de un Formulario de Google, con los marcadores
             {nombre} {email} {empresa} {rol} {lecciones} {miel} {racha} {resumen}. Funciona en cualquier lado. */
const CONFIG={sheetUrl:SITE.sheetUrl||"",formUrlTemplate:SITE.formUrlTemplate||""};
/* Si el curso registra el avance (sheetUrl o formUrlTemplate), se pide aceptar el aviso de datos antes de empezar. */
const REGISTRA=!!(CONFIG.sheetUrl||CONFIG.formUrlTemplate);
const AVISO_DATOS=SITE.avisoDatos||'<div class="aviso-datos"><b>Sobre tus datos.</b> Para registrar tu avance, Panal guarda tu nombre, tu empresa, tu email, tu rol y tu progreso en el curso (lecciones, puntos y fechas). Se usan solo para acompañarte en el curso y darte devoluciones: no se venden ni se comparten con terceros. Podés pedir que los borremos o los corrijamos cuando quieras (Ley 25.326 de Protección de Datos Personales) escribiendo a <a href="mailto:proyectopanalarg@gmail.com">proyectopanalarg@gmail.com</a>. Si preferís no compartirlos, escribinos ahí y te damos acceso sin registro.<label><input type="checkbox" id="obOk"> Leí el aviso y acepto que Panal registre mi avance.</label></div>';
const KEY=SITE.key;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const strip=s=>String(s).replace(/<br\s*\/?>/g,". ").replace(/<[^>]+>/g,"");
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>dkey(new Date());
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return dkey(d);};

const blank={onboarded:false,name:"",empresa:"",email:"",uid:"",role:"colaborador",goal:10,xp:0,done:{},hist:[],tests:{},refl:{},badges:{},autoeval:{}};
let S;
try{S=Object.assign({},blank,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){S=Object.assign({},blank);}
if(!S.autoeval)S.autoeval={};
if(!S.uid)S.uid="p-"+Math.random().toString(36).slice(2,10)+Date.now().toString(36);
let pushT=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}clearTimeout(pushT);pushT=setTimeout(pushRemote,1200);}
save();

// index
const LESSONS=[];const COURSES={};
PATHS.forEach(p=>p.courses.forEach(c=>{COURSES[c.id]={...c,path:p};c.lessons.forEach((l,i)=>LESSONS.push({...l,course:c,path:p,idx:i}));}));
const LBY=Object.fromEntries(LESSONS.map(l=>[l.id,l]));

const ROLE_ORDER={colaborador:["cultura","comunicacion","autogestion","liderazgo","at","profesionalizar"],lider:["liderazgo","comunicacion","at","cultura","autogestion","profesionalizar"],duenio:["profesionalizar","at","cultura","liderazgo","comunicacion","autogestion"]};
function recommended(){
 if(SITE.porRol)return recommendedOld();
 const nx=LESSONS.find(l=>!S.done[l.id]); return nx||null;
}
function recommendedOld(){
 const order=ROLE_ORDER[S.role]||ROLE_ORDER.colaborador;
 for(const pid of order){const l=LESSONS.find(x=>x.path.id===pid&&!S.done[x.id]);if(l)return l;}
 return null;
}
function streak(){
 const days=new Set(S.hist.map(h=>h.date));let n=0;let i=days.has(today())?0:1;
 while(days.has(daysAgo(i))){n++;i++;}return n;
}
function bestStreak(){
 const days=[...new Set(S.hist.map(h=>h.date))].sort();let best=0,cur=0,prev=null;
 days.forEach(d=>{const t=new Date(d+"T12:00:00");if(prev&&(t-prev)/864e5<1.5)cur++;else cur=1;best=Math.max(best,cur);prev=t;});return best;
}
function minutesToday(){return S.hist.filter(h=>h.date===today()).reduce((a,h)=>a+h.min,0);}
function coursePct(c){const n=c.lessons.filter(l=>S.done[l.id]).length;return {n,t:c.lessons.length,p:Math.round(n/c.lessons.length*100)};}
function pathPct(p){let n=0,t=0;p.courses.forEach(c=>{const r=coursePct(c);n+=r.n;t+=r.t;});return {n,t,p:Math.round(n/t*100)};}
const LEVELS=[[0,"Larva curiosa"],[100,"Abeja obrera"],[250,"Exploradora"],[450,"Constructora de panal"],[700,"Guardiana de la miel"],[1000,"Reina del panal"]];
function level(){let cur=LEVELS[0],next=null;for(let i=0;i<LEVELS.length;i++){if(S.xp>=LEVELS[i][0]){cur=LEVELS[i];next=LEVELS[i+1]||null;}}return {cur,next};}

function checkBadges(){
 const got=[];const give=id=>{if(!S.badges[id]){S.badges[id]=today();got.push(id);}};
 const nd=Object.keys(S.done).length;
 if(nd>=1)give("primera"); if(nd>=5)give("cinco");
 const st=Math.max(streak(),bestStreak()); if(st>=3)give("racha3"); if(st>=7)give("racha7");
 if(Object.values(S.done).some(d=>d.total>0&&d.score===d.total))give("perfecta");
 if(Object.values(COURSES).some(c=>coursePct(c).p===100))give("curso");
 if(Object.keys(S.tests).length>=(SITE.testsMin||2))give("tests");
 if(Object.values(S.refl).filter(v=>v&&v.trim()).length>=3)give("reflexion");
 save(); return got;
}
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600);}
function burst(){for(let i=0;i<28;i++){const b=document.createElement("div");b.className="burst";const x=innerWidth/2,y=innerHeight/2;b.style.left=x+"px";b.style.top=y+"px";document.body.appendChild(b);const a=Math.random()*Math.PI*2,r=120+Math.random()*220;b.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:900+Math.random()*500,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>b.remove();}}

function topStats(){$("#tStreak").textContent=streak();$("#tXp").textContent=S.xp;}

/* ---------- trazabilidad ---------- */
const ROLES={colaborador:"Colaborador/a",lider:"Líder de equipo",duenio:"Dueño/a"};
function summary(){
 const porRuta={};PATHS.forEach(p=>{porRuta[p.id]=pathPct(p).p;});
 return {uid:S.uid,nombre:S.name,email:S.email,empresa:S.empresa,rol:S.role,lecciones:Object.keys(S.done).length,total:LESSONS.length,miel:S.xp,racha:streak(),ultima:(S.hist[S.hist.length-1]||{}).date||"",porRuta,tests:Object.fromEntries(Object.entries(S.tests).map(([k,v])=>{const t=TESTS.find(x=>x.id===k);return [k,t?t.res[v].n:v];}))};
}
function summaryText(){const s=summary();
 return `${SITE.brand} · Avance de ${s.nombre||"(sin nombre)"}${s.empresa?" ("+s.empresa+")":""}\nRol: ${ROLES[s.rol]}\nLecciones: ${s.lecciones}/${s.total} · Miel: ${s.miel} · Racha: ${s.racha} días · Última actividad: ${s.ultima||"-"}\n`+PATHS.map(p=>`- ${p.title}: ${s.porRuta[p.id]}%`).join("\n")+(Object.keys(s.tests).length?`\nTests: `+Object.values(s.tests).join(", "):"")+`\nCódigo: ${s.uid}`;}
function track(evento,detalle){
 if(!CONFIG.sheetUrl||!S.consent)return;
 try{fetch(CONFIG.sheetUrl,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({...summary(),evento,detalle,fecha:new Date().toISOString()})}).catch(()=>{});}catch(e){}
}
function formLink(){if(!CONFIG.formUrlTemplate||!S.consent)return "";const s=summary();const m={nombre:s.nombre,email:s.email,empresa:s.empresa,rol:ROLES[s.rol],lecciones:s.lecciones+"/"+s.total,miel:s.miel,racha:s.racha,resumen:summaryText()};
 return CONFIG.formUrlTemplate.replace(/\{(\w+)\}/g,(x,k)=>encodeURIComponent(m[k]!=null?m[k]:""));}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast("Copiado. Pegalo en un mail o WhatsApp para Panal.");}catch(e){const L=$("#layer");L.innerHTML=`<div class="modal"><div class="card"><h2 style="font-size:22px">Copiá este texto</h2><textarea readonly style="min-height:200px;margin:12px 0">${esc(t)}</textarea><button class="btn" id="cpClose">Cerrar</button></div></div>`;$("#cpClose").onclick=()=>L.innerHTML="";}}

// Sincronización con la base de datos del artifact (si el visitante tiene permiso de escritura)
let DB=null,USER=null,UID=null,SYNC="local",IS_OWNER=false,pushing=false,dirty=false,lastRefl="";
async function pushRemote(){
 if(!DB||!UID)return; if(pushing){dirty=true;return;} pushing=true;
 const st={...S};delete st.refl;
 try{
  await DB.doc("progreso/"+UID).set({state:st,...summary(),actualizado:new Date().toISOString()});
  const r=JSON.stringify(S.refl||{});if(r!==lastRefl){await DB.doc("data/users/"+UID+"/bitacora").set({refl:S.refl||{}});lastRefl=r;}
  SYNC="cloud";
 }catch(e){if(e&&(e.code==="invalid_argument"||e.code==="revoked"||e.code==="not_granted")){DB=null;SYNC="local";}}
 pushing=false; if(dirty){dirty=false;pushRemote();}
}
(async()=>{
 try{
  if(!window.claude||!window.claude.use)return;
  USER=await window.claude.use("user"); DB=await window.claude.use("db");
  if(USER){try{IS_OWNER=!!USER.isOwner();}catch(e){}}
  if(!DB||!USER){DB=null;route();return;}
  UID=await USER.id(); if(!UID){DB=null;route();return;}
  const snap=await DB.doc("progreso/"+UID).get();
  if(snap.exists){const r=snap.data();if(r&&r.state&&(r.state.hist||[]).length>S.hist.length){S=Object.assign({},blank,r.state,{refl:S.refl});}}
  try{const b=await DB.doc("data/users/"+UID+"/bitacora").get();if(b.exists){S.refl=Object.assign({},b.data().refl||{},S.refl);lastRefl=JSON.stringify(S.refl);}}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
  await pushRemote();
  if(!$("#layer").innerHTML)route();
 }catch(e){DB=null;}
})();

/* ---------- views ---------- */
const app=$("#app");
function hexIc(p,cls="ic",content){return `<div class="hex ${cls}" style="background:${tinte(p.soft)}">${content||p.icon}</div>`;}

function vInicio(){
 const r=recommended();const st=streak();const mt=minutesToday();const pct=Math.min(100,Math.round(mt/S.goal*100));
 const lv=level();
 const wk=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dkey(d);const on=S.hist.some(h=>h.date===k);wk.push(`<div class="d ${on?"on":""} ${i===0?"hoy":""}"><div class="hex">${on?"🐝":""}</div><span>${"DLMMJVS"[d.getDay()]}</span></div>`);}
 const inprog=Object.values(COURSES).filter(c=>{const x=coursePct(c);return x.n>0&&x.p<100;});
 const hello=S.name?`Hola, ${esc(S.name)}`:"Hola";
 return `
 <div class="hero">
  <div class="card today">
   <svg class="deco" width="230" height="230" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="var(--miel)" stroke-width="1.4" opacity=".55"><path d="M50 8l18 10v21L50 49 32 39V18z"/><path d="M68 39l18 10v21L68 80 50 70V49z"/><path d="M32 39l18 10v21L32 80 14 70V49z" fill="var(--miel)" fill-opacity=".25"/></g></svg>
   <div class="eyebrow">${hello} · Tu lección de hoy</div>
   ${r?`<h1>${esc(r.title)}</h1>
   <div class="meta"><span>${r.path.icon} ${esc(r.path.title)}</span><span>· ${esc(r.course.title)}</span><span>· ${r.min} min</span></div>
   <p>Unos minutos al día alcanzan para construir hábitos que se notan en el equipo. Leé, escuchá, practicá y sumá miel a tu panal.</p>
   <button class="btn miel" data-play="${r.id}">Empezar lección →</button>`
   :`<h1>¡Completaste todo el campus! 🍯</h1><p>Podés repasar cualquier lección o volver a hacer los tests de autoconocimiento.</p><button class="btn miel" data-go="rutas">Repasar lecciones</button>`}
  </div>
  <div class="card habit">
   <div style="display:flex;gap:18px;align-items:center">
    <div class="ring" style="--p:${pct}"><div>${mt}/${S.goal}<br><span class="muted" style="font-size:11px;font-weight:500">min hoy</span></div></div>
    <div><h3 style="font-size:20px">${st>0?`🔥 ${st} ${st===1?"día":"días"} de racha`:"Empezá tu racha hoy"}</h3>
    <div class="muted" style="font-size:14px">${pct>=100?"¡Meta diaria cumplida!":"Meta diaria: "+S.goal+" minutos"}</div></div>
   </div>
   <div class="week">${wk.join("")}</div>
   <div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><b>${lv.cur[1]}</b><span class="muted">${lv.next?`${S.xp}/${lv.next[0]} 🍯`:"Nivel máximo"}</span></div>
   <div class="bar"><i style="width:${lv.next?Math.round((S.xp-lv.cur[0])/(lv.next[0]-lv.cur[0])*100):100}%"></i></div></div>
  </div>
 </div>
 ${inprog.length?`<section><h2>Seguí donde dejaste</h2><div class="grid g2">${inprog.map(courseCard).join("")}</div></section>`:""}
 ${SITE.aulaUrl?`<section><div class="card" style="padding:20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:var(--info);border-color:transparent"><div style="font-size:34px">🏫</div><div style="flex:1;min-width:220px"><h3 style="font-size:19px">Entregas, foro y devoluciones</h3><div class="muted" style="font-size:14px">Están en el aula de Google Classroom. Cada módulo tiene su entrega o actividad y un foro de consultas.</div></div><a class="btn" href="${SITE.aulaUrl}" target="_blank" rel="noopener" style="text-decoration:none">Ir al aula →</a></div></section>`:""}
 ${SITE.inicioRutas?`<section><h2>${SITE.pathsTitle}</h2><div class="grid g3">${PATHS.map(pathCard).join("")}</div></section>`:`<section><h2>${SITE.pathsTitle}</h2>${PATHS.map(p=>`<div class="grid g2">${p.courses.map(courseCard).join("")}</div>`).join("")}</section>`}
 <section><h2>${SITE.inicioTestsTitle||SITE.testsTitle}</h2><div class="grid g2">${TESTS.map(testCard).join("")}</div></section>`;
}
function pathCard(p){const x=pathPct(p);const nl=p.courses.reduce((a,c)=>a+c.lessons.length,0);
 return `<button class="card pathcard" data-go="ruta-${p.id}">${hexIc(p)}${p.tag?`<span class="tag" style="background:${tinte(p.soft)};color:${tono(p.color)};align-self:flex-start">${esc(p.tag)}</span>`:""}<h3 style="font-size:18px">${esc(p.title)}</h3><div class="muted" style="font-size:14px;flex:1">${esc(p.desc)}</div><div class="muted" style="font-size:13px">${p.courses.length} cursos · ${nl} lecciones</div><div class="bar"><i style="width:${x.p}%;background:${p.color}"></i></div></button>`;}
function courseCard(c){c=COURSES[c.id]||c;const x=coursePct(c);const p=c.path;
 return `<button class="card coursecard" data-go="curso-${c.id}">${hexIc(p)}<div style="flex:1;min-width:0"><div class="eyebrow" style="color:${tono(p.color)}">${esc(p.title)}</div><h3 style="font-size:18px;margin:2px 0 4px">${esc(c.title)}</h3><div class="muted" style="font-size:14px;margin-bottom:8px">${x.n} de ${x.t} lecciones</div><div class="bar"><i style="width:${x.p}%;background:${p.color}"></i></div></div></button>`;}
function testCard(t){const r=S.tests[t.id];
 return `<div class="card testcard"><div class="ic">${t.icon}</div><h3 style="font-size:20px">${esc(t.title)}</h3><div class="muted">${esc(t.desc)}</div>${r?`<div style="font-size:15px">Tu resultado: <b>${esc(t.res[r].n)}</b></div>`:""}<div><button class="btn ${r?"ghost":""}" data-test="${t.id}">${r?"Repetir test":"Hacer el test · "+t.min+" min"}</button></div></div>`;}

function vRutas(){return `<div class="eyebrow">Catálogo</div><h1 style="font-size:34px;margin:6px 0 6px">${SITE.pathsTitle}</h1><p class="muted" style="max-width:60ch;margin:0">${SITE.pathsDesc}</p>
 ${PATHS.map(p=>`<section><div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">${hexIc(p,"ic\" style=\"width:44px;height:40px;font-size:20px;background:"+tinte(p.soft))}<div><h2 style="font-size:22px">${esc(p.title)}${p.tag?` <span class="tag" style="background:${tinte(p.soft)};color:${tono(p.color)};vertical-align:middle">${esc(p.tag)}</span>`:""}</h2><div class="muted" style="font-size:14px">${esc(p.desc)}</div></div></div><div class="grid g2">${p.courses.map(courseCard).join("")}</div></section>`).join("")}`;}

function vRuta(id){const p=PATHS.find(x=>x.id===id);if(!p)return vRutas();const x=pathPct(p);
 return `<button class="back" data-go="rutas">← Todas las rutas</button>
 <div class="card pathhead" style="background:${tinte(p.soft)};border-color:transparent">${hexIc(p,"ic\" style=\"background:var(--papel)")}<div style="flex:1"><div class="eyebrow" style="color:${tono(p.color)}">Ruta${p.tag?" · "+esc(p.tag):""}</div><h1 style="font-size:30px;margin:4px 0">${esc(p.title)}</h1><div style="margin-bottom:10px">${esc(p.desc)}</div><div class="bar" style="background:var(--papel)"><i style="width:${x.p}%;background:${p.color}"></i></div><div class="muted" style="font-size:13px;margin-top:6px">${x.n} de ${x.t} lecciones completadas</div></div></div>
  ${p.courses.map(c=>`<section><h2>${esc(c.title)}</h2><p class="muted" style="margin:-8px 0 0">${esc(c.desc)}</p>${lessonList(c)}</section>`).join("")}${aeBloque(p,x)}`;}

function lessonList(c){const firstOpen=c.lessons.find(l=>!S.done[l.id]);
 return `<div class="lessonlist">${c.lessons.map((l,i)=>{const d=S.done[l.id];return `<button class="card lrow ${d?"done":""} ${firstOpen&&firstOpen.id===l.id?"next":""}" data-play="${l.id}"><div class="hex n">${d?"✓":i+1}</div><div><b style="color:var(--carbon)">${esc(l.title)}</b><div class="muted" style="font-size:13px">${l.min} min · ${l.steps.length} pasos${d?` · ${d.score}/${d.total} aciertos`:""}</div></div><span class="go">${d?"Repasar":"Empezar →"}</span></button>`;}).join("")}</div>`;}

function vCurso(id){const c=COURSES[id];if(!c)return vRutas();const p=c.path;const x=coursePct(c);
 return `<button class="back" data-go="ruta-${p.id}">← ${esc(p.title)}</button>
 <div class="card pathhead" style="background:${tinte(p.soft)};border-color:transparent">${hexIc(p,"ic\" style=\"background:var(--papel)")}<div style="flex:1"><div class="eyebrow" style="color:${tono(p.color)}">Curso</div><h1 style="font-size:30px;margin:4px 0">${esc(c.title)}</h1><div style="margin-bottom:10px">${esc(c.desc)}</div><div class="bar" style="background:var(--papel)"><i style="width:${x.p}%;background:${p.color}"></i></div><div class="muted" style="font-size:13px;margin-top:6px">${x.n} de ${x.t} lecciones · ${c.lessons.reduce((a,l)=>a+l.min,0)} minutos en total</div></div></div>
 ${lessonList(c)}`;}

function vTests(){return `<div class="eyebrow">Autoconocimiento</div><h1 style="font-size:34px;margin:6px 0 6px">${SITE.testsTitle}</h1><p class="muted" style="max-width:60ch;margin:0 0 20px">${SITE.testsDesc}</p><div class="grid g2">${TESTS.map(testCard).join("")}</div>`;}

function vProgreso(){
 const nd=Object.keys(S.done).length;const lv=level();
 const cells=[];for(let i=27;i>=0;i--){const k=daysAgo(i);const m=S.hist.filter(h=>h.date===k).length;cells.push(`<div class="hex ${m>=3?"l3":m===2?"l2":m===1?"l1":""}" title="${k}: ${m} lecciones"></div>`);}
 const hist=S.hist.slice().reverse().slice(0,12);
 const refl=Object.entries(S.refl).filter(([k,v])=>v&&v.trim());
 return `<div class="eyebrow">Tu panal</div><h1 style="font-size:34px;margin:6px 0 20px">Progreso</h1>
 <div class="grid g4">
  <div class="card stat"><b>🔥 ${streak()}</b><span class="muted">días de racha · mejor: ${bestStreak()}</span></div>
  <div class="card stat"><b>${nd}/${LESSONS.length}</b><span class="muted">lecciones completadas</span></div>
  <div class="card stat"><b>🍯 ${S.xp}</b><span class="muted">puntos de miel</span></div>
  <div class="card stat"><b style="font-size:20px;padding:8px 0">${lv.cur[1]}</b><span class="muted">${lv.next?`faltan ${lv.next[0]-S.xp} para «${lv.next[1]}»`:"nivel máximo"}</span></div>
 </div>
 <section><h2>Últimas 4 semanas</h2><div class="card heat">${cells.join("")}</div></section>
 <section><h2>Insignias</h2><div class="grid g4">${BADGES.map(b=>`<div class="card badge ${S.badges[b.id]?"on":""}"><div class="hex">${b.i}</div><b>${b.n}</b><span>${b.d}</span></div>`).join("")}</div></section>
 <section><h2>Avance por ruta</h2><div class="grid g2">${PATHS.map(p=>{const x=pathPct(p);return `<div class="card" style="padding:18px;display:flex;gap:14px;align-items:center">${hexIc(p)}<div style="flex:1"><b style="color:var(--carbon)">${esc(p.title)}</b><div class="bar" style="margin:8px 0 4px"><i style="width:${x.p}%;background:${p.color}"></i></div><span class="muted" style="font-size:13px">${x.n} de ${x.t} lecciones</span></div></div>`;}).join("")}</div></section>
 <section><h2>Historial</h2>${hist.length?`<div class="card hist">${hist.map(h=>{const l=LBY[h.id];return `<div><span>${l?l.path.icon+" "+esc(l.title):esc(h.id)}</span><span class="muted">${h.date.split("-").reverse().join("/")} · ${h.score}/${h.total}</span></div>`;}).join("")}</div>`:`<p class="muted">Todavía no completaste lecciones. ¡La primera te espera en Inicio!</p>`}</section>
 <section><h2>Tu bitácora de reflexiones</h2>${refl.length?`<div class="grid g2">${refl.map(([k,v])=>{const l=LBY[k];return `<div class="card" style="padding:18px"><div class="eyebrow">${l?esc(l.title):""}</div><p style="margin:6px 0 0;white-space:pre-wrap">${esc(v)}</p></div>`;}).join("")}</div>`:`<p class="muted">Las respuestas que escribas en los ejercicios de reflexión van a aparecer acá.</p>`}</section>
 <section><h2>Registro de tu avance</h2><div class="card" style="padding:20px;display:flex;flex-direction:column;gap:12px">
  <div style="display:flex;gap:10px;align-items:center"><span style="font-size:22px">${SYNC==="cloud"?"☁️":"💾"}</span><div><b style="color:var(--carbon)">${SYNC==="cloud"?"Tu avance se sincroniza con tu cuenta":"Tu avance se guarda en este navegador"}</b><div class="muted" style="font-size:14px">${SYNC==="cloud"?"Panal puede ver tus lecciones, puntos y racha. Tus reflexiones quedan privadas.":(CONFIG.sheetUrl?"Cada lección completada se registra automáticamente en la planilla de Panal.":"Para que Panal registre tu avance, envialo con alguno de estos botones.")}</div></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap">${formLink()?`<a class="btn miel" href="${esc(formLink())}" target="_blank" rel="noopener" style="text-decoration:none">Enviar mi avance a Panal</a>`:""}<button class="btn ghost" id="copySum">Copiar resumen de mi avance</button></div>
 </div></section>
 <section><div class="card" style="padding:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b style="color:var(--carbon)">Perfil</b><div class="muted" style="font-size:14px">${esc(S.name||"Sin nombre")}${S.empresa?" · "+esc(S.empresa):""} · ${ROLES[S.role]} · meta de ${S.goal} min por día</div></div><button class="btn ghost" id="editProfile">Editar perfil</button><button class="btn ghost" id="resetAll" style="color:var(--err)">Reiniciar progreso</button></div></section>`;
}

let PANEL={rows:null,err:"",filtro:""};
async function loadPanel(){
 PANEL.rows=null;PANEL.err="";
 if(!DB){PANEL.err="El panel necesita la base de datos del campus, que solo está disponible dentro de Claude.";route();return;}
 let done=false;const t=setTimeout(()=>{if(!done){PANEL.err="No se pudo leer la base de datos todavía. Probá de nuevo en unos segundos.";route();}},10000);
 try{const q=await DB.collection("progreso").limit(1000).get();done=true;clearTimeout(t);
  const rows=q.docs.map(d=>({id:d.id,...d.data()}));
  try{const ps=await USER.profiles(rows.map(r=>r.id));rows.forEach(r=>{const p=ps&&ps[r.id];r.cuenta=p?(p.name||"")+(p.email?" · "+p.email:""):"";});}catch(e){}
  PANEL.rows=rows;}catch(e){done=true;clearTimeout(t);PANEL.err="No se pudo leer la base de datos ("+(e&&e.code||"error")+").";}
 if(view==="panel")route();
}
function panelCSV(rows){
 const head=["Nombre","Cuenta","Empresa","Rol","Lecciones","Miel","Racha","Ultima actividad",...PATHS.map(p=>p.title),"Tests"];
 const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
 return [head.map(q).join(","),...rows.map(r=>[r.nombre,r.cuenta,r.empresa,ROLES[r.rol]||r.rol,r.lecciones+"/"+r.total,r.miel,r.racha,r.ultima,...PATHS.map(p=>(r.porRuta||{})[p.id]+"%"),Object.values(r.tests||{}).join(" / ")].map(q).join(","))].join("\n");
}
function vPanel(){
 if(!IS_OWNER)return `<p class="muted">El panel de seguimiento es solo para el equipo de Panal.</p>`;
 if(PANEL.rows===null&&!PANEL.err){setTimeout(loadPanel,0);return `<h1 style="font-size:34px">Panel de seguimiento</h1><p class="muted">Cargando participantes…</p>`;}
 if(PANEL.err)return `<h1 style="font-size:34px">Panel de seguimiento</h1><p class="muted">${esc(PANEL.err)}</p><button class="btn" id="pnRef">Reintentar</button>`;
 const emp=[...new Set(PANEL.rows.map(r=>r.empresa||"(sin empresa)"))].sort();
 const rows=PANEL.rows.filter(r=>!PANEL.filtro||(r.empresa||"(sin empresa)")===PANEL.filtro).sort((a,b)=>(b.ultima||"").localeCompare(a.ultima||""));
 const act=rows.filter(r=>r.ultima&&r.ultima>=daysAgo(7)).length;
 const avg=rows.length?Math.round(rows.reduce((s,r)=>s+(r.lecciones||0),0)/rows.length*10)/10:0;
 return `<div class="eyebrow">Solo para Panal</div><h1 style="font-size:34px;margin:6px 0 16px">Panel de seguimiento</h1>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px"><select id="pnEmp" style="padding:10px 12px;border-radius:12px;border:2px solid var(--linea);font:inherit"><option value="">Todas las empresas</option>${emp.map(e=>`<option ${PANEL.filtro===e?"selected":""}>${esc(e)}</option>`).join("")}</select><button class="btn ghost" id="pnRef">Actualizar</button><button class="btn" id="pnCsv">Copiar CSV para Excel / Sheets</button></div>
 <div class="grid g4"><div class="card stat"><b>${rows.length}</b><span class="muted">participantes</span></div><div class="card stat"><b>${act}</b><span class="muted">activos últimos 7 días</span></div><div class="card stat"><b>${avg}</b><span class="muted">lecciones promedio</span></div><div class="card stat"><b>${rows.filter(r=>r.lecciones>=r.total).length}</b><span class="muted">completaron todo</span></div></div>
 <section><div class="card" style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;min-width:820px"><thead><tr style="text-align:left;background:var(--aviso)">${["Participante","Empresa","Rol","Lecciones","Racha","Miel","Última",...PATHS.map(p=>p.icon)].map(h=>`<th style="padding:10px 12px">${h}</th>`).join("")}</tr></thead><tbody>
 ${rows.length?rows.map(r=>`<tr style="border-top:1px solid var(--linea)"><td style="padding:10px 12px"><b>${esc(r.nombre||"(sin nombre)")}</b><div class="muted" style="font-size:12px">${esc(r.cuenta||"")}</div></td><td style="padding:10px 12px">${esc(r.empresa||"")}</td><td style="padding:10px 12px">${esc(ROLES[r.rol]||"")}</td><td style="padding:10px 12px">${r.lecciones}/${r.total}</td><td style="padding:10px 12px">🔥 ${r.racha}</td><td style="padding:10px 12px">${r.miel}</td><td style="padding:10px 12px">${r.ultima?esc(r.ultima.split("-").reverse().join("/")):"-"}</td>${PATHS.map(p=>`<td style="padding:10px 12px">${(r.porRuta||{})[p.id]||0}%</td>`).join("")}</tr>`).join(""):`<tr><td colspan="12" style="padding:18px" class="muted">Todavía no hay participantes registrados.</td></tr>`}
 </tbody></table></div></section>`;
}
let view="inicio";

/* ---------- autoevaluación por ruta y devolución FODA (opcional: window.DEVOLUCION) ---------- */
const DEV=window.DEVOLUCION||null;
function aeBloque(p,x){
 if(!DEV||!DEV.rutas[p.id])return"";const hecha=S.autoeval[p.id];
 return `<section><div class="card" style="padding:18px;display:grid;gap:10px;background:${tinte(p.soft)};border-color:transparent"><div class="eyebrow" style="color:${tono(p.color)}">Al terminar la ruta</div><h2 style="margin:0">Autoevaluación de ${esc(p.title)}</h2>
 <p style="margin:0">${DEV.rutas[p.id].items.length} afirmaciones sobre cómo trabajás hoy, unos 2 minutos. Con tus respuestas armamos tu devolución: fortalezas, debilidades, oportunidades y amenazas en tu equipo, y qué lecciones conviene repasar.</p>
 ${x.p<100&&!hecha?`<p class="muted" style="margin:0;font-size:14px">Conviene hacerla al terminar la ruta: te faltan ${x.t-x.n} lecciones.</p>`:""}
 <div style="display:flex;gap:10px;flex-wrap:wrap">${hecha?`<button class="btn miel" data-go="devolucion">Ver tu devolución</button><button class="btn" data-autoeval="${p.id}">Volver a responder</button>`:`<button class="btn miel" data-autoeval="${p.id}">Hacer la autoevaluación</button>`}</div></div></section>`;}
function runAutoeval(id){
 const R=DEV.rutas[id];const P=PATHS.find(x=>x.id===id);let i=0;const r={};
 const layer=$("#layer");
 layer.innerHTML=`<div class="overlay" role="dialog" aria-label="Autoevaluación"><div class="ph"><button class="x" id="aClose" aria-label="Cerrar">✕</button><div class="segs">${R.items.map(()=>"<i></i>").join("")}</div></div><div class="pbody"><div class="pinner" id="aBody"></div></div></div>`;
 document.body.style.overflow="hidden";
 const close=()=>{layer.innerHTML="";document.body.style.overflow="";route();};
 $("#aClose").onclick=close;const body=$("#aBody");
 const draw=()=>{
  document.querySelectorAll(".segs i").forEach((s,k)=>s.classList.toggle("on",k<=i));
  const it=R.items[i];
  body.innerHTML=`<div class="stepk">${P?P.icon+" ":""}Autoevaluación · ${i+1} de ${R.items.length}</div><h2 class="steph">${esc(it.txt)}</h2><p class="stepp muted">Pensá en las últimas semanas, no en cómo te gustaría ser.</p><div class="opts">${DEV.escala.map(([v,t])=>`<button class="opt" data-v="${v}">${esc(t)}</button>`).join("")}</div>`;
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{r[it.id]=+b.dataset.v;b.classList.add("ok");setTimeout(()=>{i++;i<R.items.length?draw():fin();},200);});
 };
 const fin=()=>{
  const first=!S.autoeval[id];S.autoeval[id]={r,date:today()};if(first)S.xp+=15;save();topStats();track("autoevaluacion",R.titulo);
  body.innerHTML=`<div class="endscr" style="text-align:left;max-width:600px;margin:0 auto"><div class="stepk">Listo</div><h1 style="font-size:32px;margin-bottom:12px">Tu devolución se actualizó</h1><p class="stepp">Suma lo que respondiste en ${esc(R.titulo)} a las otras rutas que ya autoevaluaste.</p>${first?`<p class="muted">+15 🍯 por completar la autoevaluación</p>`:""}<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn miel" id="aVer">Ver tu devolución</button><button class="btn" id="aBack">Volver a la ruta</button></div></div>`;
  $("#aBack").onclick=close;$("#aVer").onclick=()=>{layer.innerHTML="";document.body.style.overflow="";go("devolucion");};
 };
 draw();
}
function devCalc(){
 const F=[],D=[],O=[],A=[],bajos=[];const rutas=[];
 PATHS.forEach(p=>{const R=DEV.rutas[p.id],a=S.autoeval[p.id];if(!R||!a)return;rutas.push(p);
  let ok=0,tot=0;p.courses.forEach(c=>c.lessons.forEach(l=>{const d=S.done[l.id];if(d&&d.total){ok+=d.score;tot+=d.total;}}));
  p._ej=tot?Math.round(ok/tot*100):null;
  R.items.forEach(it=>{const v=a.r[it.id];if(v==null)return;const tag={ruta:p.title,color:p.color};
   if(v>=3){F.push([it.F,tag]);O.push([it.O,tag]);}else{D.push([it.D,tag]);A.push([it.A,tag]);bajos.push({v,it,p});}});});
 bajos.sort((a,b)=>a.v-b.v);
 const vistos={},areas=[];bajos.forEach(b=>{if(areas.length<3&&!vistos[b.it.lec]){vistos[b.it.lec]=1;areas.push(b);}});
 return {F,D,O,A,areas,rutas};
}
function vDevolucion(){
 const c=devCalc();const total=Object.keys(DEV.rutas).length;
 if(!c.rutas.length)return `<button class="back" data-go="rutas">← Rutas</button><h1>Tu devolución</h1><p class="muted">Todavía no hiciste ninguna autoevaluación. Está al final de cada ruta.</p>`;
 const L=(arr,cls)=>arr.length?`<ul style="margin:8px 0 0;padding-left:18px;display:grid;gap:6px">${arr.map(([t,g])=>`<li>${esc(t)} <span class="muted" style="font-size:12px">· ${esc(g.ruta)}</span></li>`).join("")}</ul>`:`<p class="muted" style="margin:8px 0 0">${cls}</p>`;
 const lec=id=>{for(const p of PATHS)for(const co of p.courses){const l=co.lessons.find(x=>x.id===id);if(l)return {l,co};}return null;};
 const lectura=c.F.length>=c.D.length?`Tenés más fortalezas que debilidades en lo que autoevaluaste. El trabajo está en sostenerlas y en ocuparte de ${c.D.length===1?"la que falta":"las que faltan"}.`:`Hoy aparecen más debilidades que fortalezas. Es un punto de partida honesto: elegí una de las áreas de abajo y trabajala un mes antes de pasar a otra.`;
 return `<button class="back" data-go="progreso">← Tu progreso</button>
 <div class="eyebrow">Devolución · ${c.rutas.length} de ${total} rutas</div><h1 style="font-size:32px;margin:6px 0 8px">${S.name?esc(S.name.split(" ")[0])+", esta es tu devolución":"Tu devolución"}</h1>
 <p style="max-width:62ch;margin:0 0 6px">${lectura}</p>
 <p class="muted" style="max-width:62ch;margin:0 0 18px;font-size:14px">Sale de cómo te describiste. Las fortalezas y debilidades son tuyas; las oportunidades y amenazas, lo que eso genera en tu equipo.</p>
 <div class="grid g2">
  <div class="card" style="padding:16px 18px;border-left:5px solid #3F7D4E"><b>Fortalezas</b>${L(c.F,"Todavía ninguna marcada como hábito.")}</div>
  <div class="card" style="padding:16px 18px;border-left:5px solid #B3261E"><b>Debilidades</b>${L(c.D,"No marcaste ninguna. Buen momento para pedirle a alguien del equipo que responda pensando en vos.")}</div>
  <div class="card" style="padding:16px 18px;border-left:5px solid #2F6DB0"><b>Oportunidades en tu equipo</b>${L(c.O,"Aparecen a medida que se consolidan tus fortalezas.")}</div>
  <div class="card" style="padding:16px 18px;border-left:5px solid #B87503"><b>Amenazas en tu equipo</b>${L(c.A,"Sin amenazas a la vista en lo que autoevaluaste.")}</div>
 </div>
 <section><h2>Áreas a trabajar</h2>${c.areas.length?`<div style="display:grid;gap:10px">${c.areas.map((b,k)=>{const x=lec(b.it.lec);return `<div class="card" style="padding:14px 16px;display:grid;gap:6px"><div class="eyebrow">${k+1} · ${esc(b.p.title)}</div><b>${esc(b.it.D)}</b>${x?`<div>Repasá <a href="#curso-${x.co.id}">${esc(x.l.title)}</a> <span class="muted">· ${esc(x.co.title)}</span></div>`:""}</div>`;}).join("")}</div>`:`<p class="muted">No marcaste áreas débiles. Para contrastar, pedile a alguien del equipo que responda las mismas preguntas pensando en vos.</p>`}</section>
 <section><h2>Rutas incluidas</h2><div style="display:grid;gap:6px">${c.rutas.map(p=>`<div>${p.icon} ${esc(p.title)} <span class="muted" style="font-size:13px">· autoevaluada el ${esc(S.autoeval[p.id].date.split("-").reverse().join("/"))}${p._ej!=null?` · ${p._ej}% de aciertos en los ejercicios`:""}</span></div>`).join("")}${PATHS.filter(p=>DEV.rutas[p.id]&&!S.autoeval[p.id]).map(p=>`<div class="muted">${p.icon} ${esc(p.title)} · <a href="#ruta-${p.id}">todavía sin autoevaluar</a></div>`).join("")}</div></section>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn" id="copyDev">Copiar mi devolución</button></div>
 <p class="muted" style="font-size:13px;margin-top:18px">Equipo Panal · Esta devolución se arma en tu navegador con tus respuestas; no se envía a ningún lado.</p>`;}
function devAviso(){return DEV&&Object.keys(S.autoeval).length?`<div class="card" style="padding:16px 18px;margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b style="flex:1">Tu devolución está lista: fortalezas, debilidades y áreas a trabajar.</b><button class="btn miel" data-go="devolucion">Ver tu devolución</button></div>`:"";}
function devTexto(){const c=devCalc();const b=a=>a.map(([t,g])=>"- "+t+" ("+g.ruta+")").join("\n")||"- (ninguna)";
 return `Mi devolución · Campus Panal\n\nFortalezas\n${b(c.F)}\n\nDebilidades\n${b(c.D)}\n\nOportunidades en mi equipo\n${b(c.O)}\n\nAmenazas en mi equipo\n${b(c.A)}\n\nÁreas a trabajar\n${c.areas.map((x,k)=>(k+1)+". "+x.it.D).join("\n")||"- (ninguna)"}`;}
function route(){
 const h=(location.hash||"#inicio").slice(1)||"inicio";view=h;
 let html;
 if(h==="rutas")html=vRutas(); else if(h.startsWith("ruta-"))html=vRuta(h.slice(5)); else if(h.startsWith("curso-"))html=vCurso(h.slice(6));
 else if(h==="tests")html=vTests(); else if(h==="progreso")html=devAviso()+vProgreso(); else if(h==="panel")html=vPanel(); else if(h==="devolucion"&&DEV)html=vDevolucion(); else {view="inicio";html=vInicio();}
 app.innerHTML=html;
 const tab=view.startsWith("ruta")||view.startsWith("curso")?"rutas":view==="devolucion"?"progreso":view;
 document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===tab));
 const tp=$("#tabPanel");if(tp)tp.style.display=IS_OWNER&&DB?"":"none";
 topStats();
}
function go(v){if(location.hash==="#"+v)route();else location.hash=v;window.scrollTo(0,0);}
addEventListener("hashchange",()=>{const L=$("#layer");if(L.querySelector(".overlay")){stopSpeak();L.innerHTML="";document.body.style.overflow="";}route();window.scrollTo(0,0);});
document.addEventListener("click",e=>{
 const g=e.target.closest("[data-go]");if(g){go(g.dataset.go);return;}
 const t=e.target.closest("#tabs button");if(t){go(t.dataset.v);return;}
 const p=e.target.closest("[data-play]");if(p&&!e.target.closest(".overlay")){play(p.dataset.play);return;}
 const ts=e.target.closest("[data-test]");if(ts){runTest(ts.dataset.test);return;}
 const ae=e.target.closest("[data-autoeval]");if(ae){runAutoeval(ae.dataset.autoeval);return;}
 if(e.target.id==="copyDev")copyText(devTexto());
 if(e.target.id==="resetAll")confirmReset(); if(e.target.id==="editProfile")onboarding(true);
 if(e.target.id==="copySum")copyText(summaryText());
 if(e.target.id==="pnRef")loadPanel();
 if(e.target.id==="pnCsv"&&PANEL.rows)copyText(panelCSV(PANEL.rows.filter(r=>!PANEL.filtro||(r.empresa||"(sin empresa)")===PANEL.filtro)));
});
document.addEventListener("change",e=>{if(e.target.id==="pnEmp"){PANEL.filtro=e.target.value;route();}
});

/* ---------- speech ---------- */
const canSpeak="speechSynthesis" in window;
function speak(text,btn){
 try{
  if(speechSynthesis.speaking){speechSynthesis.cancel();btn&&btn.classList.remove("on");return;}
  const u=new SpeechSynthesisUtterance(text);u.lang="es-AR";u.rate=1;
  const v=speechSynthesis.getVoices().find(v=>/es[-_](AR|419|MX|US)/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;
  u.onend=()=>btn&&btn.classList.remove("on");btn&&btn.classList.add("on");speechSynthesis.speak(u);
 }catch(e){toast("El audio no está disponible en este navegador.");}
}
function stopSpeak(){try{canSpeak&&speechSynthesis.cancel();}catch(e){}}
function stepText(s){
 switch(s.t){case "card":return s.h+". "+strip(s.p);case "scene":return s.lines.map(l=>s.who[l[0]].split("·")[0]+" dice: "+l[1]).join(" ")+" "+s.q+" "+s.o.map(o=>o[0]).join(". ");
 case "quiz":return s.q+" "+s.o.map((o,i)=>"Opción "+(i+1)+": "+o[0]).join(". ");case "order":case "match":case "reflect":return s.q;case "take":return "Para llevar: "+s.pts.join(". ");}return "";
}

/* ---------- player ---------- */
const KIND={card:"Concepto",scene:"Escena",quiz:"Pregunta",order:"Ejercicio · Ordenar",match:"Ejercicio · Unir",reflect:"Reflexión",take:"Para llevar"};
function play(id){
 const L=LBY[id];if(!L)return;
 let i=0,score=0,total=0,gained=0,perfect=true;
 const layer=$("#layer");
 layer.innerHTML=`<div class="overlay" role="dialog" aria-label="Lección"><div class="ph"><button class="x" id="pClose" aria-label="Cerrar">✕</button><div class="segs">${L.steps.map(()=>"<i></i>").join("")}</div>${canSpeak?`<button class="listen" id="pListen">🔊 Escuchar</button>`:""}</div><div class="pbody"><div class="pinner" id="pBody"></div></div><div class="pf" id="pFoot"><div class="pinner"><div class="fb" id="pFb"></div><button class="btn" id="pNext">Continuar</button></div></div></div>`;
 document.body.style.overflow="hidden";
 const body=$("#pBody"),foot=$("#pFoot"),fb=$("#pFb"),next=$("#pNext");
 $("#pClose").onclick=close;
 if(canSpeak)$("#pListen").onclick=e=>speak(stepText(L.steps[i]),e.currentTarget);
 function close(){stopSpeak();layer.innerHTML="";document.body.style.overflow="";route();}
 function setFoot(state,msg,enabled){foot.className="pf"+(state?" "+state:"");fb.innerHTML=msg||"";next.disabled=!enabled;}
 function award(ok){total++;if(ok){score++;gained+=10;}else perfect=false;}
 function render(){
  stopSpeak();const l=$("#pListen");l&&l.classList.remove("on");
  document.querySelectorAll(".segs i").forEach((s,k)=>s.classList.toggle("on",k<=i));
  const s=L.steps[i];body.parentElement.parentElement.scrollTop=0;
  next.textContent=i===L.steps.length-1?"Terminar lección":"Continuar";
  const head=`<div class="stepk">${KIND[s.t]}</div>`;
  if(s.t==="card"){body.innerHTML=`${head}<div class="card concept"><h2 class="steph">${esc(s.h)}</h2><div class="stepp">${s.p}</div></div>`;setFoot("","",true);}
  else if(s.t==="take"){body.innerHTML=`${head}<div class="card concept" style="background:var(--aviso);border-color:var(--aviso-borde)"><h2 class="steph">🍯 Lo que te llevás</h2><ul class="take" style="padding-left:20px;margin:0">${s.pts.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>`;setFoot("","",true);}
  else if(s.t==="quiz"||s.t==="scene"){
   let pre="";
   if(s.t==="scene"){pre=`<div class="card chat" id="chat"><div class="muted" style="font-size:13px">${Object.values(s.who).map(esc).join(" &nbsp;·&nbsp; ")}</div></div>`;}
   body.innerHTML=`${head}${pre}<h2 class="steph" style="font-size:24px;margin-top:${s.t==="scene"?"22px":"0"};${s.t==="scene"?"opacity:0":""}" id="qh">${esc(s.q)}</h2><div class="opts" id="opts" style="${s.t==="scene"?"opacity:0":""}">${s.o.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join("")}</div>`;
   setFoot("","Elegí una opción",false);
   if(s.t==="scene"){const chat=$("#chat");let k=0;const tick=()=>{if(!chat.isConnected)return;if(k<s.lines.length){const [w,t]=s.lines[k];const d=document.createElement("div");d.className="bub "+w;d.innerHTML=`<small>${esc(s.who[w].split("·")[0])}</small>${esc(t)}`;chat.appendChild(d);k++;setTimeout(tick,650);}else{["#qh","#opts"].forEach(q=>{const el=$(q);if(!el)return;el.style.transition="opacity .3s";el.style.opacity=1;});}};setTimeout(tick,250);}
   body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    const o=s.o[+b.dataset.k];const ok=!!o[1];award(ok);
    body.querySelectorAll(".opt").forEach((x,k)=>{x.disabled=true;const oo=s.o[k];if(oo[1])x.classList.add("ok");});
    if(!ok)b.classList.add("err");
    b.insertAdjacentHTML("beforeend",`<span class="ofb">${esc(o[2])}</span>`);
    if(!ok){const c=body.querySelector(".opt.ok");c&&c.insertAdjacentHTML("beforeend",`<span class="ofb">${esc(s.o[+c.dataset.k][2])}</span>`);}
    setFoot(ok?"ok":"err",ok?"<b>¡Bien!</b> +10 🍯":"<b>Casi.</b> Mirá la respuesta correcta.",true);
   });
  }
  else if(s.t==="order"){
   const pool=shuffle(s.items.map((t,k)=>({t,k})));let ans=[];
   if(pool.every((p,k)=>p.k===k))pool.reverse();
   const draw=(checked)=>{
    body.innerHTML=`${head}<h2 class="steph" style="font-size:24px">${esc(s.q)}</h2><div class="muted" style="font-size:14px">Tocá los elementos en el orden correcto. Tocá uno ya ubicado para devolverlo.</div><div class="answer" id="ans">${ans.length?ans.map((a,k)=>`<button class="tile ${checked?(a.k===k?"ok":"err"):""}" data-a="${k}"><span class="k">${k+1}</span>${esc(a.t)}</button>`).join(""):`<span class="muted" style="font-size:14px;padding:8px">Tu orden aparece acá</span>`}</div><div class="pool">${pool.map((p,k)=>`<button class="tile" data-p="${k}">${esc(p.t)}</button>`).join("")}</div>${checked&&!ans.every((a,k)=>a.k===k)?`<div class="card" style="padding:16px;margin-top:6px"><b>Orden correcto</b><ol style="margin:8px 0 0">${s.items.map(t=>`<li>${esc(t)}</li>`).join("")}</ol></div>`:""}`;
    if(checked)return;
    body.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ans.push(pool.splice(+b.dataset.p,1)[0]);draw();upd();});
    body.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{pool.push(ans.splice(+b.dataset.a,1)[0]);draw();upd();});
   };
   let checked=false;
   const upd=()=>{if(!checked)setFoot("",ans.length===s.items.length?"¿Listo? Comprobá tu orden.":"Ordená todos los elementos",ans.length===s.items.length);next.textContent="Comprobar";};
   draw();upd();
   next.dataset.mode="check";
   next.onclick=()=>{
    if(next.dataset.mode==="check"){checked=true;const ok=ans.every((a,k)=>a.k===k);award(ok);draw(true);setFoot(ok?"ok":"err",ok?"<b>¡Orden perfecto!</b> +10 🍯":"<b>Casi.</b> Revisá el orden correcto.",true);next.dataset.mode="";next.textContent=i===L.steps.length-1?"Terminar lección":"Continuar";}
    else{next.onclick=advance;advance();}
   };
   return;
  }
  else if(s.t==="match"){
   const left=shuffle(s.pairs.map((p,k)=>({t:p[0],a:p[1],k})));const right=shuffle(s.pairs.map((p,k)=>({t:p[1],k})));
   let sel=null,errs=0,doneN=0;const doneL=new Set(),doneR=new Set();
   body.innerHTML=`${head}<h2 class="steph" style="font-size:24px">${esc(s.q)}</h2><div class="muted" style="font-size:14px">Tocá un elemento de la izquierda y después su pareja de la derecha.</div><div class="mcols"><div class="mcol">${left.map((x,k)=>`<button class="tile" data-l="${k}">${esc(x.t)}</button>`).join("")}</div><div class="mcol">${right.map((x,k)=>`<button class="tile" data-r="${k}">${esc(x.t)}</button>`).join("")}</div></div>`;
   setFoot("","Uní todas las parejas",false);
   body.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{if(doneL.has(+b.dataset.l))return;body.querySelectorAll("[data-l]").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");sel=+b.dataset.l;});
   body.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{
    const r=+b.dataset.r;if(sel===null||doneR.has(r))return;const L0=left[sel];
    if(right[r].t===L0.a){doneL.add(sel);doneR.add(r);body.querySelector(`[data-l="${sel}"]`).className="tile done";b.className="tile done";sel=null;doneN++;
     if(doneN===s.pairs.length){const ok=errs===0;award(ok);setFoot(ok?"ok":"err",ok?"<b>¡Sin errores!</b> +10 🍯":`<b>Completado</b> con ${errs} ${errs===1?"error":"errores"}.`,true);}
    }else{errs++;b.classList.add("shake","err");setTimeout(()=>b.classList.remove("shake","err"),400);}
   });
  }
  else if(s.t==="reflect"){
   body.innerHTML=`${head}<div class="card concept"><h2 class="steph" style="font-size:24px">✍️ ${esc(s.q)}</h2><p class="muted" style="margin-top:-4px">Tu respuesta es privada y se guarda en tu bitácora de Progreso.</p><textarea id="refl" placeholder="Escribí acá…">${esc(S.refl[L.id]||"")}</textarea></div>`;
   setFoot("","Opcional, pero ayuda a fijar lo aprendido",true);
   $("#refl").oninput=e=>{S.refl[L.id]=e.target.value;save();};
  }
  next.onclick=advance;
 }
 function advance(){if(i<L.steps.length-1){i++;render();}else finish();}
 function finish(){
  stopSpeak();const first=!S.done[L.id];const bonus=first?20:5;gained+=bonus;
  S.xp+=gained;S.done[L.id]={date:today(),score,total};S.hist.push({id:L.id,date:today(),score,total,min:L.min});
  const nb=checkBadges();save();topStats();track("leccion",L.title+" ("+score+"/"+total+")");
  const st=streak();const nx=recommended();
  $(".ph .segs").innerHTML=L.steps.map(()=>"<i class='on'></i>").join("");
  body.innerHTML=`<div class="endscr"><div class="big">🍯</div><h1 style="font-size:32px;margin:10px 0 6px">¡Lección completada!</h1><p class="muted" style="margin:0">${esc(L.title)}</p>
  <div class="endstats"><div class="card"><b>+${gained}</b><span class="muted">miel</span></div><div class="card"><b>${score}/${total}</b><span class="muted">aciertos</span></div><div class="card"><b>🔥 ${st}</b><span class="muted">${st===1?"día":"días"} de racha</span></div></div>
  ${nb.length?`<div class="card" style="padding:16px;max-width:420px;margin:0 auto 20px;background:var(--aviso);border-color:var(--aviso-borde)"><b>¡Nueva insignia!</b><div style="margin-top:6px">${nb.map(id=>{const b=BADGES.find(x=>x.id===id);return `${b.i} ${esc(b.n)}`;}).join(" · ")}</div></div>`:""}
  ${nx?`<p class="muted">Próxima lección sugerida: <b style="color:var(--carbon)">${esc(nx.title)}</b></p>`:""}</div>`;
  foot.className="pf";fb.innerHTML="";next.disabled=false;
  if(nx){next.textContent="Siguiente lección →";next.onclick=()=>play(nx.id);fb.innerHTML=`<button class="btn ghost" id="pDone">Volver al inicio</button>`;$("#pDone").onclick=()=>{close();go("inicio");};}
  else{next.textContent="Volver al inicio";next.onclick=()=>{close();go("inicio");};}
  burst();
 }
 render();
}

/* ---------- tests ---------- */
function runTest(id){
 const T=TESTS.find(t=>t.id===id);let i=0;const tally={};
 const layer=$("#layer");
 layer.innerHTML=`<div class="overlay" role="dialog" aria-label="Test"><div class="ph"><button class="x" id="tClose" aria-label="Cerrar">✕</button><div class="segs">${T.qs.map(()=>"<i></i>").join("")}</div></div><div class="pbody"><div class="pinner" id="tBody"></div></div></div>`;
 document.body.style.overflow="hidden";
 const close=()=>{layer.innerHTML="";document.body.style.overflow="";route();};
 $("#tClose").onclick=close;const body=$("#tBody");
 const draw=()=>{
  document.querySelectorAll(".segs i").forEach((s,k)=>s.classList.toggle("on",k<=i));
  const [q,opts]=T.qs[i];
  body.innerHTML=`<div class="stepk">${T.icon} ${esc(T.title)} · ${i+1} de ${T.qs.length}</div><h2 class="steph">${esc(q)}</h2><div class="opts">${shuffle(opts).map(o=>`<button class="opt" data-v="${esc(o[1])}">${esc(o[0])}</button>`).join("")}</div>`;
  body.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{tally[b.dataset.v]=(tally[b.dataset.v]||0)+1;b.classList.add("ok");setTimeout(()=>{i++;i<T.qs.length?draw():result();},220);});
 };
 const result=()=>{
  const top=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0][0];const first=!S.tests[id];S.tests[id]=top;if(first)S.xp+=15;const nb=checkBadges();save();topStats();track("test",T.title+": "+T.res[top].n);
  const r=T.res[top];const max=T.qs.length;
  body.innerHTML=`<div class="endscr" style="text-align:left;max-width:600px;margin:0 auto"><div class="stepk">Tu perfil</div><h1 style="font-size:36px;margin-bottom:12px">${T.icon} ${esc(r.n)}</h1><p class="stepp">${esc(r.d)}</p>
  <div class="card" style="padding:18px;margin:18px 0;background:var(--aviso);border-color:var(--aviso-borde)"><b>💡 Para practicar esta semana</b><p style="margin:6px 0 0">${esc(r.tip)}</p></div>
  <div class="card" style="padding:18px"><b>Tu distribución</b>${Object.keys(T.res).map(k=>`<div style="margin-top:10px;font-size:14px"><div style="display:flex;justify-content:space-between"><span>${esc(T.res[k].n)}</span><span class="muted">${tally[k]||0}</span></div><div class="bar"><i style="width:${(tally[k]||0)/max*100}%"></i></div></div>`).join("")}</div>
  ${first?`<p class="muted">+15 🍯 por completar el test${nb.length?" · ¡nueva insignia!":""}</p>`:""}
  <div style="margin-top:18px"><button class="btn" id="tBack">Listo</button></div></div>`;
  $("#tBack").onclick=close;if(first)burst();
 };
 draw();
}

/* ---------- onboarding & reset ---------- */
function onboarding(edit){
 const layer=$("#layer");let role=S.role,goal=S.goal;
 layer.innerHTML=`<div class="modal"><div class="card">
  <svg width="48" height="48" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l15.6 9v18L20 38 4.4 29V11z" fill="var(--miel)"/><path d="M20 11l7.8 4.5v9L20 29l-7.8-4.5v-9z" fill="var(--carbon)"/></svg>
  <h1 style="font-size:28px;margin:10px 0 6px">${edit?"Tu perfil":SITE.welcome}</h1>
  <p class="muted" style="margin:0 0 18px">${edit?"Ajustá tus datos y tu meta diaria.":SITE.intro}</p>
  <form id="obForm">
  <label class="l" for="obName">Nombre y apellido <span style="color:var(--err)">*</span></label><input type="text" id="obName" value="${esc(S.name)}" placeholder="Ej.: Laura Fernández" maxlength="60" required autocomplete="name">
  <label class="l" for="obEmp">Empresa <span style="color:var(--err)">*</span></label><input type="text" id="obEmp" value="${esc(S.empresa)}" placeholder="¿En qué empresa trabajás?" maxlength="60" required autocomplete="organization">
  ${CONFIG.sheetUrl||CONFIG.formUrlTemplate?`<label class="l" for="obMail">Email <span class="muted" style="font-weight:400">(para que Panal registre tu avance)</span></label><input type="text" id="obMail" value="${esc(S.email)}" placeholder="nombre@empresa.com" maxlength="80">`:""}
  ${REGISTRA&&!edit?AVISO_DATOS:""}
  <label class="l">¿Cuál es tu rol?</label><div class="chips" id="obRole">${[["colaborador","Colaborador/a"],["lider","Líder de equipo"],["duenio","Dueño/a"]].map(([k,v])=>`<button type="button" data-k="${k}" class="${role===k?"on":""}">${v}</button>`).join("")}</div>
  <label class="l">Meta diaria</label><div class="chips" id="obGoal">${[[5,"5 min · Tranqui"],[10,"10 min · Constante"],[15,"15 min · Intensa"]].map(([k,v])=>`<button type="button" data-k="${k}" class="${goal===k?"on":""}">${v}</button>`).join("")}</div>
  <div id="obErr" role="alert" style="color:var(--err);font-size:14px;font-weight:500;margin:-6px 0 12px;min-height:0"></div>
  <p class="muted" style="font-size:12px;margin:0 0 12px"><span style="color:var(--err)">*</span> Campos obligatorios</p>
  <button class="btn miel" style="width:100%" type="submit">${edit?"Guardar":"Empezar a aprender →"}</button></form>${edit?"":`<p style="text-align:center;margin:14px 0 0;font-size:14px"><a href="../" id="obVolver" style="color:var(--gris)">← Volver sin registrarme</a></p>`}</div></div>`;
 if($("#obVolver"))$("#obVolver").onclick=e=>{const v=document.querySelector(".brandbar .volver");if(v){e.preventDefault();v.click();}};
 $("#obRole").onclick=e=>{const b=e.target.closest("button");if(!b)return;role=b.dataset.k;[...$("#obRole").children].forEach(x=>x.classList.toggle("on",x===b));};
 $("#obGoal").onclick=e=>{const b=e.target.closest("button");if(!b)return;goal=+b.dataset.k;[...$("#obGoal").children].forEach(x=>x.classList.toggle("on",x===b));};
 $("#obForm").onsubmit=e=>{e.preventDefault();
  const nm=$("#obName").value.trim().replace(/\s+/g," "),em=$("#obEmp").value.trim().replace(/\s+/g," ");const errs=[];
  $("#obName").style.borderColor="";$("#obEmp").style.borderColor="";
  if(nm.split(" ").filter(w=>w.length>=2).length<2){errs.push("Completá tu nombre y apellido.");$("#obName").style.borderColor="var(--err)";}
  if(em.length<2){errs.push("Completá el nombre de tu empresa.");$("#obEmp").style.borderColor="var(--err)";}
  if(REGISTRA&&!edit&&!$("#obOk").checked)errs.push("Para registrar tu avance tenés que aceptar el aviso de datos.");
  if(errs.length){$("#obErr").textContent=errs.join(" ");(errs[0].includes("nombre y")?$("#obName"):$("#obEmp")).focus();return;}
  $("#obName").value=nm;$("#obEmp").value=em;S.name=$("#obName").value.trim();S.empresa=$("#obEmp").value.trim();if($("#obMail"))S.email=$("#obMail").value.trim();S.role=role;S.goal=goal;S.onboarded=true;if(REGISTRA&&$("#obOk")&&$("#obOk").checked)S.consent=true;save();track("perfil","alta o edición de perfil");layer.innerHTML="";route();};
}
function confirmReset(){
 const layer=$("#layer");
 layer.innerHTML=`<div class="modal"><div class="card"><h2 style="font-size:24px">¿Reiniciar todo tu progreso?</h2><p class="muted">Se borran tus lecciones completadas, racha, miel, insignias, resultados de tests y reflexiones guardadas en este navegador.</p><div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn ghost" id="rNo">Cancelar</button><button class="btn" style="background:var(--err)" id="rYes">Sí, reiniciar</button></div></div></div>`;
 $("#rNo").onclick=()=>layer.innerHTML="";
 $("#rYes").onclick=()=>{const u=S.uid;S=Object.assign({},blank,{uid:u,refl:{}});save();layer.innerHTML="";onboarding();go("inicio");};
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const x=$("#pClose")||$("#tClose");x&&x.click();}});

route();
if(!S.onboarded||!S.name||!S.empresa)onboarding(S.onboarded);
})();
