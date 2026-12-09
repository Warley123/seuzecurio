# Seu Zé Curió (@seuzecurio)

Canal de vídeos curtos no Instagram, TikTok e YouTube Shorts (os três pelo Buffer; o mesmo vídeo
vai para as três redes). Dois tipos de vídeo: **curiosidades** e **relatos** (histórias reais de
sobrevivência que ensinam algo). O mascote é o **Seu Zé**: velho barbudão e gordinho,
de chapéu surrado e suspensório (`voz/04_velho.js`). A voz é o **Kokoro `pm_santa`** (grátis, local).
O dono do canal fala português simples. Responda a ele em texto corrido, sem jargão.

## Estrutura

- `reels/<nome>/`: cada reel é um projeto do motor de vídeo (veja `reels/lua/README.md`).
  `linhas.json` guarda a narração, uma frase por item. `reels/lua` e `reels/aviao` são os modelos.
- `voz/`: `baixar_kokoro.sh` (uma vez por máquina), `narrar.sh reels/<nome>` (voz + boca),
  `kokoro_falas.py`, `montar.py`, `04_velho.js` (o mascote).
- `publicar/buffer.py`: posta no Instagram, TikTok e YouTube pelo Buffer e lista posts (campo `rede`).
  O título do YouTube sai sozinho da primeira frase da legenda. A chave do Buffer é injetada
  pelo proxy do ambiente (no código vai só `proxy-injected`). **Nunca** coloque chave real em arquivo.
- `docs/`: GitHub Pages. Os vídeos publicados ficam em `docs/videos/<nome>.mp4` e viram
  `https://warley123.github.io/seuzecurio/videos/<nome>.mp4`. O Buffer só aceita vídeo por link público.
- `posts.json`: registro de cada post (tipo `curiosidade` ou `relato`, data, `buffer_ids` por rede,
  link) para a análise.

## Fazer um reel novo (jeito rápido, com o motor de blocos)

1. Escolha o tema (veja `temas.md`; relato segue também a seção "Relatos" abaixo). Gancho forte na primeira frase. Confira cada fato em fonte
   confiável (NASA, IBGE, enciclopédia, artigo científico). Na dúvida, corte o fato.
2. `bash voz/novo_reel.sh <nome>` (nome curto, sem acento). Escreva em `reels/<nome>/`:
   - `linhas.json`: 5 a 7 frases, 20 a 35 s no total (relato: veja "Relatos"), números por extenso (a voz lê melhor),
     a última frase pede para seguir, curtir e compartilhar ("Segue o Seu Zé, curte e manda pra quem...!").
     O cartão "+ SEGUE O SEU ZÉ" com coração e compartilhar aparece sozinho no fim (y 880 a 1080; deixe livre).
   - `reel.json`: título e eventos. Cada evento cai numa palavra da narração, procurada em ordem.
     Relato: veja "Relatos" (mais de 1 minuto, modo cinema). Use `"#N"` para o início da frase N (todo `w_` deve ser `#N`). Prefixos: `w_` troca de bloco
     (whoosh), `d_` revelação (ding, e o Seu Zé aponta), `t_` pop, `x_` erro. O último é `w_fim`.
     Ponha em `numeros_ok` os números que aparecem na tela.
     Música: `"musica": "alegre" | "aventura" | "calma" | "suspense" | "festa"`, ou trocando no meio:
     `[["suspense", "inicio"], ["festa", "w_resgate"]]` (sem isso, escolhe sozinha). Os efeitos já saem baixinhos.
   - `scenes/20_reel.js`: `window.REEL` com os blocos (veja o cabeçalho de `motor/10_blocos.js` e os
     exemplos `reels/ceu`, `reels/sol`, `reels/coracao`, `reels/mar`). Área livre para os desenhos:
     y de 300 a 1050. Legenda fica em y 1112 e o Seu Zé embaixo, automáticos.
     Capriche: o dono quer desenho bem animado e profissional. Use `D.pessoa` (bonecos com contorno,
     rosto, piscando), `D.multidao` com `vibra: 1` (povo pulando e comemorando), `D.confete`, `D.bandeira`,
     coisas se mexendo o tempo todo. A roupa do Seu Zé muda sozinha de vídeo para vídeo
     (ou `roupaZe: 'verde' | 'vermelha' | 'azul' | 'amarela' | 'pescador' | 'festa'` no REEL).
     Cenário claro atrás do título: escureça o céu, senão o título some.
3. `bash voz/narrar.sh reels/<nome>` e depois `python3 voz/eventos.py reels/<nome>`.
4. No projeto: `python3 tools/make_cues.py`, `python3 audio/make_audio.py`,
   `PLAYWRIGHT_FROM=/opt/node-tools node tools/preview.mjs --range 1:30:3 --sheet` e OLHE o
   `frames-preview/last/sheet.png` (texto cortado? desenho em cima do texto? corrija e repita),
   `python3 tools/check_text.py --dom` (números de contagem intermediária são normais),
   `node tools/render.mjs --workers 6`, `node tools/assemble.mjs`, `python3 tools/verify.py`.
   Falhas esperadas: "imagem no quadro do cue" (tudo se mexe o tempo todo) e um `d_` "fora de
   1 quadro" quando o ding cai embaixo da voz. O resto tem que passar.
