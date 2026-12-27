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

`tu-rubro/` usa un tercer motor, `ramas.js` con `ramas.css`. La persona elige el rubro de su empresa y toma decisiones encadenadas durante un año:

- **Escenas:** cada rubro tiene un grafo de escenas (`escenas`), empieza en `inicio` y cada opción dice a qué escena va (`ir`, o `null` para terminar). Hoy son tres decisiones por camino y ocho caminos por rubro.
- **Indicadores:** caja, clientes, equipo y tu tiempo, de 0 a 4 (arrancan en 2). Se muestran con palabras, sin cifras. Cada opción los mueve con `efectos`.
- **Consecuencias diferidas:** `eco` es algo que vuelve más adelante (`en`: cuántas decisiones después; `fin: true`: al cierre del año).
- **Contexto:** cada rubro tiene dos o más `contextos`. Al volver a jugar en la misma visita cambia el contexto, así el mismo camino no siempre termina igual. Se cuenta en memoria, no se guarda.
- **Cierre:** compara con los 8 puntos del inicio. Un indicador en cero no deja cerrar "más firme". Enlaza a los escenarios de cada área que tocó la persona.

Para sumar un rubro, copiá uno de los existentes dentro de `rubros` en `tu-rubro/index.html` y cambiá textos, efectos y escenas. Antes de publicar, jugá todos los caminos: que ninguno quede sin final y que no todos terminen igual.

## Reglas

- Todo se calcula en el navegador. No se envía, no se guarda y no se usa `localStorage`.
- Sin autores nombrados y sin las palabras prohibidas del proyecto.
- Ninguna palanca puede sugerir incumplir una obligación legal (pagar sueldos o aguinaldo fuera de término, no pagar cargas, etc.).
- Si cambiás `motor.js`, probá todos los escenarios: un cambio ahí los afecta a todos.

## Medición anónima de apuestas

`medicion.js` ofrece, después del resultado, sumar la apuesta a las estadísticas de Panal. Solo envía si la persona toca el botón, y solo el escenario, la apuesta, el resultado y el mes: ningún número cargado ni datos de la persona o la empresa.

Está apagada mientras `MEDIR_URL` esté vacía. Para activarla, seguí los pasos de `tools/medicion-apps-script.gs`.

En los escenarios con números, cada configuración trae `resultadoComoApuesta(d, r)`, que traduce el resultado a una de las opciones de la apuesta. Si sumás un escenario nuevo, agregala.
