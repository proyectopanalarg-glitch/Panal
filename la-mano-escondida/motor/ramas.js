/* Panal · La Mano Escondida · motor de juego con ramas ("elegí tu propia aventura")
   La persona elige el rubro de su empresa y atraviesa un año en capítulos. Cada elección
   lleva a otro capítulo; los caminos se separan y se vuelven a cruzar, y terminan en uno de
   varios finales con nombre. Cuatro indicadores cualitativos (sin cifras) muestran cómo va
   la empresa; algunas opciones se bloquean si no alcanza (requiere) y algunas decisiones
   vuelven más adelante (eco). Cada capítulo puede traer un dato real con su fuente.
   Al volver a jugar en la misma visita cambia el contexto del año y se cuentan los finales
   descubiertos. Todo corre en el navegador: no se envía ni se guarda nada. */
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
const NOMBRE=Object.fromEntries(IND.map(([k,n,l])=>[k,[n,l]]));
const AREAS={Rumbo:["inconstancia","El plan que se cae en marzo"],Caja:["atraso-cliente","Tu cliente grande te paga tarde"],
  Mercado:["bajar-precio","¿Bajar el precio para vender más?"],Equipo:["alguien-clave","Se va alguien clave"],
  Aprendizaje:["temor-al-error","El error que nadie quiere contar"],Contexto:["inflacion-lista","La inflación con tu lista quieta"]};
const parrafos=t=>(Array.isArray(t)?t:[t]).map(p=>`<p>${p}</p>`).join("");
let jugadas=0;const descubiertos={}; // solo en memoria: se pierden al cerrar la página

