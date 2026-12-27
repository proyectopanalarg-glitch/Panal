# Sitio de Panal

Sitio de Panal publicado con GitHub Pages: <https://proyectopanalarg-glitch.github.io/Panal/>.
El repositorio es público desde el 13-dic-2026. Cada cambio que entra en `main` se publica solo en uno o dos minutos.

## Estado

- **Repositorio:** público. Estuvo privado del 7 al 13 de diciembre de 2026; en ese tiempo el sitio no estuvo publicado.
- **GitHub Pages:** encendido. Publica un proceso automático (`.github/workflows/publicar.yml`) que copia solo lo que figura en `tools/publicar.txt` (Settings → Pages → Source: "GitHub Actions").
- **Netlify:** dado de baja el 13-dic-2026. Todo se trabaja y se publica en GitHub.
- **Regla:** toda actualización se publica desde GitHub Pages, y los links y metadatos para compartir apuntan a `proyectopanalarg-glitch.github.io/Panal/`. `tools/revisar.py` marca cualquier referencia a Netlify.

## Qué hay en cada carpeta

| Carpeta | Qué es |
|---|---|
| `index.html` | Inicio: las tres puertas de Panal. |
| `eslabones/` | Economía para PyMEs. Un tema publicado (`temas/4-bancos.html`, crédito) y tres en revisión, fuera de la portada y sin indexar (`temas/1-emision`, `2-deficit`, `3-desigualdad`), el test del hexágono (`test/`) y la ruta que arma según el resultado (`ruta/`). |
| `la-mano-escondida/` | Escenarios para probar decisiones: 11 con números y 5 de conducta, cada uno en su carpeta. Arriba de todo, el juego "Un año en tu rubro" (`tu-rubro/`), en formato elige tu propia aventura, con datos de cámaras y organismos oficiales. |
| `la-mano-escondida/motor/` | Motores de los escenarios: `motor.js` (con números), `decision.js` (de conducta) y `ramas.js` + `ramas.css` (el juego por capítulos, con indicadores en semáforo). Cómo sumar uno nuevo: `LEEME.md`. |
| `campus/` | Recorridos: Habilidades para tu equipo (`habilidades/`), IA para tu Pyme (`ia-para-pymes/`, con tres niveles y la guía de política de información, `politica-informacion/`) y Las seis áreas de tu empresa (`seis-areas/`). |
| `campus/motor/` | Motor compartido de los cursos (`campus.js` y `campus.css`). Cada curso solo trae sus datos: rutas, lecciones, tests y el objeto `SITE`. |
| `assets/` | Fuentes tipográficas y la librería de gráficos, alojadas en el propio sitio. También `volver.js` (botón "← Volver") y `menu.js` (menú de secciones: botón de tres líneas al lado del logo, que abre Eslabones, La Mano Escondida y Campus, y el índice del tema cuando lo hay). Sin JavaScript, la barra muestra las secciones como antes. |
| `panal.css`, `nombres.js` | Estilos comunes y nombres de las celdas (el único lugar donde se cambian). |
| `probar/` | Página para compartir con dueños: test, escenario y recorrido de las seis áreas. Su imagen para compartir es `og/panal-probar.png`. |
| `fuentes.md` | Todas las fuentes de datos citadas en Eslabones. |
| `tools/` | Revisión automática del sitio y scripts de Apps Script. |
| `docs/` | Documentos internos (ver «Documentos internos»). |

## Reglas del contenido

- No se usan las palabras "consultor", "consultora", "consultoría", "socio" ni "socios".
- No se nombran autores en el contenido. Las citas de fuentes de datos sí pueden nombrarlos.
- Las rutas internas son siempre relativas, para que el sitio funcione igual con dominio propio.
- No se cargan fuentes ni librerías desde servidores externos.
- Los escenarios de La Mano Escondida no guardan datos. Solo pueden enviar la apuesta anónima, con consentimiento.

## Revisión automática

`tools/revisar.py` revisa todo lo anterior, más los links internos rotos y los códigos de Classroom publicados.
Corre sola en cada pull request y en cada cambio a `main` (`.github/workflows/revisar.yml`).
Para correrla a mano: `python3 tools/revisar.py`. Para sumar un autor a la lista, editá `tools/autores.txt`.

## Contacto

El canal de contacto de Panal es <proyectopanalarg@gmail.com>. Es el que figura en los avisos de datos del Campus y de la página para compartir.

## Datos que salen del navegador

- **Test del hexágono y ruta:** la devolución opcional (anónima) se envía a una app web de Google Apps Script
  (constante `DEVOL_URL` en `eslabones/test/index.html` y `eslabones/ruta/index.html`).
- **Campus:** el registro de avance está apagado (`sheetUrl` y `formUrlTemplate` vacíos en el `SITE` de cada curso).
  Si se activa, el motor pide aceptar el aviso de datos antes de empezar y no envía nada sin ese consentimiento.
- **Escenarios:** pueden enviar la apuesta (escenario, apuesta, resultado y mes, sin números ni datos personales) solo si la persona acepta. Está apagado mientras `MEDIR_URL` esté vacía en `la-mano-escondida/motor/medicion.js`; para activarlo, ver `tools/medicion-apps-script.gs`.
- **Aulas de Classroom:** son por invitación. El sitio enlaza al aula, pero no publica códigos de ingreso.

## Direcciones viejas

`/test/`, `/ruta/` y `/temas/...` redirigen a `eslabones/`.

## Publicar

Alcanza con que el cambio entre en `main`. El proceso `publicar.yml` corre la revisión y, si pasa, publica en uno o dos minutos.

Solo se publica lo que figura en `tools/publicar.txt`. Todo lo demás queda en el repo pero fuera de github.io.
**Al crear una carpeta nueva del sitio, hay que sumarla a esa lista**; si no, la revisión marca los links que apuntan a ella.
Las rutas internas son relativas, así que el sitio también funciona en local.

## Documentos internos

No se publican en github.io porque no figuran en `tools/publicar.txt`. Como el repo es público, sí se pueden leer en github.com.
Lo que no deba verse en ningún lado tiene que guardarse fuera del repo (o en un repo privado aparte).

- `docs/classroom/`: copias en texto de las guías del aula de IA y la plantilla de la entrega M0, tal como están en Google Docs.
- `docs/diseno/las-seis-areas.md`: diseño del recorrido "Las seis áreas de tu empresa".
- `tools/apps-script/`: respaldo del código del proyecto de Apps Script "Campus Panal → Classroom".

Las versiones que se usan son las de Google Docs, Classroom y Apps Script: si se cambia algo acá, hay que pasarlo allá.
