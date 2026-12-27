#!/usr/bin/env python3
"""Gera labs/<slug>.md a partir de src/data/trails.ts.

Os labs sao HTML estatico em static/trilhas/<slug>/ e a busca local nao
indexa static/. Cada pagina gerada e indexavel (titulo, resumo, tema) e
linka para o lab. Rode apos adicionar trilha em trails.ts:
    python3 scripts/gerar_indice_labs.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'src/data/trails.ts').read_text(encoding='utf-8')

# Temas e trilhas na ordem do arquivo.
token = re.compile(
    r"id: '(?P<theme>[a-z-]+)',\s*\n\s*title: \{'pt-BR': '(?P<theme_pt>[^']+)', en: '(?P<theme_en>[^']+)'\}"
    r"|slug: '(?P<slug>[a-z0-9-]+)',\s*\n\s*href: '(?P<href>[^']+)',"
    r"(?:.|\n)*?title: \{'pt-BR': '(?P<title_pt>[^']+)', en: '(?P<title_en>[^']+)'\},"
    r"\s*\n\s*summary: \{'pt-BR': '(?P<sum_pt>[^']+)', en: '(?P<sum_en>[^']+)'\},"
)

labs_dir = ROOT / 'labs'
labs_dir.mkdir(exist_ok=True)
theme_pt = theme_en = ''
entries = []
for m in token.finditer(src):
    if m.group('theme'):
        theme_pt, theme_en = m.group('theme_pt'), m.group('theme_en')
        continue
    e = m.groupdict()
    e['theme_pt'], e['theme_en'] = theme_pt, theme_en
    entries.append(e)

assert entries, 'nenhuma trilha encontrada em trails.ts'

index = [
    '---',
    'title: "Labs das trilhas"',
    'sidebar_label: "Índice"',
    'description: "Índice pesquisável dos labs autocontidos das trilhas de estudo."',
    'slug: /',
    '---',
    '',
    '# Labs das trilhas',
    '',
    'Índice pesquisável dos labs autocontidos. Cada lab abre na página',
    'própria, em português. / Searchable index of the self-contained labs;',
    'each lab itself is in Portuguese.',
    '',
]
for e in entries:
    index.append(f"- [{e['title_pt']}](/labs/{e['slug']}/) — {e['sum_pt']}")
    page = f"""---
title: "{e['title_pt']}"
sidebar_label: "{e['title_pt']}"
description: "{e['sum_pt']}"
---

# {e['title_pt']}

{e['sum_pt']}

- Tema: {e['theme_pt']}
- Lab (HTML autocontido, em português): [abrir o lab](https://josemalyson.github.io{e['href']})
- Todas as trilhas: [índice de trilhas](/trilhas/)

---

*English: {e['title_en']} — {e['sum_en']} Theme: {e['theme_en']}.
The lab itself is in Portuguese: [open the lab](https://josemalyson.github.io{e['href']}).*
"""
    (labs_dir / f"{e['slug']}.md").write_text(page, encoding='utf-8')

(labs_dir / 'index.md').write_text('\n'.join(index) + '\n', encoding='utf-8')
print(f'{len(entries)} labs indexados em labs/')
