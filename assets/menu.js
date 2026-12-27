/* Panal · menú de secciones (botón de tres líneas).
   Las secciones (Eslabones, La Mano Escondida, Campus) dejan de verse al costado del logo:
   se abren en un panel desde el botón de tres líneas, al lado del logo; el logo vuelve a llevar al inicio. Sin JavaScript, la barra queda como siempre.
   Lo cargan volver.js (páginas internas) y la home. */
(function () {
  if (window.__panalMenu) return; window.__panalMenu = true;

  var DESC = {
    eslabones: "Economía con datos oficiales y el test del hexágono.",
    manoEscondida: "Escenarios y un juego para ensayar decisiones.",
    campus: "Recorridos para aprender a tu ritmo."
  };

  var css =
    ".brandbar.menu-js .toc{display:none}" +
    ".brandbar.menu-js .in{position:relative;justify-content:flex-start!important}" +
    ".menu-boton{margin-left:-6px;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;" +
    "border:1px solid transparent;border-radius:10px;background:none;color:var(--ink,#1d1f1c);cursor:pointer;padding:0}" +
    ".menu-boton:hover,.menu-boton[aria-expanded=true]{background:var(--sunk,rgba(0,0,0,.06));border-color:var(--line,#ddd)}" +
    ".menu-boton:focus-visible{outline:2px solid var(--honey,#b87503);outline-offset:2px}" +
    ".menu-boton svg{width:22px;height:22px}" +
    ".menu-boton .l1,.menu-boton .l2,.menu-boton .l3{transition:transform .2s,opacity .2s;transform-origin:12px 12px}" +
    ".menu-boton[aria-expanded=true] .l1{transform:translateY(6px) rotate(45deg)}" +
    ".menu-boton[aria-expanded=true] .l2{opacity:0}" +
    ".menu-boton[aria-expanded=true] .l3{transform:translateY(-6px) rotate(-45deg)}" +
    ".menu-panel{position:absolute;top:calc(100% + 8px);left:0;z-index:50;width:min(340px,calc(100vw - 24px));" +
    "background:var(--surface,#fff);border:1px solid var(--line,#ddd);border-radius:14px;padding:8px;" +
    "box-shadow:0 12px 32px rgba(0,0,0,.14);display:grid;gap:2px}" +
    ".menu-panel[hidden]{display:none}" +
    ".menu-panel a{display:grid;gap:2px;padding:10px 12px;border-radius:10px;text-decoration:none;color:var(--ink,#1d1f1c);border-left:3px solid transparent}" +
    ".menu-panel a:hover,.menu-panel a:focus-visible{background:var(--sunk,rgba(0,0,0,.05));outline:none}" +
    ".menu-panel a[aria-current=page]{border-left-color:var(--honey,#b87503);background:var(--sunk,rgba(0,0,0,.05))}" +
    ".menu-panel b{font-family:var(--font-display,inherit);font-size:1rem}" +
    ".menu-panel span{font-size:.84rem;color:var(--muted,#6b6257)}" +
    ".menu-sub{margin:8px 12px 2px;font-family:var(--font-data,monospace);font-size:.7rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6257)}" +
    ".menu-indice{display:flex;flex-wrap:wrap;gap:4px;padding:0 6px 4px}.menu-indice a{display:inline-block;padding:5px 10px;border:1px solid var(--line,#ddd);border-radius:999px;font-size:.84rem}" +
    "@media (prefers-reduced-motion:reduce){.menu-boton .l1,.menu-boton .l2,.menu-boton .l3{transition:none}}";

  function armar() {
    var bar = document.querySelector(".brandbar");
    if (!bar || bar.classList.contains("menu-js")) return !!bar;
    var inn = bar.querySelector(".in"), logo = bar.querySelector(".logo"), toc = bar.querySelector(".toc");
    if (!inn || !logo) return false;
    if (!toc) { toc = document.createElement("nav"); toc.className = "toc"; }

    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    bar.classList.add("menu-js");

    var inicio = logo.getAttribute("href") || "./";
    var boton = document.createElement("button");
    boton.type = "button"; boton.className = "menu-boton";
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-controls", "menu-panal");
    boton.setAttribute("aria-label", "Abrir el menú de secciones");
    boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="l1" d="M4 6h16"/><path class="l2" d="M4 12h16"/><path class="l3" d="M4 18h16"/></svg>';
    logo.insertAdjacentElement("afterend", boton);

    var panel = document.createElement("div");
    panel.id = "menu-panal"; panel.className = "menu-panel"; panel.hidden = true;
    panel.setAttribute("role", "menu");
    // Secciones fijas del sitio; si la barra traía un índice de la página (links #), va aparte.
    var SECC = [["eslabones/", "eslabones", "Eslabones"], ["la-mano-escondida/", "manoEscondida", "La Mano Escondida"], ["campus/", "campus", "Campus"]];
    var N = window.PANAL_NOMBRES || {};
    function llenar() {
      var aqui = location.href.split("#")[0];
      var html = "";
      SECC.forEach(function (s) {
        var href = inicio + s[0], abs = new URL(href, location.href).href;
        var actual = aqui.indexOf(abs) === 0;
        html += '<a role="menuitem" href="' + href + '"' + (actual ? ' aria-current="page"' : "") + "><b>" + (N[s[1]] || s[2]) + "</b><span>" + DESC[s[1]] + "</span></a>";
      });
      var indice = [].filter.call(toc.querySelectorAll("a"), function (a) { return (a.getAttribute("href") || "").charAt(0) === "#"; });
      if (indice.length) {
        html += '<p class="menu-sub">En esta página</p><div class="menu-indice">' +
          indice.map(function (a) { return '<a role="menuitem" href="' + a.getAttribute("href") + '">' + a.textContent + "</a>"; }).join("") + "</div>";
      }
      panel.innerHTML = html;
      panel.querySelectorAll('.menu-indice a').forEach(function (a) { a.addEventListener("click", function () { abrir(false); }); });
    }
    inn.appendChild(panel);

    function abrir(si) {
      if (si) llenar();
      panel.hidden = !si;
      boton.setAttribute("aria-expanded", si ? "true" : "false");
      boton.setAttribute("aria-label", si ? "Cerrar el menú de secciones" : "Abrir el menú de secciones");
      if (si) { var p = panel.querySelector("a"); if (p) p.focus(); }
    }
    boton.addEventListener("click", function () { abrir(panel.hidden); });
    document.addEventListener("click", function (ev) { if (!panel.hidden && !bar.contains(ev.target)) abrir(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !panel.hidden) { abrir(false); boton.focus(); }
    });
    return true;
  }

  // La barra de algunos escenarios la dibuja su motor después de cargar: se reintenta un rato.
  var n = 0;
  (function intentar() { if (!armar() && n++ < 40) setTimeout(intentar, 100); })();
})();
