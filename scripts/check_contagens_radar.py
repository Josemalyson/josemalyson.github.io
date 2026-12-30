#!/usr/bin/env python3
"""Gate de consistência das contagens do Radar.

Regressão 2026-12-30: a checagem noturna registrou a página do dia como
"42 sinais · 6 alvos prioritários", divergindo da nota (40 relevantes,
11 vermelhos/14 amarelos/15 verdes, 2 vídeos) e do assunto da newsletter
(11 alvos). A página, o front matter, o índice e a descrição estavam
certos; 42 era itens+vídeos somados e 6 era o nº de destaques da imagem
do dia — duas contagens de outra natureza lidas como total/alvos. Este
gate trava a classe do erro na fonte pública: para cada edição, front
matter, array de itens, descrição e índice (PT e EN) têm de contar a
mesma história, com vídeos fora do total e alvos = vermelhos.

Uso: python3 scripts/check_contagens_radar.py [raiz-do-repo]
"""
import json
import pathlib
import re
import sys

CORES = {"vermelho": "vermelhos", "amarelo": "amarelos", "verde": "verdes",
         "sem-cor": "semCor"}


def _array(texto: str, nome: str):
    m = re.search(rf"{nome}=\{{\s*(\[[\s\S]*?\])\s*\}}", texto)
    if not m:
        return None
    try:
        dados = json.loads(re.sub(r",(\s*[}\]])", r"\1", m.group(1)))
    except json.JSONDecodeError:
        return None
    return dados if isinstance(dados, list) else None


def _front(texto: str) -> dict:
    m = re.match(r"---\n([\s\S]*?)\n---", texto)
    campos = {}
    if m:
        for linha in m.group(1).splitlines():
            if ":" in linha:
                chave, valor = linha.split(":", 1)
                campos[chave.strip()] = valor.strip().strip('"')
    return campos


def contagens_da_pagina(texto: str):
    """(contagens reais do array, front matter) ou None se não parseia."""
    itens = _array(texto, "itens")
    if itens is None:
        return None
    videos = _array(texto, "videos") or []
    reais = {"vermelhos": 0, "amarelos": 0, "verdes": 0, "semCor": 0,
             "videos": len(videos), "total": len(itens)}
    for item in itens:
        chave = CORES.get(item.get("cor"))
        if chave:
            reais[chave] += 1
    return reais, _front(texto)


def dias_do_indice(texto: str):
    dias = _array(texto, "dias")
    if dias is None:
        return None
    return {d["data"]: d for d in dias if isinstance(d, dict) and "data" in d}


def divergencias(raiz: pathlib.Path) -> list[str]:
    erros: list[str] = []
    paginas = {}
    for pagina in sorted((raiz / "radar").glob("????-??-??.mdx")):
        resultado = contagens_da_pagina(pagina.read_text(encoding="utf-8"))
        if resultado is None:
            erros.append(f"{pagina.name}: array de itens não parseia")
            continue
        reais, front = resultado
        paginas[pagina.stem] = reais
        esperado_front = {
            "radar_vermelhos": reais["vermelhos"],
            "radar_amarelos": reais["amarelos"],
            "radar_verdes": reais["verdes"],
            "radar_sem_cor": reais["semCor"],
            "radar_videos": reais["videos"],
            "radar_total": reais["total"],
        }
        for campo, valor in esperado_front.items():
            if front.get(campo) != str(valor):
                erros.append(
                    f"{pagina.name}: {campo}={front.get(campo)} != {valor} "
                    f"do array (total é só itens; vídeos fora do total)")
        descricao = front.get("description", "")
        if f"{reais['total']} itens" not in descricao:
            erros.append(
                f"{pagina.name}: descrição sem '{reais['total']} itens': "
                f"{descricao!r}")
        # Formato atual em texto; edições antigas ainda trazem o emoji.
        alvos_ok = (f"{reais['vermelhos']} alvos prioritários" in descricao
                    or f"🔴 {reais['vermelhos']}" in descricao)
        if not alvos_ok:
            erros.append(
                f"{pagina.name}: descrição sem {reais['vermelhos']} alvos "
                f"prioritários: {descricao!r}")
    indices = {
        "radar/index.mdx": raiz / "radar" / "index.mdx",
        "i18n/en/.../index.mdx": raiz / "i18n/en/docusaurus-plugin-content-docs-radar/current/index.mdx",
    }
    for rotulo, caminho in indices.items():
        if not caminho.is_file():
            continue
        dias = dias_do_indice(caminho.read_text(encoding="utf-8"))
        if dias is None:
            erros.append(f"{rotulo}: array de dias não parseia")
            continue
        for data, reais in paginas.items():
            dia = dias.get(data)
            if dia is None:
                erros.append(f"{rotulo}: edição {data} fora do índice")
                continue
            for campo in ("vermelhos", "amarelos", "verdes", "semCor",
                          "videos", "total"):
                if dia.get(campo) != reais[campo]:
                    erros.append(
                        f"{rotulo}: {data} {campo}={dia.get(campo)} "
                        f"!= {reais[campo]} da página do dia")
    return erros


def main(argv: list[str]) -> int:
    raiz = pathlib.Path(argv[1]) if len(argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
    erros = divergencias(raiz)
    if erros:
        print(f"REPROVOU: {len(erros)} divergência(s) de contagem do Radar:")
        for erro in erros:
            print(f"  {erro}")
        return 1
    print("OK: contagens do Radar consistentes (página, descrição e índice PT/EN).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
