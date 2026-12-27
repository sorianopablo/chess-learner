#!/bin/bash
# Deja en dist/ solo los archivos que sirve la web.
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
cp -r index.html acerca css js img vendor manifest.webmanifest sw.js LICENSE.txt dist/
rm dist/vendor/stockfish/package.json
cat > dist/_headers <<'H'
/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/*.txt
  Content-Type: text/plain; charset=utf-8
H
