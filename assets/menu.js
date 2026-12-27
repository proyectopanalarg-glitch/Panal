/* Panal · menú desplegable del logo.
   Las secciones (Eslabones, La Mano Escondida, Campus) dejan de verse al costado del logo:
   se abren en un panel al hacer clic en "Panal". Sin JavaScript, la barra queda como siempre.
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
    ".brandbar.menu-js .in{position:relative}" +
    ".brandbar.menu-js .logo{cursor:pointer;border-radius:10px;padding:4px 8px 4px 4px;margin-left:-4px}" +
    ".brandbar.menu-js .logo:hover,.brandbar.menu-js .logo[aria-expanded=true]{background:var(--sunk,rgba(0,0,0,.06))}" +
    ".brandbar.menu-js .logo:focus-visible{outline:2px solid var(--honey,#b87503);outline-offset:2px}" +
    ".menu-flecha{width:14px;height:14px;margin-left:2px;transition:transform .2s}" +
    ".logo[aria-expanded=true] .menu-flecha{transform:rotate(180deg)}" +
    ".menu-panel{position:absolute;top:calc(100% + 8px);left:0;z-index:50;width:min(340px,calc(100vw - 24px));" +
    "background:var(--surface,#fff);border:1px solid var(--line,#ddd);border-radius:14px;padding:8px;" +
    "box-shadow:0 12px 32px rgba(0,0,0,.14);display:grid;gap:2px}" +
    ".menu-panel[hidden]{display:none}" +
    ".menu-panel a{display:grid;gap:2px;padding:10px 12px;border-radius:10px;text-decoration:none;color:var(--ink,#1d1f1c);border-left:3px solid transparent}" +
    ".menu-panel a:hover,.menu-panel a:focus-visible{background:var(--sunk,rgba(0,0,0,.05));outline:none}" +
    ".menu-panel a[aria-current=page]{border-left-color:var(--honey,#b87503);background:var(--sunk,rgba(0,0,0,.05))}" +
    ".menu-panel b{font-family:var(--font-display,inherit);font-size:1rem}" +
    ".menu-panel span{font-size:.84rem;color:var(--muted,#6b6257)}" +
    ".menu-panel .inicio{border-bottom:1px solid var(--line,#ddd);border-radius:10px 10px 0 0;margin-bottom:4px}" +
    ".menu-sub{margin:8px 12px 2px;font-family:var(--font-data,monospace);font-size:.7rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6257)}" +
    ".menu-indice{display:flex;flex-wrap:wrap;gap:4px;padding:0 6px 4px}.menu-indice a{display:inline-block;padding:5px 10px;border:1px solid var(--line,#ddd);border-radius:999px;font-size:.84rem}" +
    "@media (prefers-reduced-motion:reduce){.menu-flecha{transition:none}}";

  function armar() {
    var bar = document.querySelector(".brandbar");
    if (!bar || bar.classList.contains("menu-js")) return !!bar;
    var inn = bar.querySelector(".in"), logo = bar.querySelector(".logo"), toc = bar.querySelector(".toc");
    if (!inn || !logo) return false;
    if (!toc) { toc = document.createElement("nav"); toc.className = "toc"; }

    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    bar.classList.add("menu-js");

    var inicio = logo.getAttribute("href") || "./";
    logo.setAttribute("role", "button");
    logo.setAttribute("aria-expanded", "false");
    logo.setAttribute("aria-controls", "menu-panal");
    logo.setAttribute("aria-label", "Panal: abrir el menú de secciones");
    logo.insertAdjacentHTML("beforeend", '<svg class="menu-flecha" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>');

    var panel = document.createElement("div");
    panel.id = "menu-panal"; panel.className = "menu-panel"; panel.hidden = true;
    panel.setAttribute("role", "menu");
    // Secciones fijas del sitio; si la barra traía un índice de la página (links #), va aparte.
    var SECC = [["eslabones/", "eslabones", "Eslabones"], ["la-mano-escondida/", "manoEscondida", "La Mano Escondida"], ["campus/", "campus", "Campus"]];
    var N = window.PANAL_NOMBRES || {};
    function llenar() {
      var aqui = location.href.split("#")[0];
      var html = '<a class="inicio" role="menuitem" href="' + inicio + '"><b>Inicio</b><span>Qué es Panal y por dónde empezar.</span></a>';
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
      logo.setAttribute("aria-expanded", si ? "true" : "false");
      if (si) { var p = panel.querySelector("a"); if (p) p.focus(); }
    }
    logo.addEventListener("click", function (ev) { ev.preventDefault(); abrir(panel.hidden); });
    document.addEventListener("click", function (ev) { if (!panel.hidden && !bar.contains(ev.target)) abrir(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !panel.hidden) { abrir(false); logo.focus(); }
    });
    return true;
  }

  // La barra de algunos escenarios la dibuja su motor después de cargar: se reintenta un rato.
  var n = 0;
  (function intentar() { if (!armar() && n++ < 40) setTimeout(intentar, 100); })();
})();
