/**
 * Panal · medición anónima de apuestas de La Mano Escondida.
 *
 * Cómo activarla (una sola vez):
 *  1. Crear una planilla de Google nueva, por ejemplo "Panal · Apuestas".
 *  2. Extensiones → Apps Script. Borrar lo que haya y pegar este archivo completo.
 *  3. Implementar → Nueva implementación → tipo "Aplicación web".
 *     Ejecutar como: yo. Quién tiene acceso: cualquier usuario.
 *  4. Copiar la URL de la aplicación web y pegarla en MEDIR_URL,
 *     en la-mano-escondida/motor/medicion.js.
 *
 * Qué guarda: fecha de llegada, escenario, apuesta, resultado, dato extra y mes.
 * No llega ningún número cargado por la persona ni ningún dato suyo o de su empresa.
 */
function doPost(e) {
  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Apuestas")
          || SpreadsheetApp.getActiveSpreadsheet().insertSheet("Apuestas");
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(["Llegó", "Escenario", "Apuesta", "Resultado", "Extra", "Mes"]);
  }
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput("error"); }
  var corto = function (v) { return String(v == null ? "" : v).slice(0, 40); };
  hoja.appendRow([new Date(), corto(d.escenario), corto(d.apuesta), corto(d.resultado), corto(d.extra), corto(d.mes)]);
  return ContentService.createTextOutput("ok");
}
