#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Som genérico dos reels: groove de fundo + efeito por evento, pelo prefixo do nome no roteiro.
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


def score(mx):
    impactos = [t for k, t in EV.items() if k.startswith('i_')]
    if G:
        S.groove(mx, G, 0.0, DUR, chords=('Am', 'F', 'C', 'G'), level=-11.0, kick_skip=impactos, plucks=False)
    for i, (k, t) in enumerate(sorted(EV.items(), key=lambda kv: kv[1])):
        if k.startswith('t_'):
            mx.hit('sfx', S.pop(S.nf(NOTAS[i % len(NOTAS)]) / 2, k, soft=0.3), t, f'{k} (pop)', (300, 6000), gain_db=-9.0)
        elif k.startswith('w_'):
            mx.add('sfx', S.whoosh(0.3, 300, 6000, k, peak_at=0.85), t - 0.25, -10.0)
        elif k.startswith('d_'):
            mx.hit('sfx', S.ding(S.nf('E6'), k, tau=0.5), t, f'{k} (ding)', (800, 9000), gain_db=-7.0, send={'hall': 0.3})
        elif k.startswith('k_'):
            mx.hit('sfx', S.clock_tick('tick', k), t, f'{k} (tique)', (1000, 9000), gain_db=-4.0)
        elif k.startswith('i_'):
            mx.hit('trans', S.impact(k, f_hi=110, f_lo=45, tau_a=0.5), t, f'{k} (impacto)', (60, 8000), gain_db=-4.0,
                   send={'hall': 0.25})
            mx.duck.append((t - 0.05, 8.0, 0.01, 0.3, 0.4))
        elif k.startswith('x_'):
            mx.hit('sfx', S.thump(220, 110, 0.03, 0.15, 0.4, k, drive=2.0, lp=2500.0), t, f'{k} (erro)', (80, 3000),
                   gain_db=-6.0)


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
