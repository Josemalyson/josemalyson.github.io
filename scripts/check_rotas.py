#!/usr/bin/env python3
"""Checagem pós-deploy das rotas principais do site.

Uso: python3 scripts/check_rotas.py [base_url]
Sem base, usa https://josemalyson.github.io. Exit 0 = tudo 200 com
marcador esperado; 1 = alguma rota falhou (lista o quê). Só stdlib.
Rodar depois de cada deploy, antes de declarar publicado.
"""
import re
import sys
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://josemalyson.github.io").rstrip("/")

ROTAS = [
    ("/", "Josemalyson Oliveira"),
    ("/radar/", "Radar"),
    ("/videos/", "deo"),  # Vídeos/Video sem depender de acento
    ("/newsletter/", "Newsletter"),
    ("/apoiar/", "caf"),  # café/coffee
    ("/nascer-por-do-sol/", "Nascer e pôr do sol"),
    ("/search/", "usca"),  # Busca/Search
    ("/blog/", "Radar"),
    ("/sitemap.xml", "<loc>"),
    ("/radar/rss.xml", "<rss"),
    ("/robots.txt", "Sitemap:"),
    ("/img/og.png", None),
]


def main() -> int:
    falhas = []
    # edição mais recente a partir do sitemap, sem data fixa no script
    try:
        sm = urllib.request.urlopen(f"{BASE}/sitemap.xml", timeout=20).read().decode()
        dias = sorted(re.findall(r"/radar/(\d{4}-\d{2}-\d{2})/", sm))
        if dias:
            ROTAS.insert(2, (f"/radar/{dias[-1]}/", "Radar"))
    except Exception as e:  # sitemap fora do ar já é falha registrada abaixo
        falhas.append(f"/sitemap.xml (descobrir edição): {e}")
    for rota, marcador in ROTAS:
        try:
            with urllib.request.urlopen(BASE + rota, timeout=20) as r:
                corpo = r.read().decode("utf-8", "ignore")
                ok = r.status == 200 and (marcador is None or marcador in corpo)
                print(f"{'ok  ' if ok else 'FALHA'} {r.status} {rota}")
                if not ok:
                    falhas.append(f"{rota}: marcador {marcador!r} ausente")
        except Exception as e:
            print(f"FALHA --- {rota}: {e}")
            falhas.append(f"{rota}: {e}")
    if falhas:
        print("\nRotas com problema:")
        for f in falhas:
            print(f"- {f}")
        return 1
    print("\nTodas as rotas principais respondendo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
