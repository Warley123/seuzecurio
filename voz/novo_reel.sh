#!/usr/bin/env bash
# Cria reels/<nome> a partir do modelo. Depois: escreva linhas.json, reel.json e scenes/20_reel.js,
# rode voz/narrar.sh reels/<nome> e voz/eventos.py reels/<nome>.
set -e
R="$(dirname "$0")/.."; N="$1"; [ -n "$N" ] || { echo "uso: voz/novo_reel.sh <nome>"; exit 1; }
cp -r "$R/reels/_modelo" "$R/reels/$N"; cp "$R/motor/10_blocos.js" "$R/voz/04_velho.js" "$R/reels/$N/scenes/"
echo "criado reels/$N"
