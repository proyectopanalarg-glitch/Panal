/* Panal · La Mano Escondida · motor de escenarios
   Cada escenario es una página chica que llama a Panal.escenario(config).
   El motor arma los cuatro pasos (datos → apuesta → resultado → palancas), lee los campos,
   dibuja el gráfico y la tabla, y vuelve a calcular cuando algo cambia.
   El escenario aporta solo su contenido: campos, textos y su función simular().
   Todo corre en el navegador: no se envía ni se guarda nada. */
(function(){
"use strict";
/* Barra de navegación del sitio, igual que en el resto de Panal */
const BARRA='<div class="brandbar"><div class="in"><a class="logo" href="../../" style="text-decoration:none;color:inherit" aria-label="Panal, inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.69 9.87 15.69 14.13 12.00 16.27 8.31 14.13 8.31 9.87 12.00 7.73z" fill="var(--honey)"/><path d="M23.60 9.87 23.60 14.13 19.91 16.27 16.21 14.13 16.21 9.87 19.91 7.73zM19.65 16.71 19.65 20.98 15.95 23.11 12.26 20.98 12.26 16.71 15.95 14.58zM11.74 16.71 11.74 20.98 8.05 23.11 4.35 20.98 4.35 16.71 8.05 14.58zM7.79 9.87 7.79 14.13 4.09 16.27 0.40 14.13 0.40 9.87 4.09 7.73zM11.74 3.02 11.74 7.29 8.05 9.42 4.35 7.29 4.35 3.02 8.05 0.89zM19.65 3.02 19.65 7.29 15.95 9.42 12.26 7.29 12.26 3.02 15.95 0.89z" fill="var(--ink)"/></svg>Panal</a><nav class="toc" aria-label="Secciones"><a href="../../eslabones/" data-n="eslabones">Eslabones</a><a href="../" data-n="manoEscondida" aria-current="page">La Mano Escondida</a><a href="../../campus/" data-n="campus">Campus</a></nav></div></div>';
const fmt=new Intl.NumberFormat("es-AR",{maximumFractionDigits:0});
const U={
  fmt,
  money:v=>(v<0?"−$ ":"$ ")+fmt.format(Math.abs(Math.round(v))),
  corto:v=>{const a=Math.abs(v),s=v<0?"−":"";if(a>=1e6)return s+"$"+(a/1e6).toLocaleString("es-AR",{maximumFractionDigits:1})+" M";if(a>=1e3)return s+"$"+Math.round(a/1e3)+" mil";return s+"$"+Math.round(a)},
  pctTxt:f=>(f*100).toLocaleString("es-AR",{maximumFractionDigits:1})+"%",
  esc:t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))
};
const $=id=>document.getElementById(id);

function campoHtml(c){
  if(c.tipo==="chips") return `<div class="campo-chips"><p style="margin-bottom:8px">${c.label}</p><div class="chips" id="${c.id}" role="group" aria-label="${U.esc(c.aria||c.label)}">${
    c.opciones.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===c.valor}">${t}</button>`).join("")}</div></div>`;
  const cls=c.tipo==="%"?"suf":c.tipo==="n"?"":"pre",im=c.tipo==="$"?"numeric":"decimal";
  return `<label>${c.label} <small${c.ayudaId?` id="${c.ayudaId}"`:""}>${c.ayuda||""}</small><span class="${cls}"><input type="text" inputmode="${im}" id="${c.id}" value="${c.tipo==="$"?fmt.format(c.valor):String(c.valor).replace(".",",")}"></span></label>`;
}
function inputHtml(o){const t=o.tipo||"%";return `<span class="${t==="%"?"suf":t==="$"?"pre":""}"><input type="text" inputmode="decimal" id="${o.id}" value="${t==="$"?fmt.format(o.valor):String(o.valor).replace(".",",")}" style="${t==="$"?"width:140px":""}"></span>`}

function escenario(C){
  const campos=C.campos.filter(c=>c.tipo!=="chips"),chips=C.campos.filter(c=>c.tipo==="chips");
  const tipos={};C.campos.forEach(c=>tipos[c.id]=c.tipo);
  C.palancas.forEach(p=>(p.opts||[]).forEach(o=>tipos[o.id]=o.tipo||"%"));
  const unidad=C.unidad||"semana";
  const chipVal={};chips.forEach(c=>chipVal[c.id]=c.valor);

  /* ---- HTML ---- */
  const app=$("app");
  if(!document.querySelector(".brandbar"))app.insertAdjacentHTML("beforebegin",BARRA);
  app.innerHTML=`
