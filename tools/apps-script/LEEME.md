# Apps Script: Campus Panal → Classroom

Copia de respaldo del proyecto de Apps Script **"Campus Panal → Classroom (script)"**, exportada el 13/12/2026.

- Proyecto: `18vVFU2IVXNc9nWFhj9vq6MX7ZJewo3lv21ktRgsVlucLW2wmZQll2jKx`
- La versión que corre es la de Apps Script, no esta. Si se cambia algo acá, hay que pegarlo allá.

| Archivo en el repo | Archivo en Apps Script | Qué hace |
| --- | --- | --- |
| `appsscript.json` | appsscript | Manifiesto: zona horaria, permisos y servicios |
| `ajustes.gs` | ajustes | `doPost` (recibe las devoluciones del sitio), `EJECUTAR_TODO`, `crearAulaIA` y los niveles de IA |
| `campus-panal-classroom.gs` | "Campus Panal → Classroom". | Arma los cursos, temas y materiales de Classroom |
| `rutas-7-y-8.gs` | RUTAS 7 y 8 | Rutas 7 y 8 del campus y utilidades de paginado |

## Notas

Los otros scripts del repo (`tools/devolucion-foda-classroom.gs` y `tools/medicion-apps-script.gs`) todavía no están instalados en este proyecto.
