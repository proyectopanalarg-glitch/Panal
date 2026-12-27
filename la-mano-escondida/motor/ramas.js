/* Panal · La Mano Escondida · motor de escenarios con ramas
   La persona elige el rubro de su empresa y toma decisiones encadenadas: cada elección
   lleva a otra escena. Cuatro indicadores cualitativos (sin cifras) muestran cómo va la
   empresa, y algunas decisiones tienen consecuencias que aparecen más adelante.
   Al volver a jugar en la misma visita cambia el contexto, así el mismo camino no da
   siempre igual. Todo corre en el navegador: no se envía ni se guarda nada. */
(function(){
"use strict";
const BARRA='<div class="brandbar"><div class="in"><a class="logo" href="../../" style="text-decoration:none;color:inherit" aria-label="Panal, inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.69 9.87 15.69 14.13 12.00 16.27 8.31 14.13 8.31 9.87 12.00 7.73z" fill="var(--honey)"/><path d="M23.60 9.87 23.60 14.13 19.91 16.27 16.21 14.13 16.21 9.87 19.91 7.73zM19.65 16.71 19.65 20.98 15.95 23.11 12.26 20.98 12.26 16.71 15.95 14.58zM11.74 16.71 11.74 20.98 8.05 23.11 4.35 20.98 4.35 16.71 8.05 14.58zM7.79 9.87 7.79 14.13 4.09 16.27 0.40 14.13 0.40 9.87 4.09 7.73zM11.74 3.02 11.74 7.29 8.05 9.42 4.35 7.29 4.35 3.02 8.05 0.89zM19.65 3.02 19.65 7.29 15.95 9.42 12.26 7.29 12.26 3.02 15.95 0.89z" fill="var(--ink)"/></svg>Panal</a><nav class="toc" aria-label="Secciones"><a href="../../eslabones/" data-n="eslabones">Eslabones</a><a href="../" data-n="manoEscondida" aria-current="page">La Mano Escondida</a><a href="../../campus/" data-n="campus">Campus</a></nav></div></div>';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const IND=[ // indicadores: 0 a 4, arrancan en 2
  ["caja","Caja",["Crítica","Tensa","Justa","Bien","Holgada"]],
  ["clientes","Clientes",["Se van","Flojos","Estables","Crecen","Fieles"]],
  ["equipo","Equipo",["Quemado","Cansado","Normal","Comprometido","Autónomo"]],
  ["tiempo","Tu tiempo",["Agotado","Al límite","Justo","Con aire","Libre para pensar"]]];
const AREAS={Rumbo:["inconstancia","El plan que se cae en marzo"],Caja:["atraso-cliente","Tu cliente grande te paga tarde"],
  Mercado:["bajar-precio","¿Bajar el precio para vender más?"],Equipo:["alguien-clave","Se va alguien clave"],
  Aprendizaje:["temor-al-error","El error que nadie quiere contar"],Contexto:["inflacion-lista","La inflación con tu lista quieta"]};
let jugadas=0; // solo en memoria: se pierde al cerrar la página

function juego(C){
  const app=$("app");
  if(!document.querySelector(".brandbar"))app.insertAdjacentHTML("beforebegin",BARRA);
  let R,est,camino,ecos,paso;

  function inicio(){
    app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie}</span><h1>${C.titulo}</h1><p class="lede">${C.lede}</p></header>
<section class="paso" aria-labelledby="tr"><span class="pn">Antes de empezar</span><h2 id="tr">¿En qué rubro está tu empresa?</h2>
  <p>${C.introRubros}</p>
  <div class="rubros">${Object.entries(C.rubros).map(([id,r])=>`<button type="button" class="rubro" data-r="${id}"><b>${r.nombre}</b><span>${r.desc}</span></button>`).join("")}</div>
</section>
${pie()}`;
    app.querySelectorAll(".rubro").forEach(b=>b.onclick=()=>empezar(b.dataset.r));
  }
  function pie(){return `<footer><span><b>Panal</b> · La Mano Escondida. Escenario para pensar: las consecuencias son las habituales en situaciones así, no una predicción sobre tu empresa.</span><span>Todo queda en tu navegador. No se envía ni se guarda nada de lo que elegís.</span></footer>`}

  function empezar(id){
    jugadas++;R=C.rubros[id];est={caja:2,clientes:2,equipo:2,tiempo:2};camino=[];ecos=[];paso=0;
    const ctx=R.contextos[(jugadas-1)%R.contextos.length];
    aplicar(ctx.efectos);
    app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie} · ${R.nombre}</span><h1>${R.titulo}</h1><p class="lede">${R.presentacion}</p></header>
<div class="tablero" id="tablero" aria-live="polite"></div>
<section class="paso" id="escena" aria-live="polite"></section>
${pie()}`;
    dibujarTablero();
    escena(R.inicio,ctx.texto);
  }
  function aplicar(ef){for(const k in (ef||{}))est[k]=Math.max(0,Math.min(4,est[k]+ef[k]));}
  function dibujarTablero(cambios){
    $("tablero").innerHTML=IND.map(([k,n,lab])=>{const v=est[k],d=cambios&&cambios[k]||0;
      return `<div class="ind${d<0?" baja":d>0?" sube":""}"><span class="n">${n}</span><span class="puntos" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i class="${i<=v?"on":""}"></i>`).join("")}</span><span class="v">${lab[v]}${d?` <span class="flecha">${d>0?"▲":"▼"}</span>`:""}</span></div>`}).join("");
  }
  function escena(id,previa){
    const E=R.escenas[id];paso++;
    const llegan=ecos.filter(e=>e.en===paso);ecos=ecos.filter(e=>e.en!==paso);
    let cambios={};llegan.forEach(e=>{aplicar(e.efectos);for(const k in (e.efectos||{}))cambios[k]=(cambios[k]||0)+e.efectos[k]});
    if(llegan.length)dibujarTablero(cambios);
    const s=$("escena");
    s.innerHTML=`<span class="pn">Decisión ${paso} de ${C.decisiones}</span><h2>${E.titulo}</h2>
      ${previa?`<p class="contexto"><b>Contexto:</b> ${previa}</p>`:""}
      ${llegan.map(e=>`<p class="eco"><b>Lo que vuelve:</b> ${e.texto}</p>`).join("")}
      <p>${E.texto}</p>
      <div class="opciones" role="group" aria-label="Qué hacés">${E.opciones.map((o,i)=>`<button type="button" data-o="${i}">${o.txt}</button>`).join("")}</div>`;
    s.querySelectorAll(".opciones button").forEach(b=>b.onclick=()=>elegir(E,E.opciones[+b.dataset.o]));
    s.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function elegir(E,o){
    aplicar(o.efectos);dibujarTablero(o.efectos);
    camino.push({escena:E.titulo,eleccion:o.txt,area:o.area,resultado:o.resultado});
    if(o.eco)ecos.push({texto:o.eco.texto,efectos:o.eco.efectos,en:o.eco.fin?99:paso+(o.eco.en||2)});
    const s=$("escena");
    s.innerHTML=`<span class="pn">Decisión ${paso} de ${C.decisiones} · Lo que pasa</span><h2>${E.titulo}</h2>
      <p class="elegiste">Elegiste: <b>${o.txt}</b></p><p>${o.resultado}</p>
      <p class="area-tag">Esto se juega en el área <b>${o.area}</b>.</p>
      <button class="btn main" type="button" id="seguir">${o.ir?"Seguir →":"Ver cómo termina el año →"}</button>`;
    $("seguir").onclick=()=>o.ir?escena(o.ir):fin();
  }
  function fin(){
    const quedan=ecos;ecos=[];let cambios={};
    quedan.forEach(e=>{aplicar(e.efectos);for(const k in (e.efectos||{}))cambios[k]=(cambios[k]||0)+e.efectos[k]});
    dibujarTablero(cambios);
    const tot=est.caja+est.clientes+est.equipo+est.tiempo,peor=IND.reduce((a,b)=>est[b[0]]<est[a[0]]?b:a);
    // Se arranca con 8 puntos (2 en cada indicador). Un indicador en cero no deja cerrar el año "más firme".
    const cero=IND.some(([k])=>est[k]===0);
    const tit=tot>=10&&!cero?"Terminaste el año más firme de lo que empezaste":tot>=7?"Terminaste el año entero, con algún frente abierto":"Llegaste a fin de año, pero con varios frentes débiles";
    const areas=[...new Set(camino.map(c=>c.area))];
    $("escena").innerHTML=`<span class="pn">Fin del año</span><h2>Cómo terminó tu año</h2>
      <div class="veredicto"><span class="big ${tot>=7?"ok":"neg"}">${tit}</span>
      <p>Lo más débil al cierre: <b>${peor[1].toLowerCase()}</b> (${peor[2][est[peor[0]]].toLowerCase()}). ${R.cierres[peor[0]]||""}</p></div>
      ${quedan.length?quedan.map(e=>`<p class="eco"><b>Lo que vuelve:</b> ${e.texto}</p>`).join(""):""}
      <h3>Tu camino</h3>
      <ol class="camino">${camino.map(c=>`<li><span class="q">${c.escena}</span><span>${c.eleccion}</span><span class="area-tag">${c.area}</span></li>`).join("")}</ol>
      <div class="lectura"><p>${C.lectura}</p></div>
      <h3>Para seguir con las áreas que tocaste</h3>
      <div class="chips">${areas.filter(a=>AREAS[a]).map(a=>`<a class="btn" href="../${AREAS[a][0]}/">${a}: ${AREAS[a][1]}</a>`).join("")}</div>
      <p><a href="../../campus/seis-areas/">Trabajá cada área completa en Las seis áreas de tu empresa →</a></p>
      <div class="chips"><button class="btn main" type="button" id="otra">Jugar otro camino</button><button class="btn" type="button" id="rubro">Probar otro rubro</button><a class="btn" href="../">Volver a La Mano Escondida</a></div>
      <p class="muted">Si volvés a jugar el mismo rubro, el contexto del año cambia: el mismo camino no siempre termina igual.</p>`;
    const rid=Object.keys(C.rubros).find(k=>C.rubros[k]===R);
    $("otra").onclick=()=>empezar(rid);$("rubro").onclick=inicio;
    $("escena").scrollIntoView({behavior:"smooth",block:"start"});
  }
  inicio();
}
window.Panal=window.Panal||{};window.Panal.juegoRamas=juego;
})();
