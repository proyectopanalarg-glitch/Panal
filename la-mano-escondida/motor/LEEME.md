# Motor de escenarios · La Mano Escondida

Los escenarios comparten dos archivos:

- `motor.css`: los estilos de todos los escenarios.
- `motor.js`: arma los cuatro pasos (datos → apuesta → resultado → palancas), lee los campos, dibuja el gráfico y la tabla y recalcula cuando algo cambia.

Cada escenario es una carpeta con un `index.html` chico. La página carga el motor y le pasa su configuración con `Panal.escenario({...})`. El motor no sabe nada de aguinaldos ni de clientes: el contenido y la cuenta los pone el escenario.

## Para sumar un escenario nuevo

1. Copiá la carpeta de un escenario existente (por ejemplo `atraso-cliente/`) con otro nombre.
2. Cambiá el `<title>` y la descripción del `<head>`.
3. En la configuración, cambiá:
   - `serie`, `titulo`, `lede`: los textos de arriba.
   - `campos`: los números que carga el dueño. `tipo` es `"$"`, `"%"` o `"chips"`.
   - `datos`: arma el objeto `d` con los valores de los campos.
   - `simular(d, pal)`: la cuenta. Tiene que devolver al menos `saldo` y `base` (arrays con el saldo de caja de cada semana, con y sin el problema).
   - `apuesta`: la pregunta de antes de mirar y sus opciones.
   - `veredicto`, `kpis`, `porque`, `tabla`: cómo se cuenta el resultado.
   - `palancas`, `leerPalancas`, `veredicto2`, `lectura`: qué puede hacer el dueño y qué le cuesta.
4. Agregá la tarjeta del escenario en `la-mano-escondida/index.html`.

## Escenarios de conducta (`decision.js`)

Las causas que no se miden en pesos (temor al error, inconstancia, objetivos, comunicación con los clientes, clima interno) usan otro motor, `decision.js` con `decision.css`, que mantiene los mismos cuatro pasos:

1. **Cómo lo hacés hoy:** tres afirmaciones que el dueño responde con «casi siempre», «a veces» o «casi nunca».
2. **Antes de mirar:** una escena y tres respuestas posibles; una tiene `mejor: true`.
3. **Lo que pasa:** cómo sigue la historia con la respuesta elegida, al lado de la mejor. El punto ciego es la distancia entre cómo se describió en el paso 1 y lo que eligió.
4. **Qué podés hacer:** hábitos con el tiempo que cuestan por semana (`minutos`) y qué cambian.

Para sumar uno, copiá `temor-al-error/` y cambiá la configuración. Las consecuencias tienen que ser cualitativas: sin porcentajes ni cifras inventadas. Cada escenario enlaza a la lección del Campus que trabaja el tema.

## Juego con ramas (`ramas.js`)

`tu-rubro/` usa un tercer motor, `ramas.js` con `ramas.css`, con formato de "elegí tu propia aventura": la persona elige el rubro y atraviesa un año en capítulos.

- **Capítulos:** cada rubro tiene un grafo de escenas (`escenas`) que empieza en `inicio`. Cada escena tiene `cuando`, `titulo`, `texto` (uno o más párrafos), `dato` y `opciones`. Los caminos se separan y se vuelven a cruzar; hoy cada partida tiene cuatro capítulos.
- **Indicadores:** se muestran como semáforo sobre una escala de cinco puntos (1 rojo a 5 verde), con la palabra de cada nivel y «n de 5», para no depender solo del color.
- **Opciones:** `ir` lleva al capítulo siguiente; en el último, `fin` dice a qué final lleva. `efectos` mueve los indicadores (caja, clientes, equipo y tu tiempo, de 0 a 4, sin cifras). `requiere` bloquea la opción si un indicador no llega al mínimo, y muestra por qué. `eco` es algo que vuelve más adelante (`en`: capítulos después; `fin: true`: al cierre).
- **Finales:** cada rubro tiene cinco o seis `finales` con nombre. `finalesForzados` reemplaza el final elegido cuando la empresa termina sin caja o sin tiempo, salvo que el final elegido ya sea uno malo (`tono: "mal"`). Se cuentan los finales descubiertos en la visita (en memoria, no se guardan).
- **Datos reales:** la constante `D` de `tu-rubro/index.html` reúne los datos de contexto, cada uno con texto, fuente y link. Solo cámaras empresariales y organismos oficiales (o notas que los citan, aclarado en la fuente). Las situaciones y los nombres son inventados; los datos no.
- **Contexto:** al volver a jugar el mismo rubro en la visita, el año arranca distinto.

Para sumar o cambiar un camino: editá `rubros` en `tu-rubro/index.html` y después recorré todos los caminos. Que ninguno quede sin final, que todos los finales tengan al menos un camino y que no termine casi todo en el mismo final. Los datos viejos se reemplazan por los del último informe de cada fuente.

## Reglas

- Todo se calcula en el navegador. No se envía, no se guarda y no se usa `localStorage`.
- Sin autores nombrados y sin las palabras prohibidas del proyecto.
- Ninguna palanca puede sugerir incumplir una obligación legal (pagar sueldos o aguinaldo fuera de término, no pagar cargas, etc.).
- Si cambiás `motor.js`, probá todos los escenarios: un cambio ahí los afecta a todos.

## Medición anónima de apuestas

`medicion.js` ofrece, después del resultado, sumar la apuesta a las estadísticas de Panal. Solo envía si la persona toca el botón, y solo el escenario, la apuesta, el resultado y el mes: ningún número cargado ni datos de la persona o la empresa.

Está apagada mientras `MEDIR_URL` esté vacía. Para activarla, seguí los pasos de `tools/medicion-apps-script.gs`.

En los escenarios con números, cada configuración trae `resultadoComoApuesta(d, r)`, que traduce el resultado a una de las opciones de la apuesta. Si sumás un escenario nuevo, agregala.
