/* Panal · botón "Volver" al final de cada página interna, abajo a la derecha.
   Si llegaste desde otra página de Panal, vuelve a esa página (historial).
   Si entraste directo (link compartido, buscador), sube un nivel: la sección que contiene a esta página. */
(function () {
  var ARRIBA = "../";
  var css = ".volver-pie{display:flex;justify-content:flex-end;margin:28px 0 8px}" +
    ".volver-pie .volver{display:inline-block;white-space:nowrap;font-weight:700;text-decoration:none;border-radius:10px;padding:12px 18px;" +
    "background:var(--ink,var(--carbon,#1d1f1c));color:var(--bg,var(--papel,#f4f5f2))}" +
    ".volver-pie .volver:hover{background:var(--honey,var(--miel,#b87503));color:#1d1f1c}" +
    ".row .volver-fila{margin-left:auto}" +
    "#s-intro.on ~ .volver-pie{display:none}";

  // Raíz del sitio = carpeta que contiene /assets/ (sirve igual en GitHub Pages y en local).
  var RAIZ = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return null; } })();

  // Menú desplegable del logo (assets/menu.js), en todas las páginas que cargan este archivo.
  if (RAIZ && !window.__panalMenu) { var m = document.createElement("script"); m.src = RAIZ + "assets/menu.js"; m.defer = true; document.head.appendChild(m); }

  function vieneDePanal() {
    var r = document.referrer;
    return !!(RAIZ && r && history.length > 1 && r.indexOf(RAIZ) === 0 && r !== location.href);
  }

  // Va abajo a la derecha, justo antes del pie de la página (a la altura del botón "Empezar" de la home).
  function poner() {
    var pies = document.querySelectorAll("footer");
    var pie = pies.length ? pies[pies.length - 1] : null;
    if (!pie) return false;
    if (document.querySelector(".volver-pie")) return true;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var caja = document.createElement("div"); caja.className = "volver-pie";
    var a = document.createElement("a");
    a.className = "volver"; a.href = ARRIBA; a.textContent = "← Volver";
    a.addEventListener("click", function (ev) {
      if (vieneDePanal()) { ev.preventDefault(); history.back(); }
    });
    caja.appendChild(a);
    // Test y ruta: en la pantalla de inicio va en la misma fila que "Empezar", a la derecha.
    var go = document.querySelector("#s-intro .row #go");
    if (go) {
      var b = a.cloneNode(true); b.className = "btn ghost volver volver-fila";
      b.addEventListener("click", function (ev) { if (vieneDePanal()) { ev.preventDefault(); history.back(); } });
      go.parentNode.appendChild(b);
    }
    // En el test y la ruta el pie vive dentro de la pantalla de resultados: el botón va al final del contenedor de pantallas, así se ve en todas.
    var pantalla = pie.closest(".screen");
    if (pantalla) pantalla.parentNode.appendChild(caja);
    else pie.parentNode.insertBefore(caja, pie);
    return true;
  }

  function iniciar() {
    if (poner()) return;
    // Los escenarios arman la página (y su pie) con su motor: esperamos a que aparezca.
    var obs = new MutationObserver(function () { if (poner()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 5000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
