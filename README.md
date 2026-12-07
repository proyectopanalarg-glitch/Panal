# Sitio de Panal

Sitio de Panal publicado con GitHub Pages en <https://proyectopanalarg-glitch.github.io/Panal/>.
Es la única publicación: la copia vieja en Netlify se da de baja.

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
| `fuentes.md` | Todas las fuentes de datos citadas en Eslabones. |
| `tools/` | Revisión automática del sitio. |

## Reglas del contenido

- No se usan las palabras "consultor", "consultora", "consultoría", "socio" ni "socios".
- No se nombran autores en el contenido. Las citas de fuentes de datos sí pueden nombrarlos.
- Las rutas internas son siempre relativas, para que el sitio funcione igual con dominio propio.
- No se cargan fuentes ni librerías desde servidores externos.
- Los escenarios de La Mano Escondida no envían ni guardan datos.

## Revisión automática

`tools/revisar.py` revisa todo lo anterior, más los links internos rotos y los códigos de Classroom publicados.
Corre sola en cada pull request y en cada cambio a `main` (`.github/workflows/revisar.yml`).
Para correrla a mano: `python3 tools/revisar.py`. Para sumar un autor a la lista, editá `tools/autores.txt`.

## Datos que salen del navegador

- **Test del hexágono y ruta:** la devolución opcional (anónima) se envía a una app web de Google Apps Script
  (constante `DEVOL_URL` en `eslabones/test/index.html` y `eslabones/ruta/index.html`).
- **Campus:** el registro de avance está apagado (`sheetUrl` y `formUrlTemplate` vacíos en el `SITE` de cada curso).
  Si se activa, el motor pide aceptar el aviso de datos antes de empezar y no envía nada sin ese consentimiento.
- **Aulas de Classroom:** son por invitación. El sitio enlaza al aula, pero no publica códigos de ingreso.

## Direcciones viejas

`/test/`, `/ruta/` y `/temas/...` redirigen a `eslabones/`.
