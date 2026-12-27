/* Panal · La Mano Escondida · motor de escenarios de conducta
   Para las causas que no se miden en pesos (temor al error, inconstancia, objetivos,
   comunicación con los clientes, clima interno). Mantiene los cuatro pasos de los escenarios
   con números, con otro contenido:
     1. Cómo lo hacés hoy: el dueño se describe en tres o cuatro afirmaciones.
     2. Antes de mirar: una escena y qué haría.
     3. Lo que pasa: cómo sigue la historia con esa decisión, al lado de la alternativa.
        El punto ciego es la distancia entre cómo se describió y lo que eligió.
     4. Qué podés hacer: hábitos concretos, con el tiempo que cuestan por semana.
   Todo corre en el navegador. Lo único que puede salir es la apuesta, si la persona acepta sumarla (ver medicion.js). */
(function(){
"use strict";
/* Barra de navegación del sitio, igual que en el resto de Panal */
const BARRA='<div class="brandbar"><div class="in"><a class="logo" href="../../" style="text-decoration:none;color:inherit" aria-label="Panal, inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.69 9.87 15.69 14.13 12.00 16.27 8.31 14.13 8.31 9.87 12.00 7.73z" fill="var(--honey)"/><path d="M23.60 9.87 23.60 14.13 19.91 16.27 16.21 14.13 16.21 9.87 19.91 7.73zM19.65 16.71 19.65 20.98 15.95 23.11 12.26 20.98 12.26 16.71 15.95 14.58zM11.74 16.71 11.74 20.98 8.05 23.11 4.35 20.98 4.35 16.71 8.05 14.58zM7.79 9.87 7.79 14.13 4.09 16.27 0.40 14.13 0.40 9.87 4.09 7.73zM11.74 3.02 11.74 7.29 8.05 9.42 4.35 7.29 4.35 3.02 8.05 0.89zM19.65 3.02 19.65 7.29 15.95 9.42 12.26 7.29 12.26 3.02 15.95 0.89z" fill="var(--ink)"/></svg>Panal</a><nav class="toc" aria-label="Secciones"><a href="../../eslabones/" data-n="eslabones">Eslabones</a><a href="../" data-n="manoEscondida" aria-current="page">La Mano Escondida</a><a href="../../campus/" data-n="campus">Campus</a></nav></div></div>';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const ESCALA=[[2,"Casi siempre"],[1,"A veces"],[0,"Casi nunca"]];

function escenario(C){
  const app=$("app");
  if(!document.querySelector(".brandbar"))app.insertAdjacentHTML("beforebegin",BARRA);
  app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie}</span><h1>${C.titulo}</h1><p class="lede">${C.lede}</p></header>
<section class="paso" id="p1" aria-labelledby="t1"><span class="pn">Paso 1 de 4</span><h2 id="t1">Cómo lo hacés hoy</h2>
  <p>${C.espejo.intro}</p>
  <div class="espejo">${C.espejo.items.map((it,i)=>`<div class="item"><p>${it}</p><div class="chips" id="e${i}" role="group" aria-label="${esc(it)}">${
    ESCALA.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</div></div>`).join("")}</div>
  <p class="base" id="base">Respondé las ${C.espejo.items.length} para seguir.</p>
  <button class="btn main" type="button" id="ir2" disabled>Seguir →</button></section>
<section class="paso" id="p2" hidden aria-labelledby="t2"><span class="pn">Paso 2 de 4 · Antes de mirar</span><h2 id="t2">${C.escena.titulo}</h2>
  <p>${C.escena.intro}</p>
  <div class="escena"><span class="quien">${C.escena.quien}</span>${C.escena.lineas.map(([q,t])=>`<div class="linea"><b>${q}</b><span>${t}</span></div>`).join("")}</div>
  <p><b>${C.escena.pregunta}</b></p>
  <div class="opciones" id="apuesta" role="group" aria-label="Tu decisión">${C.escena.opciones.map((o,i)=>`<button type="button" data-a="${i}" aria-pressed="false">${o.txt}</button>`).join("")}</div>
  <button class="btn main" type="button" id="ir3" disabled>Ver cómo sigue →</button></section>
<section class="paso" id="p3" hidden aria-labelledby="t3"><span class="pn">Paso 3 de 4 · Lo que pasa</span><h2 id="t3">${C.tituloResultado}</h2>
  <div class="veredicto" id="veredicto" aria-live="polite"></div>
  <div class="dos" id="dos"></div>
  <div class="lectura" id="porque"></div>
  <div class="causa" id="causa"></div>
  <button class="btn main" type="button" id="ir4">Probar qué podés hacer →</button></section>
<section class="paso" id="p4" hidden aria-labelledby="t4"><span class="pn">Paso 4 de 4 · Qué podés hacer</span><h2 id="t4">Elegís un hábito, mirás qué cambia</h2>
  <p>${C.introPalancas}</p>
  <div class="palancas">${C.palancas.map(p=>`<div class="palanca"><input type="checkbox" id="${p.id}"><label for="${p.id}"><b>${p.titulo}</b></label><span class="d">${p.desc}</span><span class="costo" style="grid-column:2">${p.minutos?`Te cuesta ${p.minutos} minutos por semana, más o menos.`:"No lleva tiempo: lleva costumbre."}</span></div>`).join("")}</div>
  <div class="veredicto" id="veredicto2" aria-live="polite"></div>
  <div class="lectura" id="lectura"></div>
  <div class="chips"><a class="btn" href="../">Volver a La Mano Escondida</a>${(C.enlaces||[]).map(([h,t])=>`<a class="btn" href="${h}">${t}</a>`).join("")}<button class="btn" type="button" id="reiniciar">Empezar de nuevo</button></div></section>
<footer><span><b>Panal</b> · La Mano Escondida. Escenario para pensar: las consecuencias son las habituales en situaciones así, no una predicción sobre tu empresa.</span>
  <span>Todo queda en tu navegador. No se envía ni se guarda nada de lo que elegís.</span></footer>`;

  const resp=C.espejo.items.map(()=>null);let apuesta=null;
  const puntaje=()=>resp.reduce((a,b)=>a+(b||0),0)/(2*resp.length); // 0 a 1: cómo se describe
  const nivel=p=>p>=0.67?2:p>=0.34?1:0; // 2 = se describe bien, 0 = se describe con problemas

  function causaHtml(){
    const c=C.causas||[];if(!c.length)return"";
    const n=c.map(x=>`<b>${x}</b>`),lista=n.length>1?n.slice(0,-1).join(", ")+" y "+n[n.length-1]:n[0];
    return `<span class="pn">Esto tiene nombre</span><p>Lo que acabás de ver ${c.length>1?"toca dos de las causas":"es una de las causas"} más comunes por las que las PyMEs no alcanzan el éxito: ${lista}.</p>`+
      (C.campus?`<p><a href="${C.campus[0]}">${C.campus[1]} →</a></p>`:"")+
      `<p><a href="../../eslabones/test/">¿Cómo está tu empresa en el resto? Hacé el test del hexágono →</a></p>`;
  }
  const lineaTiempo=(pasos,mala)=>`<ol class="linea-tiempo">${pasos.map(([c,t])=>`<li><span class="cuando${mala?" mal":""}">${c}</span><span>${t}</span></li>`).join("")}</ol>`;

  function resultado(){
    const o=C.escena.opciones[+apuesta],mejor=C.escena.opciones.find(x=>x.mejor);
    const nv=nivel(puntaje()),ok=!!o.mejor;
    let pc;
    if(ok&&nv===2) pc="Te describiste bien y elegiste en consecuencia. El riesgo está en los días en que no tenés tiempo: ahí todos volvemos al hábito viejo.";
    else if(ok) pc="Elegiste bien en la escena, pero en el paso 1 te describiste con dudas. Saber qué conviene no alcanza si no se vuelve costumbre.";
    else if(nv===2) pc="<b>Acá está tu punto ciego:</b> en el paso 1 te describiste bien, pero en la escena elegiste lo contrario. Así se ve desde afuera.";
    else pc="Te describiste con dudas y la escena lo confirmó. Es el punto de partida más honesto que hay.";
    $("veredicto").innerHTML=`<span class="big ${ok?"ok":"neg"}">${o.titular}</span><p>${pc}</p>`;
    $("dos").innerHTML=`<div><h3>Con lo que elegiste</h3>${lineaTiempo(o.sigue,!ok)}</div>`+
      (ok?"":`<div><h3>${mejor.alternativa||"Si hacías otra cosa"}</h3>${lineaTiempo(mejor.sigue,false)}</div>`);
    $("porque").innerHTML=C.porque;
    $("causa").innerHTML=causaHtml();
    if(window.PanalMedir)PanalMedir.ofrecer({apuesta,resultado:ok?"mejor":"otra",extra:nv});
  }
  function palancas(){
    const sel=C.palancas.filter(p=>$(p.id).checked),min=sel.reduce((a,p)=>a+p.minutos,0);
    $("veredicto2").innerHTML=sel.length?`<span class="big">Te cuesta unos ${min} minutos por semana.</span><p>${sel.map(p=>p.cambia).join(" ")}</p>`:`<span class="big">Elegí uno o más hábitos.</span>`;
    $("lectura").innerHTML=C.lectura(sel.map(p=>p.id));
  }
  function mostrar(id){const el=$(id);el.hidden=false;el.scrollIntoView({behavior:"smooth",block:"start"})}

  C.espejo.items.forEach((_,i)=>$("e"+i).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    resp[i]=+b.dataset.v;[...$("e"+i).children].forEach(x=>x.setAttribute("aria-pressed",x===b));
    const listo=resp.every(v=>v!==null);$("ir2").disabled=!listo;
    $("base").textContent=listo?C.espejo.lectura(nivel(puntaje())):`Respondé las ${resp.length} para seguir.`;
    if(!$("p3").hidden)resultado()}));
  $("apuesta").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;apuesta=b.dataset.a;
    [...$("apuesta").children].forEach(x=>x.setAttribute("aria-pressed",x===b));$("ir3").disabled=false;if(!$("p3").hidden)resultado()});
  C.palancas.forEach(p=>$(p.id).addEventListener("input",palancas));
  $("ir2").addEventListener("click",()=>mostrar("p2"));
  $("ir3").addEventListener("click",()=>{resultado();mostrar("p3")});
  $("ir4").addEventListener("click",()=>{palancas();mostrar("p4")});
  $("reiniciar").addEventListener("click",()=>{["p2","p3","p4"].forEach(i=>$(i).hidden=true);
    resp.fill(null);apuesta=null;document.querySelectorAll("#app [aria-pressed]").forEach(x=>x.setAttribute("aria-pressed","false"));
    $("ir2").disabled=true;$("ir3").disabled=true;$("base").textContent=`Respondé las ${resp.length} para seguir.`;
    C.palancas.forEach(p=>$(p.id).checked=false);$("p1").scrollIntoView({behavior:"smooth"})});
}
window.PanalDecision={escenario};
})();
