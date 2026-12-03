# Seu Zé Curió (@seuzecurio)

Canal de reels de curiosidades no Instagram. O mascote é o **Seu Zé**: velho barbudão e gordinho,
de chapéu surrado e suspensório (`voz/04_velho.js`). A voz é o **Kokoro `pm_santa`** (grátis, local).
O dono do canal fala português simples. Responda a ele em texto corrido, sem jargão.

## Estrutura

- `reels/<nome>/`: cada reel é um projeto do motor de vídeo (veja `reels/lua/README.md`).
  `linhas.json` guarda a narração, uma frase por item. `reels/lua` e `reels/aviao` são os modelos.
- `voz/`: `baixar_kokoro.sh` (uma vez por máquina), `narrar.sh reels/<nome>` (voz + boca),
  `kokoro_falas.py`, `montar.py`, `04_velho.js` (o mascote).
- `publicar/buffer.py`: posta no Instagram pelo Buffer e lista posts. A chave do Buffer é injetada
  pelo proxy do ambiente (no código vai só `proxy-injected`). **Nunca** coloque chave real em arquivo.
- `docs/`: GitHub Pages. Os vídeos publicados ficam em `docs/videos/<nome>.mp4` e viram
  `https://warley123.github.io/seuzecurio/videos/<nome>.mp4`. O Buffer só aceita vídeo por link público.
- `posts.json`: registro de cada post (tema, data, id do Buffer, link) para a análise.

## Fazer um reel novo

1. Escolha um tema de curiosidade com gancho forte (pergunta no começo). Confira cada fato em fonte
   confiável (NASA, IBGE, enciclopédia, artigo científico). Na dúvida, corte o fato.
2. Copie o modelo mais parecido: `cp -r reels/lua reels/<nome>`. Escreva `linhas.json`
   (5 a 8 frases, 25 a 40 s no total, última frase pede para compartilhar).
3. `bash voz/narrar.sh reels/<nome>`. Pegue os tempos das palavras em `audio/fala.json` e escreva os
   eventos do `roteiro.yaml` (prefixos: `t_` pop, `w_` troca de bloco, `d_` ding, `k_` tique,
   `i_` impacto, `x_` erro). Ponha `duration` com o valor sugerido.
4. Reescreva `scenes/10_video.js` com os visuais do tema. Mantenha a legenda palavra por palavra e o
   Seu Zé embaixo (`L.makeAvatar(root, { ...VELHO_OPTS, ... }); vestirVelho(av);`).
5. No projeto: `python3 tools/make_cues.py`, `python3 audio/make_audio.py`,
   `PLAYWRIGHT_FROM=/opt/node-tools node tools/preview.mjs --range 1:30:3 --sheet` (olhe o sheet.png),
   `python3 tools/check_text.py --dom`, `node tools/render.mjs --workers 6`, `node tools/assemble.mjs`,
   `python3 tools/verify.py`. A falha "imagem no quadro do cue" é esperada (o mascote e o fundo se
   mexem o tempo todo). O que importa é a sincronia de áudio passar.
6. Copie o MP4 de `out/` para `docs/videos/<nome>.mp4`, faça commit e push na `main` e espere o
   link público responder 200 (o Pages leva 1 a 3 minutos).
7. Escreva a legenda (gancho + 3 a 5 hashtags de curiosidade em português) e poste:
   `python3 publicar/buffer.py postar https://warley123.github.io/seuzecurio/videos/<nome>.mp4 legenda.txt --quando <ISO UTC>`.
   Registre em `posts.json`.

## Analisar

Toda semana: `python3 publicar/buffer.py metricas`. Veja os temas que mais tiveram visualizações e
compartilhamentos e faça mais daquele tipo (continuação, outro ângulo do mesmo assunto).

## Preparar uma máquina nova

`bash voz/baixar_kokoro.sh` e `pip install numpy soundfile pyyaml requests`. O Playwright já vem na nuvem.
