#!/usr/bin/env python3
"""Regressão 2026-12-30: gate reprova o vazamento e passa o limpo.

Replica o erro exato: resumo de vídeo selecionado e JSON inline da
página do dia com a cauda interna "Serve à missão [AI] [PRJ]: ...".
"""
import importlib.util
import pathlib
import tempfile
import unittest

_spec = importlib.util.spec_from_file_location(
    "check_videos_publicos",
    pathlib.Path(__file__).with_name("check_videos_publicos.py"),
)
gate = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gate)


class TestGateVideosPublicos(unittest.TestCase):
    def _raiz(self, arquivos: dict[str, str]) -> pathlib.Path:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        raiz = pathlib.Path(tmp.name)
        for caminho, conteudo in arquivos.items():
            alvo = raiz / caminho
            alvo.parent.mkdir(parents=True, exist_ok=True)
            alvo.write_text(conteudo, encoding="utf-8")
        return raiz

    def test_reprova_selecionados_com_marcador(self):
        raiz = self._raiz({
            "src/data/videos-selecionados.json":
                '[{"resumo": "Governança de agentes. Serve à missão [AI] [PRJ]: desenho do time híbrido."}]',
            "src/data/videos.json": "[]",
        })
        self.assertEqual(gate.ocorrencias(raiz),
                         {"src/data/videos-selecionados.json": 1})
        self.assertEqual(gate.main(["check", str(raiz)]), 1)

    def test_reprova_mdx_do_dia_com_marcador_sem_acento(self):
        raiz = self._raiz({
            "src/data/videos-selecionados.json": "[]",
            "src/data/videos.json": "[]",
            "radar/2026-12-27.mdx":
                'videos={[{"resumo": "Evals de agente. Serve a missao [AI]: criterio."}]}',
        })
        self.assertEqual(gate.ocorrencias(raiz), {"radar/2026-12-27.mdx": 1})

    def test_passa_fontes_limpas(self):
        raiz = self._raiz({
            "src/data/videos-selecionados.json":
                '[{"resumo": "Governança de agentes em produção."}]',
            "src/data/videos.json":
                '[{"summary_pt": "Talk sobre evals de agente."}]',
            "radar/2026-12-27.mdx":
                'videos={[{"resumo": "Governança de agentes em produção."}]}',
        })
        self.assertEqual(gate.ocorrencias(raiz), {})
        self.assertEqual(gate.main(["check", str(raiz)]), 0)


if __name__ == "__main__":
    unittest.main()
