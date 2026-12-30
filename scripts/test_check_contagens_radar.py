#!/usr/bin/env python3
"""Regressão 2026-12-30: total com vídeos somados (42) e alvos lidos dos
destaques da imagem (6) divergindo da nota (40 itens, 11 vermelhos)."""
import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from check_contagens_radar import divergencias


def pagina(total_front, vermelhos_front):
    itens = []
    for cor, n in (("vermelho", 11), ("amarelo", 14), ("verde", 15)):
        itens += [f'{{"titulo": "t", "url": null, "cor": "{cor}"}}'] * n
    videos = ['{"titulo": "v", "url": "https://youtu.be/x"}'] * 2
    return (
        "---\n"
        f'description: "Radar: {total_front} itens ({vermelhos_front} alvos prioritários · 14 em reconhecimento · 15 de terreno · sem cor 0) e 2 vídeos selecionados."\n'
        f"radar_vermelhos: {vermelhos_front}\nradar_amarelos: 14\n"
        "radar_verdes: 15\nradar_sem_cor: 0\nradar_videos: 2\n"
        f"radar_total: {total_front}\n---\n\n"
        f"<RadarDia itens={{[{','.join(itens)}]}} "
        f"videos={{[{','.join(videos)}]}} />\n"
    )


def indice(total, vermelhos):
    return ('<RadarIndice dias={[{"data": "2026-12-30", '
            f'"vermelhos": {vermelhos}, "amarelos": 14, "verdes": 15, '
            f'"semCor": 0, "videos": 2, "total": {total}}}]}} />\n')


class TestContagensRadar(unittest.TestCase):
    def montar(self, total_front, vermelhos_front):
        tmp = tempfile.TemporaryDirectory()
        raiz = pathlib.Path(tmp.name)
        (raiz / "radar").mkdir()
        (raiz / "radar/2026-12-30.mdx").write_text(
            pagina(total_front, vermelhos_front), encoding="utf-8")
        (raiz / "radar/index.mdx").write_text(
            indice(total_front, vermelhos_front), encoding="utf-8")
        self.addCleanup(tmp.cleanup)
        return raiz

    def test_erro_42_sinais_6_alvos_reprova(self):
        erros = divergencias(self.montar(42, 6))
        self.assertTrue(any("radar_total=42" in e for e in erros), erros)
        self.assertTrue(any("radar_vermelhos=6" in e for e in erros), erros)

    def test_contagem_certa_40_11_passa(self):
        self.assertEqual(divergencias(self.montar(40, 11)), [])


if __name__ == "__main__":
    unittest.main()
