/* Panal · botón "Volver" en la barra superior de cada página interna.
   Si llegaste desde otra página de Panal, vuelve a esa página (historial).
   Si entraste directo (link compartido, buscador), sube un nivel: la sección que contiene a esta página. */
(function () {
  var ARRIBA = "../";
  var css = ".brandbar .volver{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;" +
    "font-size:.82rem;font-weight:600;line-height:1.2;color:inherit;text-decoration:none;" +
    "border:1px solid currentColor;border-radius:999px;padding:4px 11px;opacity:.8}" +
    ".brandbar .volver:hover,.brandbar .volver:focus-visible{opacity:1}";

  // Raíz del sitio = carpeta que contiene /assets/ (sirve igual en GitHub Pages y en local).
  var RAIZ = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return null; } })();

  function vieneDePanal() {
    var r = document.referrer;
    return !!(RAIZ && r && history.length > 1 && r.indexOf(RAIZ) === 0 && r !== location.href);
  }

  function poner() {
    var barra = document.querySelector(".brandbar .in");
    if (!barra) return false;
    if (barra.querySelector(".volver")) return true;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var a = document.createElement("a");
    a.className = "volver"; a.href = ARRIBA; a.textContent = "← Volver";
    a.addEventListener("click", function (ev) {
      if (vieneDePanal()) { ev.preventDefault(); history.back(); }
    });
    barra.insertBefore(a, barra.firstChild);
    return true;
  }

  function iniciar() {
    if (poner()) return;
    // Los escenarios arman la barra con su motor: esperamos a que aparezca.
    var obs = new MutationObserver(function () { if (poner()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 5000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