<header class="hero"><span class="serie">Panal · La Mano Escondida · ${C.serie}</span><h1>${C.titulo}</h1><p class="lede" id="lede">${C.lede}</p></header>
<section class="paso" id="p1" aria-labelledby="t1"><span class="pn">Paso 1 de 4</span><h2 id="t1">Tus números, redondos</h2>
  <p>${C.introDatos||"No hace falta precisión: con un número aproximado alcanza. Vienen cargados con un ejemplo; cambialos por los tuyos."}</p>
  <div class="campos">${campos.map(campoHtml).join("")}</div>${chips.map(campoHtml).join("")}
  <p class="base" id="base"></p><button class="btn main" type="button" id="ir2">Seguir →</button></section>
<section class="paso" id="p2" hidden aria-labelledby="t2"><span class="pn">Paso 2 de 4 · Antes de mirar</span><h2 id="t2">${C.apuesta.titulo}</h2>
  <p>${C.apuesta.intro}</p>
  <div class="chips" id="apuesta" role="group" aria-label="Tu apuesta">${C.apuesta.opciones.map(([v,t])=>`<button type="button" data-a="${v}" aria-pressed="false">${t}</button>`).join("")}</div>
  ${C.apuesta.nota?`<p class="base">${C.apuesta.nota}</p>`:""}<button class="btn main" type="button" id="ir3" disabled>Ver qué pasa →</button></section>
<section class="paso" id="p3" hidden aria-labelledby="t3"><span class="pn">Paso 3 de 4 · Lo que pasa</span><h2 id="t3">${C.tituloResultado}</h2>
  <div class="veredicto" id="veredicto" aria-live="polite"></div><div class="kpis" id="kpis"></div>
  <div><svg class="graf" id="graf" viewBox="0 0 720 300" role="img" aria-label="${C.ejeTexto||"Saldo de caja semana a semana"}"></svg>
  <div class="leyenda">${C.leyenda.map(([c,t])=>`<span><i style="background:${c}${c==="var(--sunk)"?";border:1px solid var(--line)":""}"></i>${t}</span>`).join("")}</div></div>
  <div class="lectura" id="porque"></div>
  <div class="causa" id="causa"></div>
  <details><summary>Ver la tabla ${unidad} por ${unidad}</summary><div id="tabla"></div></details>
  <button class="btn main" type="button" id="ir4">Probar qué podés hacer →</button></section>
<section class="paso" id="p4" hidden aria-labelledby="t4"><span class="pn">Paso 4 de 4 · Qué podés hacer</span><h2 id="t4">Movés una palanca, mirás el gráfico</h2>
  <p>${C.introPalancas}</p>
  <div class="palancas">${C.palancas.map(p=>`<div class="palanca"><input type="checkbox" id="${p.id}"><label for="${p.id}"><b>${p.titulo}</b></label><span class="d">${p.desc}</span>${
    p.opt?`<span class="opt">${p.opt.replace(/\{(\w+)\}/g,(m,k)=>inputHtml(p.opts.find(o=>o.id===k)))}</span>`:""}</div>`).join("")}</div>
  <div class="veredicto" id="veredicto2" aria-live="polite"></div>
  <svg class="graf" id="graf2" viewBox="0 0 720 300" role="img" aria-label="${C.ejeTexto||"Saldo de caja"}, con las palancas elegidas"></svg>
  <div class="lectura" id="lectura"></div>
  <div class="chips"><a class="btn" href="../">Volver a La Mano Escondida</a>${(C.enlaces||[]).map(([h,t])=>`<a class="btn" href="${h}">${t}</a>`).join("")}<button class="btn" type="button" id="reiniciar">Probar con otros números</button></div></section>