function juego(C){
  const app=$("app");
  if(!document.querySelector(".brandbar"))app.insertAdjacentHTML("beforebegin",BARRA);
  let R,rid,est,camino,ecos,cap,datos;

  const pie=()=>`<footer><span><b>Panal</b> · La Mano Escondida. Las situaciones son inventadas; los datos de contexto son reales y tienen su fuente. No es una predicción sobre tu empresa.</span><span>Todo queda en tu navegador. No se envía ni se guarda nada de lo que elegís.</span></footer>`;

  function inicio(){
    app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie}</span><h1>${C.titulo}</h1><p class="lede">${C.lede}</p></header>
<section class="paso" aria-labelledby="tr"><span class="pn">Antes de empezar</span><h2 id="tr">¿En qué rubro está tu empresa?</h2>
  ${parrafos(C.introRubros)}
  <div class="rubros">${Object.entries(C.rubros).map(([id,r])=>{const n=Object.keys(descubiertos[id]||{}).length,t=Object.keys(r.finales).length;
    return `<button type="button" class="rubro" data-r="${id}"><b>${r.nombre}</b><span>${r.desc}</span>${n?`<span class="area-tag">Finales descubiertos: ${n} de ${t}</span>`:""}</button>`}).join("")}</div>
</section>
${pie()}`;
    app.querySelectorAll(".rubro").forEach(b=>b.onclick=()=>empezar(b.dataset.r));
    window.scrollTo({top:0});
  }

  function empezar(id){
    jugadas++;rid=id;R=C.rubros[id];est={caja:2,clientes:2,equipo:2,tiempo:2};camino=[];ecos=[];cap=0;datos=[];
    const ctx=R.contextos[(jugadas-1)%R.contextos.length];
    aplicar(ctx.efectos);
    app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie} · ${R.nombre}</span><h1>${R.titulo}</h1>${parrafos(R.presentacion)}</header>
<div class="tablero" id="tablero" aria-live="polite"></div>
<section class="paso" id="escena" aria-live="polite"></section>
${pie()}`;
    dibujarTablero();
    capitulo(R.inicio,ctx.texto);
  }
  function aplicar(ef){for(const k in (ef||{}))est[k]=Math.max(0,Math.min(4,est[k]+ef[k]));}
  function sumar(lista){const c={};lista.forEach(e=>{aplicar(e.efectos);for(const k in (e.efectos||{}))c[k]=(c[k]||0)+e.efectos[k]});return c;}
  function dibujarTablero(cambios){
    // Semáforo sobre una escala de cinco puntos (tipo Likert): 1 rojo, 2 naranja, 3 amarillo, 4 verde claro, 5 verde.
    $("tablero").innerHTML=IND.map(([k,n,lab])=>{const v=est[k],d=cambios&&cambios[k]||0;
      return `<div class="ind s${v}${d<0?" baja":d>0?" sube":""}" role="img" aria-label="${n}: ${lab[v]}, ${v+1} de 5${d?(d>0?", subió":", bajó"):""}"><span class="n">${n}</span>`+
        `<span class="escala" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i class="${i<=v?"on":""}"></i>`).join("")}</span>`+
        `<span class="v"><b>${lab[v]}</b> <span class="nivel">${v+1} de 5</span>${d?` <span class="flecha">${d>0?"▲":"▼"}</span>`:""}</span></div>`}).join("")+
      `<p class="leyenda" aria-hidden="true">${["Crítico","Bajo","Medio","Bueno","Muy bueno"].map((t,i)=>`<span><i class="s${i}"></i>${i+1} ${t}</span>`).join("")}</p>`;
  }
  function datoHtml(d){
    if(!d)return"";if(!datos.some(x=>x.u===d.u&&x.t===d.t))datos.push(d);
    return `<aside class="dato"><span class="pn">Dato real</span><p>${d.t}</p><p class="fuente">Fuente: <a href="${d.u}" target="_blank" rel="noopener">${d.f}</a></p></aside>`;
  }
  function falta(o){
    for(const k in (o.requiere||{}))if(est[k]<o.requiere[k])return `Necesitás ${NOMBRE[k][0].toLowerCase()} al menos «${NOMBRE[k][1][o.requiere[k]].toLowerCase()}»`;
    return "";
  }
  function capitulo(id,previa){
    const E=R.escenas[id];cap++;
    const llegan=ecos.filter(e=>e.en===cap);ecos=ecos.filter(e=>e.en!==cap);
    if(llegan.length)dibujarTablero(sumar(llegan));
    const s=$("escena");
    s.innerHTML=`<span class="pn">Capítulo ${cap}${E.cuando?` · ${E.cuando}`:""}</span><h2>${E.titulo}</h2>
      ${previa?`<p class="contexto"><b>Cómo arranca el año:</b> ${previa}</p>`:""}
      ${llegan.map(e=>`<p class="eco"><b>Lo que vuelve:</b> ${e.texto}</p>`).join("")}
      ${parrafos(E.texto)}
      ${datoHtml(E.dato)}
      <p><b>${E.pregunta||"¿Qué hacés?"}</b></p>
      <div class="opciones" role="group" aria-label="Qué hacés">${E.opciones.map((o,i)=>{const f=falta(o);
        return `<button type="button" data-o="${i}"${f?" disabled":""}>${o.txt}${f?`<span class="bloqueo">${f}</span>`:""}</button>`}).join("")}</div>`;
    s.querySelectorAll(".opciones button:not([disabled])").forEach(b=>b.onclick=()=>elegir(E,E.opciones[+b.dataset.o]));
    s.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function elegir(E,o){
    aplicar(o.efectos);dibujarTablero(o.efectos);
    camino.push({escena:E.titulo,eleccion:o.txt,area:o.area});
    if(o.eco)ecos.push({texto:o.eco.texto,efectos:o.eco.efectos,en:o.eco.fin?999:cap+(o.eco.en||2)});
    const s=$("escena");
    s.innerHTML=`<span class="pn">Capítulo ${cap} · Lo que pasa</span><h2>${E.titulo}</h2>
      <p class="elegiste">Elegiste: <b>${o.txt}</b></p>${parrafos(o.resultado)}
      <p class="area-tag">Esto se juega en el área <b>${o.area}</b>.</p>
      <button class="btn main" type="button" id="seguir">${o.ir?"Pasar al capítulo siguiente →":"Ver cómo termina el año →"}</button>`;
    $("seguir").onclick=()=>o.ir?capitulo(o.ir):fin(o.fin);
    s.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function fin(elegido){
    const quedan=ecos;ecos=[];dibujarTablero(sumar(quedan));
    // Algunos estados mandan sobre el final elegido (por ejemplo, quedarse sin caja).
    // Si el final elegido ya es uno malo, se respeta: cuenta mejor qué pasó.
    const forzado=R.finales[elegido].tono==="mal"?null:(R.finalesForzados||[]).find(f=>Object.entries(f.si).every(([k,v])=>est[k]<=v));
    const fid=forzado?forzado.fin:elegido,F=R.finales[fid];
    (descubiertos[rid]=descubiertos[rid]||{})[fid]=1;
    const n=Object.keys(descubiertos[rid]).length,tot=Object.keys(R.finales).length;
    const peor=IND.reduce((a,b)=>est[b[0]]<est[a[0]]?b:a);
    const areas=[...new Set(camino.map(c=>c.area))];
    $("escena").innerHTML=`<span class="pn">Final ${Object.keys(R.finales).indexOf(fid)+1} de ${tot}</span><h2>${F.titulo}</h2>
      ${quedan.map(e=>`<p class="eco"><b>Lo que vuelve:</b> ${e.texto}</p>`).join("")}
      <div class="veredicto"><span class="big ${F.tono==="bien"?"ok":F.tono==="mal"?"neg":""}">${F.bajada}</span>${parrafos(F.texto)}</div>
      <p>Lo más débil al cierre: <b>${peor[1].toLowerCase()}</b> (${peor[2][est[peor[0]]].toLowerCase()}). ${R.cierres[peor[0]]||""}</p>
      <p class="descubiertos">Descubriste <b>${n} de ${tot}</b> finales de este rubro.${n<tot?" Hay caminos que todavía no recorriste.":" Recorriste todos."}</p>
      <h3>Tu camino</h3>
      <ol class="camino">${camino.map(c=>`<li><span class="q">${c.escena}</span><span>${c.eleccion}</span><span class="area-tag">${c.area}</span></li>`).join("")}</ol>
      <div class="lectura">${parrafos(C.lectura)}</div>
      <h3>Para seguir con las áreas que tocaste</h3>
      <div class="chips">${areas.filter(a=>AREAS[a]).map(a=>`<a class="btn" href="../${AREAS[a][0]}/">${a}: ${AREAS[a][1]}</a>`).join("")}</div>
      <p><a href="../../campus/seis-areas/">Trabajá cada área completa en Las seis áreas de tu empresa →</a></p>
      <div class="chips"><button class="btn main" type="button" id="otra">Jugar otro camino</button><button class="btn" type="button" id="rubro">Probar otro rubro</button><a class="btn" href="../">Volver a La Mano Escondida</a></div>
      <details class="fuentes-lista"><summary>Fuentes de los datos de esta partida</summary><ul>${datos.map(d=>`<li>${d.t} <a href="${d.u}" target="_blank" rel="noopener">${d.f}</a></li>`).join("")}</ul></details>
      <p class="muted">Si volvés a jugar el mismo rubro, el año arranca distinto: el mismo camino no siempre termina igual.</p>`;
    $("otra").onclick=()=>empezar(rid);$("rubro").onclick=inicio;
    $("escena").scrollIntoView({behavior:"smooth",block:"start"});
  }
  inicio();
}
window.Panal=window.Panal||{};window.Panal.juegoRamas=juego;
})();
