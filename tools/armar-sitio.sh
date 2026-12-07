#!/bin/sh
# Arma la carpeta que se publica en Netlify (_sitio) con solo los archivos del sitio.
# Quedan afuera: tools/, .github/, README.md, fuentes.md y cualquier archivo interno.
set -e
rm -rf _sitio && mkdir _sitio
for x in index.html panal.css nombres.js fuentes.md assets campus eslabones la-mano-escondida og probar ruta temas test; do
  cp -R "$x" _sitio/
done
# Sitio en etapa de prototipo: que los buscadores no lo indexen.
printf 'User-agent: *\nDisallow: /\n' > _sitio/robots.txt
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > _sitio/_headers
echo "Sitio armado en _sitio/"
