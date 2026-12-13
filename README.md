# Sitio de Panal

Sitio de Panal publicado en Netlify: <https://proyectopanal.netlify.app/>. Es la única publicación.
El repositorio es privado y GitHub Pages queda apagado. Para publicar un cambio, se sube la carpeta del repo a Netlify (ver «Publicar»).

## Estado: privado hasta el lanzamiento

Desde el 7-dic-2026 el repositorio es privado y el sitio no está publicado: GitHub Pages en el plan gratis solo publica repositorios públicos.

- **Para verlo mientras tanto:** botón "Code" → "Download ZIP", descomprimir y abrir `index.html` en el navegador. Funciona completo porque no hay dependencias externas y todas las rutas son relativas.
- **Para mostrarlo a terceros antes del lanzamiento:** publicar en Cloudflare Pages con Cloudflare Access (login por mail, lista de mails habilitados).
- **El día del lanzamiento:**
  1. Settings → General → Danger Zone → "Change repository visibility" → Public.
  2. Settings → Pages → Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
  3. Esperar uno o dos minutos y abrir https://proyectopanalarg-glitch.github.io/Panal/
  4. Revisar que el pie del sitio y los metadatos para compartir apunten a esa dirección.

## Qué hay en cada carpeta

| Carpeta | Qué es |
|---|---|
| `index.html` | Inicio: las tres puertas de Panal. |
| `eslabones/` | Economía para PyMEs. Cuatro temas (`temas/`), el test del hexágono (`test/`) y la ruta que arma según el resultado (`ruta/`). |
| `la-mano-escondida/` | Escenarios para probar decisiones: 11 con números y 5 de conducta. Cada uno en su carpeta. |
| `la-mano-escondida/motor/` | Motores de los escenarios: `motor.js` (con números) y `decision.js` (de conducta). Cómo sumar uno nuevo: `LEEME.md`. |
| `campus/` | Recorridos: Habilidades para tu equipo (`habilidades/`), IA para tu Pyme (`ia-para-pymes/`, con tres niveles) y Las seis áreas de tu empresa (`seis-areas/`). |
| `campus/motor/` | Motor compartido de los cursos (`campus.js` y `campus.css`). Cada curso solo trae sus datos: rutas, lecciones, tests y el objeto `SITE`. |
| `assets/` | Fuentes tipográficas y la librería de gráficos, alojadas en el propio sitio. |
| `panal.css`, `nombres.js` | Estilos comunes y nombres de las celdas (el único lugar donde se cambian). |
| `probar/` | Página para compartir con dueños: test, escenario y recorrido de las seis áreas. Su imagen para compartir es `og/panal-probar.png`. |
| `fuentes.md` | Todas las fuentes de datos citadas en Eslabones. |
| `tools/` | Revisión automática del sitio. |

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

El sitio se publica en Netlify con un despliegue manual de la raíz del repo (no hay paso de compilación). Las rutas internas son relativas, así que el mismo código funciona en la raíz de Netlify y en local.

## Documentos internos

No se publican en el sitio (`tools/armar-sitio.sh` no los copia):

- `docs/classroom/`: copias en texto de las guías del aula de IA y la plantilla de la entrega M0, tal como están en Google Docs.
- `docs/diseno/las-seis-areas.md`: diseño del recorrido "Las seis áreas de tu empresa".
- `tools/apps-script/`: respaldo del código del proyecto de Apps Script "Campus Panal → Classroom".

Las versiones que se usan son las de Google Docs, Classroom y Apps Script: si se cambia algo acá, hay que pasarlo allá.
