#!/usr/bin/env python3
"""Coloca a capa no começo do vídeo (0,3 s), para o Buffer usar esse quadro como capa.

O Buffer não aceita imagem de capa separada (as redes não deixam): só escolhe um quadro do próprio
vídeo (thumbnailOffset). Então a capa vira os primeiros quadros, e no postar vai --capa-ms 100.

Uso: python3 publicar/capa_no_video.py video.mp4 capa.jpg saida.mp4
"""
import subprocess
import sys

DUR = 0.3


def main():
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    video, capa, saida = sys.argv[1:]
    fps = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate",
                                   "-of", "csv=p=0", video], text=True).strip()
    ms = int(DUR * 1000)
    filtro = (f"[0:v]scale=1080:1920,setsar=1,fps={fps},format=yuv420p,trim=duration={DUR}[c];"
              f"[1:v]scale=1080:1920,setsar=1,fps={fps},format=yuv420p[v];[c][v]concat=n=2:v=1:a=0[out];"
              f"[1:a]adelay={ms}|{ms}[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-t", str(DUR + 0.2), "-i", capa, "-i", video,
                    "-filter_complex", filtro, "-map", "[out]", "-map", "[a]", "-c:v", "libx264", "-crf", "19", "-preset", "medium",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida], check=True)
    print("pronto", saida)


if __name__ == "__main__":
    main()
