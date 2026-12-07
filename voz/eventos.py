#!/usr/bin/env python3
"""Escreve o roteiro.yaml de um reel a partir de reel.json e das palavras da narração (audio/fala.json).
reel.json: {"titulo": "...", "duracao_min": 61.5 (opcional), "eventos": [["w_ar", "Primeiro"], ["d_15", "quinze"], ...], "numeros_ok": [...]}
Cada evento cai no início da palavra indicada ("#3" = início da 3a frase) (procurada em ordem, depois do evento anterior).
Eventos w_ (troca de bloco) caem 0,05 s antes da palavra."""
import json, re, sys, unicodedata
from pathlib import Path

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))

P = Path(sys.argv[1])
spec = json.load(open(P / 'reel.json'))
words = json.load(open(P / 'audio/fala.json'))['words']
fim = json.load(open(P / 'audio/voz.json'))[-1][1]
dur = round(fim + 1.3, 1)
dur = max(dur, float(spec.get('duracao_min', 0)))  # relato: "duracao_min": 61.5 (monetização pede mais de 1 min)
ev, i = {'t_tit': 0.3}, 0
frases = json.load(open(P / 'audio/voz.json'))
for nome, palavra in spec['eventos']:
    if palavra.startswith('#'):  # início da frase N (1 = primeira)
        t0 = frases[int(palavra[1:]) - 1][0]
        ev[nome] = round(t0 - (0.05 if nome.startswith('w_') else 0), 3)
        while i < len(words) and words[i]['t0'] < t0 - 0.1:
            i += 1
        continue
    alvo = norm(palavra)
    while i < len(words) and norm(words[i]['w']) != alvo:
        i += 1
    if i >= len(words):
        sys.exit(f'palavra "{palavra}" (evento {nome}) não encontrada na narração, na ordem')
    t = words[i]['t0'] - (0.05 if nome.startswith('w_') else 0)
    ev[nome] = round(t, 3)
    i += 1
nums = json.dumps(spec.get('numeros_ok', []), ensure_ascii=False)
y = [f"# {spec.get('titulo', P.name)}", f"name: {P.name}", f"duration: {dur}", "fps: 60", "bpm: 120", "cover: 1.4", "",
     "scenes:", f"  - {{id: v, start: 0, end: {dur}}}", "", "events:"]
y += [f"  {k}: {v}" for k, v in ev.items()]
y += ["", "words: []", "data: {}", f"numeros_ok: {nums}", ""]
(P / 'roteiro.yaml').write_text('\n'.join(y), encoding='utf-8')
print(f'roteiro.yaml: {dur} s, {len(ev)} eventos')
