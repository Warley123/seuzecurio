#!/usr/bin/env python3
"""Posta reels no Instagram @seuzecurio pelo Buffer e lê as métricas.

A chave do Buffer NÃO fica aqui: o proxy do ambiente coloca a chave nas chamadas para
api.buffer.com. No código vai só o texto "proxy-injected".

Uso:
  python3 publicar/buffer.py canais
  python3 publicar/buffer.py postar URL_DO_VIDEO legenda.txt [--quando 2026-12-04T21:30:00Z | --agora | --fila]
  python3 publicar/buffer.py agendados
  python3 publicar/buffer.py metricas
"""
import argparse
import json
import sys

import requests

API = "https://api.buffer.com"
ORG = "6b10de1055320b777b6b3680"        # "My organization" no Buffer
CANAL = "6b10e4dd8541f09ecb28f8a5"      # Instagram @seuzecurio (conta profissional)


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


def postar(video, legenda, quando=None, agora=False, capa_ms=1400):
    mode = "shareNow" if agora else ("customScheduled" if quando else "addToQueue")
    inp = {
        "text": legenda,
        "channelId": CANAL,
        "schedulingType": "automatic",
        "mode": mode,
        "assets": [{"video": {"url": video, "metadata": {"thumbnailOffset": capa_ms}}}],
        "metadata": {"instagram": {"type": "reel", "shouldShareToFeed": True, "isAiGenerated": True}},
    }
    if quando:
        inp["dueAt"] = quando
    q = """mutation($i:CreatePostInput!){ createPost(input:$i){
      ... on PostActionSuccess { post { id status dueAt } }
      ... on MutationError { message } } }"""
    res = gql(q, {"i": inp})["createPost"]
    if "message" in res:
        raise SystemExit("Buffer recusou o post: " + res["message"])
    print(json.dumps(res["post"], ensure_ascii=False))
    return res["post"]


def listar(status):
    q = """query($o:OrganizationId!,$c:[ChannelId!],$s:[PostStatus!]){ posts(input:{organizationId:$o,
      filter:{channelIds:$c,status:$s}}, first:50){ edges{ node{ id status dueAt sentAt text metrics{ name value } } } } }"""
    return [e["node"] for e in gql(q, {"o": ORG, "c": [CANAL], "s": status})["posts"]["edges"]]


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("canais")
    p = sub.add_parser("postar")
    p.add_argument("video"); p.add_argument("legenda")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--quando"); g.add_argument("--agora", action="store_true"); g.add_argument("--fila", action="store_true")
    p.add_argument("--capa-ms", type=int, default=1400)
    sub.add_parser("agendados")
    sub.add_parser("metricas")
    a = ap.parse_args()
    if a.cmd == "canais":
        canais()
    elif a.cmd == "postar":
        legenda = open(a.legenda, encoding="utf-8").read().strip()
        postar(a.video, legenda, a.quando, a.agora, a.capa_ms)
    elif a.cmd == "agendados":
        print(json.dumps(listar(["scheduled"]), indent=2, ensure_ascii=False))
    elif a.cmd == "metricas":
        print(json.dumps(listar(["sent"]), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
