#!/usr/bin/env sh
# Genera dondesalem-v2networks.zip con el contenido de dist/ (incluye .htaccess).
set -e
ROOT="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
test -d dist || {
	echo "No hay carpeta dist/. Ejecutá: npm run build"
	exit 1
}
OUT="$ROOT/dondesalem-v2networks.zip"
rm -f "$OUT"
(cd dist && zip -rq "$OUT" . -x "*.DS_Store" -x "__MACOSX/*")
echo ""
echo "✓ Creado: $OUT"
ls -lh "$OUT" | awk '{print "  Tamaño:", $5}'
echo ""
echo "Siguiente paso: subí este ZIP a public_html en cPanel → Extraer → borrá el ZIP."
echo "Asegurate de que al extraer quede index.html y _astro/ en public_html (no public_html/dist/)."
