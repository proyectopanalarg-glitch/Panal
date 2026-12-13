#!/usr/bin/env python3
"""Revisión automática del sitio de Panal.

Corre en cada pull request y en cada cambio a main (ver .github/workflows/revisar.yml).
También se puede correr a mano desde la carpeta del repo:  python3 tools/revisar.py

Revisa:
  1. Links internos rotos (href y src relativos que no apuntan a un archivo existente).
  2. Rutas internas absolutas ("/algo"), que se rompen si el sitio cambia de carpeta.
  3. Palabras prohibidas: consultor/consultora/consultoría y socio/socios.
  4. Autores nombrados en el contenido (lista en tools/autores.txt).
  5. Dependencias externas de fuentes o librerías (Google Fonts, CDNs).
  6. Códigos de invitación de Classroom publicados.
  7. Referencias a Netlify (dado de baja): el sitio vive en GitHub Pages.
  8. Que los escenarios de La Mano Escondida no guarden datos y que solo medicion.js pueda enviar
     (la apuesta anónima, con consentimiento). Leer el resultado del test sí está permitido.
  9. Lista de publicación (tools/publicar.txt): que cada entrada exista, que no incluya carpetas
     internas (docs/, tools/) y que ninguna página publicada enlace a algo que no se publica.
"""
import os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)

def archivos(ext):
    for d, dirs, fs in os.walk("."):
        dirs[:] = [x for x in dirs if not x.startswith(".") and x != "tools"]
        for f in fs:
            if f.endswith(ext):
                yield os.path.join(d, f)[2:]

def texto_visible(html):
    """Saca comentarios y atributos de URL para no marcar nombres que aparecen en direcciones."""
    html = re.sub(r"<!--.*?-->", " ", html, flags=re.S)
    # Las citas de fuentes pueden nombrar a quienes hicieron el estudio: se excluyen de la regla de autores.
    html = re.sub(r'<div class="fuentes">.*?</div>', " ", html, flags=re.S)
    html = re.sub(r'<p class="pie">Fuentes:.*?</p>', " ", html, flags=re.S)
    html = re.sub(r'(href|src)="[^"]*"', " ", html)
    return html

problemas = []
def mal(regla, archivo, detalle):
    problemas.append(f"[{regla}] {archivo}: {detalle}")

publicado = [l.strip().rstrip("/") for l in open("tools/publicar.txt", encoding="utf-8")
             if l.strip() and not l.strip().startswith("#")]
for x in publicado:
    if not os.path.exists(x):
        mal("publicación", "tools/publicar.txt", f"no existe {x}")
    if x in ("docs", "tools", ".github", "README.md"):
        mal("publicación", "tools/publicar.txt", f"{x} es interno y no se publica")
def se_publica(ruta):
    return os.path.normpath(ruta).split(os.sep)[0] in publicado

autores = [l.strip() for l in open("tools/autores.txt", encoding="utf-8")
           if l.strip() and not l.startswith("#")]
re_autores = re.compile(r"\b(" + "|".join(map(re.escape, autores)) + r")\b")
re_prohibidas = re.compile(r"\b(consultor\w*|socios?)\b", re.I)

for f in sorted(archivos(".html")):
    s = open(f, encoding="utf-8").read()
    for attr, u in re.findall(r'(href|src)="([^"]+)"', s):
        if "${" in u or "'+" in u or u.startswith(("http:", "https:", "data:", "mailto:", "#", "javascript:", "tel:")):
            continue
        if u.startswith("/"):
            mal("ruta absoluta", f, u); continue
        destino = os.path.normpath(os.path.join(os.path.dirname(f), u.split("#")[0].split("?")[0]))
        if os.path.isdir(destino):
            destino = os.path.join(destino, "index.html")
        if not os.path.exists(destino):
            mal("link roto", f, u)
        elif se_publica(f) and not se_publica(destino):
            mal("link a algo no publicado", f, u)
    visible = texto_visible(s)
    for m in set(re_prohibidas.findall(visible)):
        mal("palabra prohibida", f, m)
    for m in set(re_autores.findall(visible)):
        mal("autor nombrado", f, m)
    for dom in ("fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com"):
        if dom in s:
            mal("dependencia externa", f, dom)
    if re.search(r"cjc=[a-z0-9]+", s):
        mal("código de Classroom", f, "hay un link con código de invitación (cjc=)")
    if "netlify.app" in s:
        mal("Publicación", f, "referencia a Netlify: la publicación es GitHub Pages (github.io)")

for f in sorted(archivos(".js")):
    s = open(f, encoding="utf-8").read()
    visible = re.sub(r"https?://\S+", " ", s)
    for m in set(re_prohibidas.findall(visible)):
        mal("palabra prohibida", f, m)
    for m in set(re_autores.findall(visible)):
        mal("autor nombrado", f, m)
    if f.startswith("la-mano-escondida/"):
        if re.search(r"localStorage\.setItem|sessionStorage|document\.cookie", s):
            mal("privacidad", f, "un escenario no puede guardar datos")
        if f != "la-mano-escondida/motor/medicion.js" and re.search(r"fetch\(|sendBeacon|XMLHttpRequest", s):
            mal("privacidad", f, "solo medicion.js puede enviar, y solo la apuesta con consentimiento")

for f in sorted(archivos(".html")):
    if f.startswith("la-mano-escondida/"):
        s = open(f, encoding="utf-8").read()
        if re.search(r"fetch\(|sendBeacon|XMLHttpRequest|localStorage\.setItem|sessionStorage|document\.cookie", s):
            mal("privacidad", f, "un escenario no puede enviar ni guardar datos")

if problemas:
    print(f"Se encontraron {len(problemas)} problemas:\n")
    print("\n".join(problemas))
    sys.exit(1)
print("Revisión OK: links, vocabulario, autores, dependencias, Classroom, publicación y privacidad.")