<footer><span><b>Panal</b> · La Mano Escondida. ${C.pie||"Simulación educativa con números aproximados: no reemplaza un flujo de fondos con los datos reales de tu empresa."}</span>
  <span>Todo se calcula en tu navegador. No se envía ni se guarda nada de lo que cargás.</span></footer>`;

  /* ---- lectura de valores ---- */
  function get(id){
    if(id in chipVal) return chipVal[id];
    const t=$(id).value.replace(/\./g,"").replace(",",".").replace(/[^\d.\-]/g,"");
    let v=parseFloat(t);v=isFinite(v)?v:0;
    return tipos[id]==="%"?Math.min(100,Math.max(0,v))/100:v;
  }
  const on=id=>$(id).checked;
  const datos=()=>C.datos(get);
  let apuesta=null;

  /* ---- gráfico ---- */
  function grafico(svg,r){
    const G=C.grafico||{},n=r.saldo.length,angosto=(svg.clientWidth||720)<520;
    const W=angosto?420:720,H=angosto?280:300,pl=angosto?54:62,pr=10,pt=14,pb=G.marca?34:34,fs=angosto?12:11;
    svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
    const vals=r.saldo.concat(r.base,[0]);let mx=Math.max(...vals),mn=Math.min(...vals);if(mx===mn){mx+=1;mn-=1}
    const pad=(mx-mn)*0.08;mx+=pad;if(mn<0)mn-=pad;
    const y=v=>pt+(mx-v)/(mx-mn)*(H-pt-pb),bw=(W-pl-pr)/n,x=i=>pl+i*bw;
    const lab=(v,t,c)=>`<text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="${fs}" font-family="var(--font-data)" fill="${c}">${t}</text>`;
    let g="";
    if(G.sombra) for(let i=0;i<n;i++) if(G.sombra(i)) g+=`<rect x="${x(i)}" y="${pt}" width="${bw}" height="${H-pt-pb}" fill="var(--sunk)"/>`;
    for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/>`;if(Math.abs(y(v)-y(0))>14)g+=lab(v,U.corto(v),"var(--muted)")}
    g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1.2"/>`+lab(0,"$0","var(--ink)");
    r.saldo.forEach((v,i)=>{const top=Math.min(y(v),y(0)),h=Math.max(1,Math.abs(y(v)-y(0)));
      const et=G.etiqueta?G.etiqueta(i):String(i+1);
      g+=`<rect x="${x(i)+bw*0.18}" y="${top}" width="${bw*0.64}" height="${h}" rx="3" fill="${v<0?"var(--neg)":"var(--honey)"}"><title>${G.titulo?G.titulo(i):(unidad==="mes"?"Mes ":"Semana ")+(i+1)}: ${U.money(v)}</title></rect>`;
      if(!(n>13&&(angosto||n>20)&&i%2))g+=`<text x="${x(i)+bw/2}" y="${H-pb+15}" text-anchor="middle" font-size="${fs}" font-family="var(--font-data)" fill="var(--muted)">${et}</text>`;
      const mk=G.marca&&G.marca(i);
      if(mk) g+=`<text x="${x(i)+bw/2}" y="${H-pb+29}" text-anchor="middle" font-size="${fs-1}" font-family="var(--font-data)" fill="var(--honey)" font-weight="500">${mk}</text>`});
    g+=`<polyline points="${r.base.map((v,i)=>`${x(i)+bw/2},${y(v)}`).join(" ")}" fill="none" stroke="var(--gap)" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    if(!G.marca) g+=`<text x="${W-pr}" y="${H-4}" text-anchor="end" font-size="${fs}" font-family="var(--font-data)" fill="var(--muted)">${unidad}</text>`;
    svg.innerHTML=g;
  }
  function tabla(r){
    const T=C.tabla;
    let h=`<table><thead><tr>${T.columnas.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>`;
    r.saldo.forEach((v,i)=>{h+=`<tr><td>${T.fila(i)}</td><td class="${v<0?"neg":""}">${U.money(v)}</td><td>${U.money(r.base[i])}</td></tr>`});
    $("tabla").innerHTML=h+"</tbody></table>";
  }

  /* ---- causa de no éxito que trabaja el escenario ---- */
  function causaHtml(){
    const c=C.causas||[];if(!c.length)return"";
    const nombres=c.map(x=>`<b>${x}</b>`);
    const lista=nombres.length>1?nombres.slice(0,-1).join(", ")+" y "+nombres[nombres.length-1]:nombres[0];
    return `<span class="pn">Esto tiene nombre</span><p>Lo que acabás de ver ${c.length>1?"toca dos de las causas":"es una de las causas"} más comunes por las que las PyMEs no alcanzan el éxito: ${lista}.</p>`+
      `<p><a href="../../eslabones/test/">¿Cómo está tu empresa en el resto? Hacé el test del hexágono →</a></p>`;
  }
  /* ---- pasos ---- */
  function pintarBase(){$("base").textContent=C.base(datos())}
  function resultado(){
    const d=datos(),r=C.simular(d,{});
    $("veredicto").innerHTML=C.veredicto(d,r,apuesta);
    $("kpis").innerHTML=C.kpis(d,r).map(([v,t,neg])=>`<div class="kpi"><b class="${neg?"neg":""}">${v}</b><span>${t}</span></div>`).join("");
    $("porque").innerHTML=C.porque?C.porque(d,r):"";
    $("causa").innerHTML=causaHtml();
    if(window.PanalMedir&&C.resultadoComoApuesta)PanalMedir.ofrecer({apuesta,resultado:C.resultadoComoApuesta(d,r)});
    grafico($("graf"),r);tabla(r);
  }
  function palancas(){
    const d=datos(),pal=C.leerPalancas(get,on),r=C.simular(d,pal),r0=C.simular(d,{});
    const alguna=C.palancas.some(p=>on(p.id));
    $("veredicto2").innerHTML=alguna?C.veredicto2(d,r,r0,pal):`<span class="big">Elegí una o más palancas.</span>`;
    grafico($("graf2"),r);
    $("lectura").innerHTML=C.lectura(d,r,pal);
  }
  const visible=id=>!$(id).hidden;
  function recalcular(){pintarBase();if(visible("p3"))resultado();if(visible("p4"))palancas()}
  function mostrar(id){const el=$(id);el.hidden=false;el.scrollIntoView({behavior:"smooth",block:"start"})}

  chips.forEach(c=>$(c.id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    chipVal[c.id]=+b.dataset.v;[...$(c.id).children].forEach(x=>x.setAttribute("aria-pressed",x===b));recalcular()}));
  campos.forEach(c=>{$(c.id).addEventListener("input",recalcular);
    if(c.tipo==="$")$(c.id).addEventListener("blur",()=>{$(c.id).value=fmt.format(get(c.id))})});
  C.palancas.forEach(p=>{$(p.id).addEventListener("input",palancas);(p.opts||[]).forEach(o=>{$(o.id).addEventListener("input",palancas);
    if((o.tipo||"%")==="$")$(o.id).addEventListener("blur",()=>{$(o.id).value=fmt.format(get(o.id))})})});
  $("apuesta").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;apuesta=b.dataset.a;
    [...$("apuesta").children].forEach(x=>x.setAttribute("aria-pressed",x===b));$("ir3").disabled=false});
  $("ir2").addEventListener("click",()=>mostrar("p2"));
  $("ir3").addEventListener("click",()=>{$("p3").hidden=false;resultado();mostrar("p3")});
  $("ir4").addEventListener("click",()=>{$("p4").hidden=false;palancas();mostrar("p4")});
  $("reiniciar").addEventListener("click",()=>{["p2","p3","p4"].forEach(i=>$(i).hidden=true);apuesta=null;
    [...$("apuesta").children].forEach(x=>x.setAttribute("aria-pressed","false"));$("ir3").disabled=true;
    C.palancas.forEach(p=>$(p.id).checked=false);$("p1").scrollIntoView({behavior:"smooth"})});
  if(C.alIniciar) C.alIniciar($);
  pintarBase();
  window.__panalSim=Object.assign({simular:C.simular,datos},C.expone||{});
}
window.Panal={escenario,U};
})();
