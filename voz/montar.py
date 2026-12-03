# junta as falas numa trilha só (48k mono), com aceleração e pausas; grava starts.json
import sys, json, subprocess
import numpy as np, soundfile as sf
from pathlib import Path
pasta, saida = Path(sys.argv[1]), Path(sys.argv[2])
inicio, pausa, tempo = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
n = len(json.load(open(pasta/"duracoes.json")))
partes, starts, t = [], [], inicio
for i in range(n):
    f = pasta/f"r{i}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",pasta/f"l{i}.wav","-af",f"atempo={tempo}","-ar","48000","-ac","1",f],check=True)
    x, sr = sf.read(f); starts.append([round(t,3), round(t+len(x)/sr,3)])
    partes.append((t, x)); t += len(x)/sr + pausa
tot = np.zeros(int((t+1)*48000))
for t0, x in partes:
    i = int(t0*48000); tot[i:i+len(x)] += x
sf.write(saida, tot, 48000)
json.dump(starts, open(saida.with_suffix(".json"),"w")); print(starts, round(t,2))
