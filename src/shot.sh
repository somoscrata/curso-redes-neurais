#!/usr/bin/env bash
# Captura slides de uma aula: ./shot.sh N [slide ...]  (sem slides = todos)
# Saída: $OUT (padrão /tmp/shots/aulaN)/NN.png
set -e
N=$1; shift
F="$(cd "$(dirname "$0")/.." && pwd)/aula-$(printf %02d $N).html"
OUT=${OUT:-/tmp/shots/aula$N}; mkdir -p "$OUT"
TOTAL=$(grep -c '<section' "$F")
LIST=${@:-$(seq 1 $TOTAL)}
for k in $LIST; do
  # sufixo .99 = último passo (o engine limita ao máximo)
  google-chrome --headless=new --disable-gpu --hide-scrollbars --no-sandbox --virtual-time-budget=2500 \
    --window-size=1920,1080 --screenshot="$OUT/$(printf %02d $k).png" "file://$F#$k.99" >/dev/null 2>&1
done
echo "$OUT ($TOTAL slides)"
