#!/usr/bin/env bash
# Narra um reel com a voz do Seu Zé (Kokoro pm_santa) a partir de reels/<nome>/linhas.json
# e gera a boca (lipsync). Depois ajuste os eventos do roteiro.yaml pelas palavras de audio/fala.json.
set -e
P="$1"; [ -d "$P" ] || { echo "uso: voz/narrar.sh reels/<nome>"; exit 1; }
V="$(dirname "$0")"
python3 "$V/kokoro_falas.py" "$P/audio/falas" "$P/linhas.json" pm_santa 1.1
python3 "$V/montar.py" "$P/audio/falas" "$P/audio/voz.wav" 0.35 0.3 1.0
FIM=$(python3 -c "import json;print(round(json.load(open('$P/audio/voz.json'))[-1][1]+1.3,1))")
TXT=$(python3 -c "import json;print(' '.join(json.load(open('$P/linhas.json'))))")
(cd "$P" && python3 tools/lipsync.py audio/voz.wav --text "$TXT" --out audio/fala.json --js audio/fala.js --name fala --duration "$FIM")
echo "Duração sugerida: $FIM s (use no roteiro.yaml)"
