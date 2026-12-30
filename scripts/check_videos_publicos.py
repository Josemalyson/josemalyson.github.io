#!/usr/bin/env python3
"""Gate público: marcador interno não entra no build do site.

Regressão 2026-12-30: a camada interna "Serve à missão [AI] [PRJ]: ..."
das notas de vídeos vazou para a seção Selecionados de /videos/ e para o
JSON inline das páginas do dia. O sanitizador do gerador (vault) corta na
origem; este gate é a segunda trava, no repo do site: se o marcador
voltar em qualquer fonte pública gerada, o build reprova antes do deploy
em vez de publicar.

Uso: python3 scripts/check_videos_publicos.py [raiz-do-repo]
"""
import pathlib
import sys
import unicodedata

MARCADOR = "serve a missao"
FONTES = ("src/data/videos-selecionados.json", "src/data/videos.json")
GLOBS = ("radar/*.mdx",)


def normalizar(texto: str) -> str:
    sem_acento = "".join(
        c for c in unicodedata.normalize("NFD", texto.lower())
        if unicodedata.category(c) != "Mn"
    )
    return sem_acento


def ocorrencias(raiz: pathlib.Path) -> dict[str, int]:
    achados: dict[str, int] = {}
    alvos = [raiz / fonte for fonte in FONTES]
    for padrao in GLOBS:
        alvos.extend(sorted(raiz.glob(padrao)))
    for alvo in alvos:
        if not alvo.is_file():
            continue
        contagem = normalizar(alvo.read_text(encoding="utf-8", errors="replace")).count(MARCADOR)
        if contagem:
            achados[str(alvo.relative_to(raiz))] = contagem
    return achados


def main(argv: list[str]) -> int:
    raiz = pathlib.Path(argv[1]) if len(argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
    achados = ocorrencias(raiz)
    if achados:
        total = sum(achados.values())
        print(f"REPROVOU: marcador interno 'Serve à missão' em {total} ocorrência(s):")
        for caminho, contagem in achados.items():
            print(f"  {caminho}: {contagem}")
        return 1
    print("OK: nenhum marcador interno 'Serve à missão' nas fontes públicas de vídeos/Radar.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
