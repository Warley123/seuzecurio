#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Som genérico dos reels: música de fundo (estilo em reel.json "musica") + efeito por evento, pelo prefixo do nome no roteiro.
t_ = pop (texto entrando), w_ = whoosh (troca de bloco), d_ = ding (revelação), k_ = tique (contagem),
i_ = impacto, x_ = erro (som grave curto)."""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import synth as S  # noqa: E402

C = S.load_cues()
G = S.grid(C)
EV = C['events']
DUR = C['duration']
NOTAS = ['C6', 'D6', 'E6', 'G6', 'A6']

# Estilos de música de fundo. No reel.json: "musica": "suspense"  ou, trocando no meio do vídeo,
# "musica": [["suspense", "inicio"], ["festa", "w_resgate"]]. Sem "musica", escolhe pelo nome do reel.
ESTILOS = {
    'alegre': dict(chords=('C', 'G', 'Am', 'F'), plucks=True, clap_on=True, hats=True, level=-15.0),
    'aventura': dict(chords=('Am', 'F', 'C', 'G'), plucks=False, clap_on=True, hats=True, level=-15.0),
    'calma': dict(chords=('F', 'C', 'Dm', 'G'), plucks=True, clap_on=False, hats=True, bars_per_chord=2, level=-17.0),
    'suspense': dict(chords=('Am', 'Dm', 'Em', 'Am'), plucks=False, clap_on=False, hats=False, bars_per_chord=2, level=-17.0),
    'festa': dict(chords=('C', 'F', 'G', 'C'), plucks=True, clap_on=True, hats=True, level=-13.5),
}
# volume dos efeitos (dB): mais baixos para não brigar com a voz
VOL = dict(pop=-14.0, whoosh=-15.0, ding=-13.0, tique=-9.0, impacto=-8.0, erro=-11.0)


def musica():
    import json
    f = Path(__file__).resolve().parent.parent / 'reel.json'
    m = json.load(open(f)).get('musica') if f.exists() else None
    if not m:
        nome = str(C.get('name', ''))
        ops = ['alegre', 'aventura', 'calma']
        m = ops[sum(map(ord, nome)) % len(ops)]
    if isinstance(m, str):
        m = [[m, 'inicio']]
    segs = []
    for i, (estilo, ev) in enumerate(m):
        t0 = 0.0 if ev == 'inicio' else float(EV[ev])
        t1 = DUR if i + 1 == len(m) else float(EV[m[i + 1][1]])
        segs.append((estilo, t0, t1))
    return segs


def score(mx):
    impactos = [t for k, t in EV.items() if k.startswith('i_')]
    if G:
        for j, (estilo, t0, t1) in enumerate(musica()):
            S.groove(mx, G, t0, t1, kick_skip=impactos, label=f'gr{j}', **ESTILOS.get(estilo, ESTILOS['aventura']))
    for i, (k, t) in enumerate(sorted(EV.items(), key=lambda kv: kv[1])):
        nota = NOTAS[i % len(NOTAS)]
        if k.startswith('t_'):
            mx.hit('sfx', S.pop(S.nf(nota) / 2, k, soft=0.5), t, f'{k} (pop)', (300, 6000), gain_db=VOL['pop'])
        elif k.startswith('w_'):
            mx.add('sfx', S.whoosh(0.3, 300, 5000, k, peak_at=0.85), t - 0.25, VOL['whoosh'])
        elif k.startswith('d_'):
            mx.hit('sfx', S.ding(S.nf(nota), k, tau=0.35), t, f'{k} (ding)', (800, 9000), gain_db=VOL['ding'], send={'hall': 0.35})
        elif k.startswith('k_'):
            mx.hit('sfx', S.clock_tick('tick', k), t, f'{k} (tique)', (1000, 9000), gain_db=VOL['tique'])
        elif k.startswith('i_'):
            mx.hit('trans', S.impact(k, f_hi=110, f_lo=45, tau_a=0.5), t, f'{k} (impacto)', (60, 8000), gain_db=VOL['impacto'],
                   send={'hall': 0.25})
            mx.duck.append((t - 0.05, 8.0, 0.01, 0.3, 0.4))
        elif k.startswith('x_'):
            mx.hit('sfx', S.thump(220, 110, 0.03, 0.15, 0.4, k, drive=2.0, lp=2500.0), t, f'{k} (erro)', (80, 3000),
                   gain_db=VOL['erro'])


def voz(mx):
    import json
    import soundfile as sf
    x, sr = sf.read(str(Path(__file__).parent / 'voz.wav'))
    mx.add('voz', x, 0.0, gain_db=2.0, send={'hall': 0.04})
    for a, b in json.load(open(Path(__file__).parent / 'voz.json')):
        mx.duck.append((a - 0.1, 7.0, 0.08, b - a, 0.4))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quick', action='store_true')
    a = ap.parse_args()
    mx = S.Mixer(DUR)
    score(mx)
    voz(mx)
    total, stems = S.mixdown(mx, fade_out=(DUR - 0.6, DUR))
    res = S.finish(mx, total, stems, C, quick=a.quick)
    if not a.quick and not res['ok']:
        sys.exit(1)


if __name__ == '__main__':
    main()
