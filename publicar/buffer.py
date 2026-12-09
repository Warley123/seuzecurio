#!/usr/bin/env python3
"""Posta reels no Instagram @seuzecurio pelo Buffer e lê as métricas.

A chave do Buffer NÃO fica aqui: o proxy do ambiente coloca a chave nas chamadas para
api.buffer.com. No código vai só o texto "proxy-injected".

Uso:
  python3 publicar/buffer.py canais
  python3 publicar/buffer.py postar URL_DO_VIDEO legenda.txt [--quando 2026-12-04T21:30:00Z | --agora | --fila]
        [--redes instagram,tiktok,youtube]   (padrão: as três; imprime o id do post de cada rede)
        [--capa https://warley123.github.io/seuzecurio/capas/NOME.jpg]   (capa feita com publicar/capa.mjs)
  python3 publicar/buffer.py agendados
  python3 publicar/buffer.py metricas
  python3 publicar/buffer.py apagar ID [ID ...]   (apaga posts agendados, para trocar o vídeo)
"""
import argparse
import json
import sys

import requests

API = "https://api.buffer.com"
ORG = "6b10de1055320b777b6b3680"        # "My organization" no Buffer
CANAL = "6b10e4dd8541f09ecb28f8a5"      # Instagram @seuzecurio (conta profissional)
CANAIS = {
    "instagram": CANAL,
    "tiktok": "6b119dde8541f09ecb3281e1",   # TikTok @seuzecurio
    "youtube": "6b11a2358541f09ecb32f449",  # YouTube "Seu Zé Curió" (Shorts)
}


def gql(query, variables=None):
    r = requests.post(API, timeout=60,
                      headers={"Authorization": "Bearer proxy-injected", "Content-Type": "application/json"},
                      json={"query": query, "variables": variables or {}})
    if r.status_code != 200:
        raise SystemExit(f"Buffer respondeu {r.status_code}: {r.text[:400]}")
    d = r.json()
    if d.get("errors"):
        raise SystemExit("Erro do Buffer: " + json.dumps(d["errors"], ensure_ascii=False)[:600])
    return d["data"]


def canais():
    q = "query($o:OrganizationId!){ channels(input:{organizationId:$o}){ id name service type isDisconnected } }"
    print(json.dumps(gql(q, {"o": ORG}), indent=2, ensure_ascii=False))


def titulo_de(legenda):
    """Título do YouTube: a primeira frase da legenda (a pergunta-gancho), até 100 letras."""
    linha = legenda.strip().splitlines()[0]
    for fim in "?!.":
        if fim in linha:
            linha = linha[:linha.index(fim) + 1]
            break
    return linha[:100]


def texto_tiktok(legenda):
    """TikTok: a legenda sem linhas vazias repetidas (curta já é o padrão das nossas)."""
    return "\n".join(l for l in legenda.strip().splitlines() if l.strip())


def metadados(rede, legenda):
    if rede == "instagram":
        return {"instagram": {"type": "reel", "shouldShareToFeed": True, "isAiGenerated": True}}
    if rede == "tiktok":
        return {"tiktok": {"isAiGenerated": True}}
    if rede == "youtube":
        return {"youtube": {"type": "short", "title": titulo_de(legenda), "privacy": "public",
                            "madeForKids": False, "notifySubscribers": True, "categoryId": "27",
                            "isAiGenerated": True, "license": "youtube", "embeddable": True}}
    raise SystemExit("rede desconhecida: " + rede)


def postar_rede(rede, video, legenda, quando=None, agora=False, capa_ms=1400, capa=None):
    mode = "shareNow" if agora else ("customScheduled" if quando else "addToQueue")
    texto = texto_tiktok(legenda) if rede == "tiktok" else legenda
    inp = {
        "text": texto,
        "channelId": CANAIS[rede],
        "schedulingType": "automatic",
        "mode": mode,
        "assets": [{"video": dict({"url": video, "metadata": {"thumbnailOffset": capa_ms}}, **({"thumbnailUrl": capa} if capa else {}))}],
        "metadata": metadados(rede, legenda),
    }
    if quando:
        inp["dueAt"] = quando
    q = """mutation($i:CreatePostInput!){ createPost(input:$i){
      ... on PostActionSuccess { post { id status dueAt } }
      ... on MutationError { message } } }"""
    res = gql(q, {"i": inp})["createPost"]
    if "message" in res:
        raise SystemExit(f"Buffer recusou o post ({rede}): " + res["message"])
    return res["post"]


def postar(video, legenda, quando=None, agora=False, capa_ms=1400, redes=("instagram", "tiktok", "youtube"), capa=None):
    ids = {}
    for rede in redes:
        post = postar_rede(rede, video, legenda, quando, agora, capa_ms, capa)
        ids[rede] = post["id"]
        print(rede, json.dumps(post, ensure_ascii=False), flush=True)
    print(json.dumps({"buffer_ids": ids}, ensure_ascii=False))
    return ids


def listar(status, redes=("instagram", "tiktok", "youtube")):
    q = """query($o:OrganizationId!,$c:[ChannelId!],$s:[PostStatus!]){ posts(input:{organizationId:$o,
      filter:{channelIds:$c,status:$s}}, first:100){ edges{ node{ id status dueAt sentAt text metrics{ name value } } } } }"""
    todos = []
    for rede in redes:
        for e in gql(q, {"o": ORG, "c": [CANAIS[rede]], "s": status})["posts"]["edges"]:
            n = e["node"]; n["rede"] = rede; todos.append(n)
    return todos


def apagar(ids):
    """Apaga posts agendados (para trocar um vídeo). Recebe os ids do Buffer."""
    q = """mutation($i:DeletePostInput!){ deletePost(input:$i){ __typename ... on VoidMutationError { message } } }"""
    for i in ids:
        res = gql(q, {"i": {"id": i}})["deletePost"]
        if res.get("message"):
            raise SystemExit(f"Buffer não apagou {i}: " + res["message"])
        print("apagado", i, flush=True)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("canais")
    p = sub.add_parser("postar")
    p.add_argument("video"); p.add_argument("legenda")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--quando"); g.add_argument("--agora", action="store_true"); g.add_argument("--fila", action="store_true")
    p.add_argument("--capa-ms", type=int, default=1400)
    p.add_argument("--redes", default="instagram,tiktok,youtube")
    p.add_argument("--capa", help="link público da capa (JPG 1080x1920), ex.: https://warley123.github.io/seuzecurio/capas/<nome>.jpg")
    sub.add_parser("agendados")  # lista os agendados das três redes (campo "rede")
    sub.add_parser("metricas")
    p = sub.add_parser("apagar")  # apaga posts agendados: apagar ID [ID ...]
    p.add_argument("ids", nargs="+")
    a = ap.parse_args()
    if a.cmd == "canais":
        canais()
    elif a.cmd == "postar":
        legenda = open(a.legenda, encoding="utf-8").read().strip()
        postar(a.video, legenda, a.quando, a.agora, a.capa_ms, [r.strip() for r in a.redes.split(",") if r.strip()], a.capa)
    elif a.cmd == "agendados":
        print(json.dumps(listar(["scheduled"]), indent=2, ensure_ascii=False))
    elif a.cmd == "apagar":
        apagar(a.ids)
    elif a.cmd == "metricas":
        print(json.dumps(listar(["sent"]), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
