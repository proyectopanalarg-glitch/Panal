# Sitio de Panal

Sitio de Panal publicado con GitHub Pages: <https://proyectopanalarg-glitch.github.io/Panal/>.
El repositorio es público desde el 13-dic-2026. Cada cambio que entra en `main` se publica solo en uno o dos minutos.

## Estado

- **Repositorio:** público. Estuvo privado del 7 al 13 de diciembre de 2026; en ese tiempo el sitio no estuvo publicado.
- **GitHub Pages:** encendido, rama `main`, carpeta `/ (root)` (Settings → Pages).
- **Netlify:** <https://proyectopanal.netlify.app/> quedó con una versión vieja (22-nov-2026) y no se actualiza sola.
- **Pendiente:** los metadatos para compartir (`og:url` y `og:image`) apuntan a Netlify. Si la publicación queda en GitHub Pages, hay que cambiarlos por la dirección de github.io.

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
| `tools/` | Revisión automática del sitio, armado para Netlify y scripts de Apps Script. |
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

- **GitHub Pages (publicación actual):** alcanza con que el cambio entre en `main`. No hay paso de compilación.
- **Netlify (alternativa):** `netlify.toml` arma la carpeta `_sitio` con `tools/armar-sitio.sh`, que deja afuera `docs/`, `tools/` y el README. El sitio de Netlify no está conectado al repo: para actualizarlo hay que subir esa carpeta a mano.

Las rutas internas son relativas, así que el mismo código funciona en GitHub Pages, en Netlify y en local.

## Documentos internos

No están enlazados desde el sitio, pero con el repo público cualquiera puede leerlos en GitHub, y GitHub Pages también los sirve por su dirección. Netlify los deja afuera (`tools/armar-sitio.sh` no los copia).

- `docs/classroom/`: copias en texto de las guías del aula de IA y la plantilla de la entrega M0, tal como están en Google Docs.
- `docs/diseno/las-seis-areas.md`: diseño del recorrido "Las seis áreas de tu empresa".
- `tools/apps-script/`: respaldo del código del proyecto de Apps Script "Campus Panal → Classroom".

Las versiones que se usan son las de Google Docs, Classroom y Apps Script: si se cambia algo acá, hay que pasarlo allá.
