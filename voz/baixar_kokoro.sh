#!/usr/bin/env bash
# Baixa o modelo de voz grátis Kokoro (~350 MB, não cabe no Git). Rode uma vez por máquina.
set -e
cd "$(dirname "$0")"; mkdir -p kokoro
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f kokoro/kokoro-v1.0.onnx ] || curl -sL -o kokoro/kokoro-v1.0.onnx $B/kokoro-v1.0.onnx
[ -f kokoro/voices-v1.0.bin ] || curl -sL -o kokoro/voices-v1.0.bin $B/voices-v1.0.bin
pip install -q kokoro-onnx soundfile
echo "Kokoro pronto."
