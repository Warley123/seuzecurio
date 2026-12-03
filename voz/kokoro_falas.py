# Gera uma fala por linha com o Kokoro (grátis, local). uso: kokoro_falas.py pasta linhas.json voz velocidade
import sys, json, subprocess
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
AQUI = Path(__file__).parent
pasta, linhas = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text())
voz = sys.argv[3] if len(sys.argv) > 3 else "pm_santa"; vel = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
pasta.mkdir(exist_ok=True)
k = Kokoro(str(AQUI/"kokoro/kokoro-v1.0.onnx"), str(AQUI/"kokoro/voices-v1.0.bin"))
dur = []
for i, txt in enumerate(linhas):
    s, sr = k.create(txt, voice=voz, speed=vel, lang="pt-br")
    sf.write(pasta/f"raw{i}.wav", s, sr)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",pasta/f"raw{i}.wav","-af",
      "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
      "-ar","48000","-ac","1",pasta/f"l{i}.wav"],check=True)
    dur.append(sf.info(pasta/f"l{i}.wav").duration)
json.dump(dur, open(pasta/"duracoes.json","w")); print([round(d,2) for d in dur])
