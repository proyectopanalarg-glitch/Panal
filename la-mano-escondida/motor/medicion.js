/* Panal · La Mano Escondida · medición anónima de apuestas
   Después del resultado, ofrece sumar la apuesta a las estadísticas de Panal.
   Solo se envía si la persona toca el botón, y solo esto: qué escenario jugó, qué apostó,
   qué le salió y el mes. Ningún número que haya cargado ni ningún dato suyo o de su empresa.
   Mientras MEDIR_URL esté vacía, no se muestra nada y no se envía nada.
   Para activarlo: publicar tools/medicion-apps-script.gs como app web y pegar su URL acá. */
(function(){
"use strict";
const MEDIR_URL="";
if(!MEDIR_URL)return;
const escenario=location.pathname.replace(/\/index\.html$/,"").split("/").filter(Boolean).pop()||"";
let enviado={};
window.PanalMedir={ofrecer(datos){
  const causa=document.getElementById("causa");if(!causa)return;
  let box=document.getElementById("medir");
  if(!box){box=document.createElement("div");box.id="medir";box.className="medir";causa.insertAdjacentElement("afterend",box)}
  const clave=datos.apuesta+"|"+datos.resultado;
  if(enviado[clave]){box.innerHTML="<p>¡Gracias! Tu apuesta ya está sumada.</p>";return}
  box.innerHTML='<p><b>¿Sumás tu apuesta a las estadísticas de Panal?</b> Nos sirve para saber dónde se equivocan más los dueños. '+
    'Se envía solo qué escenario jugaste, qué apostaste y qué te salió. Ningún número que cargaste ni ningún dato tuyo o de tu empresa.</p>'+
    '<button type="button" class="btn">Sí, sumar mi apuesta</button>';
  box.querySelector("button").addEventListener("click",()=>{
    const d=new Date(),mes=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
    try{fetch(MEDIR_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({escenario,apuesta:String(datos.apuesta),resultado:String(datos.resultado),extra:datos.extra==null?"":String(datos.extra),mes})}).catch(()=>{})}catch(e){}
    enviado[clave]=true;box.innerHTML="<p>¡Gracias! Tu apuesta ya está sumada.</p>";
  });
}};
})();
