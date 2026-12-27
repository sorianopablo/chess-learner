#!/bin/bash
# Deja en dist/ solo los archivos que sirve la web.
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
cp -r index.html acerca css js img vendor manifest.webmanifest sw.js LICENSE.txt dist/
rm dist/vendor/stockfish/package.json
# Sin esta página, Cloudflare responde a lo que no existe con la portada y un 200, y un archivo que falta parece bueno.
echo '<!doctype html><html lang="es"><meta charset="utf-8"><title>No existe</title><p>Esta página no existe. <a href="/">Ir a Chess Learner</a></p></html>' > dist/404.html
cat > dist/_headers <<'H'
/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/*.txt
  Content-Type: text/plain; charset=utf-8
H
