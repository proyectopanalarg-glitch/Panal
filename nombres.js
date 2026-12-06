/* Nombres de Panal: ÚNICO lugar donde se definen.
   Para renombrar una celda o un espacio, cambiá el texto entre comillas y volvé a publicar.
   El HTML trae el mismo texto como respaldo (por si el navegador no corre JavaScript). */
window.PANAL_NOMBRES = {
  eslabones: "Eslabones",
  manoEscondida: "La Mano Escondida",
  campus: "Campus",
  maquinaCaja: "La Máquina de Caja"
};
(function () {
  var N = window.PANAL_NOMBRES;
  function aplicar() {
    document.querySelectorAll("[data-n]").forEach(function (el) {
      var k = el.getAttribute("data-n");
      if (N[k]) el.textContent = N[k];
    });
    var t = document.querySelector("title[data-t]");
    if (t) {
      document.title = t.getAttribute("data-t").replace(/\{(\w+)\}/g, function (m, k) { return N[k] || m; });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplicar);
  else aplicar();
})();