5. `cp reels/<nome>/out/duelo-<nome>.mp4 docs/videos/<nome>.mp4`, escreva `legendas/<nome>.txt`
   (pergunta-gancho, uma linha de contexto, "Segue @seuzecurio, curte e manda pra quem...", 5 hashtags em português),
   commit e push na `main`.
6. Agende: `python3 publicar/buffer.py postar https://warley123.github.io/seuzecurio/videos/<nome>.mp4 legendas/<nome>.txt --quando <ISO UTC>`.
   Isso cria um post em cada rede (Instagram, TikTok, YouTube) e imprime `{"buffer_ids": {...}}`.
   Se uma rede falhar e as outras não, repita só a que falhou com `--redes <rede>`.
   Logo depois do push o GitHub Pages ainda não publicou: o Buffer responde "Video could not be
   read from its URL". Espere 45 s e tente de novo (até 10 vezes).
7. Registre em `posts.json` (com `tipo` e os `buffer_ids`) e mova o tema para "Já feitos" em `temas.md`. Commit e push.

## Relatos

Uma história real de sobrevivência (ou de desastre) contada pelo Seu Zé, ensinando no caminho
por que a pessoa viveu: o que protegeu, o que ela fez certo, o que deu errado com os outros.
- **Mais de 1 minuto** (algumas plataformas só pagam vídeo com mais de 60 s): 12 a 15 frases,
  61 a 70 s. Ponha `"duracao_min": 61.5` no `reel.json`; se a narração der mais de 72 s, enxugue.
- **Modo cinema**: nas partes da história o Seu Zé sai de cena (só a voz dele fica) e a tela mostra
  o personagem fazendo o que fez para sobreviver. Use `semZe: true` no bloco e desenhe a pessoa com
  `D.pessoa(x, y, { s, pose, t, ... })` (poses e opções no cabeçalho de `motor/10_blocos.js`).
  Personagem grande (s 1,3 a 2), pés por volta de y 1300 a 1420; título em y 230; a legenda desce
  sozinha para y 1400. O Seu Zé aparece no gancho, nas lições e no fecho. Modelos: `reels/mineiros`
  (o mais caprichado: povo comemorando, confete, bandeira, música que muda) e `reels/juliane`.
- Frase 1 é o gancho com o desfecho surpreendente ("Em mil novecentos
  e dois um vulcão matou quase uma cidade inteira. Um dos poucos que escaparam estava preso.").
- Depois: o lugar e o perigo, o que aconteceu, e 2 ou 3 "lições" (cada uma um bloco com desenho:
  parede grossa, janela virada, ar, água...). A última frase fecha com a lição e "Manda pra quem...".
- Só casos reais bem documentados (enciclopédia, jornal, relato oficial). Datas e números
  conferidos; se as fontes discordam, diga "cerca de" ou corte. Sem detalhes de morte pesados.
- Fundo `noite` ou `quente` combina; `x_` marca o que deu errado, `d_` cada lição.
- Curiosidades continuam curtas (20 a 35 s).

## Rotina diária (tarefa agendada)

Horários dos posts: **12h e 20h de Brasília** (15:00Z e 23:00Z), 2 por dia, nas três redes.
Mistura: o post das **20h de segunda, quarta e sexta** (horário de Brasília) é um **relato**;
todos os outros são curiosidades.
1. Prepare a máquina (seção abaixo).
2. `python3 publicar/buffer.py agendados`: conte só os de `"rede": "instagram"`. Se já houver 4 ou mais agendados, não crie nada,
   só avise. Senão, faça reels novos até ter 4 agendados, preenchendo os horários livres
   (12h e 20h) do mais cedo para o mais tarde, a partir de hoje (a rotina roda de madrugada). Relato só no slot das 20h de seg/qua/sex.
3. Siga "Fazer um reel novo" para cada um.
4. Às segundas-feiras, faça também a análise (abaixo) e anote em `analise.md`.
5. No fim, mande ao dono os MP4 novos (SendUserFile) com uma linha dizendo o tema e o horário de
   cada um, para ele poder cancelar no Buffer se não gostar.

## Analisar

Toda semana: `python3 publicar/buffer.py metricas`. Veja os temas que mais tiveram visualizações e
compartilhamentos e faça mais daquele tipo (continuação, outro ângulo do mesmo assunto).

## Preparar uma máquina nova

`bash voz/baixar_kokoro.sh` e `pip install numpy soundfile pyyaml requests`. O Playwright já vem na nuvem.
A chave do Buffer fica no ambiente (proxy). Se o Buffer responder 401, avise o dono: a chave vence em dezembro de 2027.
