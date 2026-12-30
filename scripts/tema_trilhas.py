#!/usr/bin/env python3
"""Aplica o tema Radar aos labs em static/trilhas/. Idempotente.
Troca o matiz de neutros e acentos preservando a luminância (contraste).
Uso: python3 scripts/tema_trilhas.py [--check]  (--check = dry-run, não escreve)"""
import colorsys, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TRILHAS = ROOT / 'static/trilhas'
FONTES = {'chakra-petch': [700], 'ibm-plex-sans': [400, 600]}
SUBSETS = ['latin', 'latin-ext']

def lum(rgb):
    c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in rgb]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]

def tingir(m):
    nome, h = m['nome'], m['hex']
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    _, _, s = colorsys.rgb_to_hls(*rgb)
    if re.match(r'--(accent|primary|focus)', nome):
        s = min(s, .7)
    elif re.match(r'--(bg|surface|border|text|ink)', nome):
        s = min(s, .18)
    else:
        return m[0]
    alvo, a, b = lum(rgb), 0.0, 1.0
    for _ in range(24):
        meio = (a + b) / 2
        a, b = (meio, b) if lum(colorsys.hls_to_rgb(145 / 360, meio, s)) < alvo else (a, meio)
    novo = colorsys.hls_to_rgb(145 / 360, a, s)
    return m['ini'] + '#' + ''.join(f'{round(x * 255):02x}' for x in novo)

def montar_estilo(check):
    faces = []
    for familia, pesos in FONTES.items():
        for peso in pesos:
            for subset in SUBSETS:
                arq = f'{familia}-{subset}-{peso}-normal.woff2'
                origem = ROOT / f'node_modules/@fontsource/{familia}/files/{arq}'
                if not origem.exists():
                    sys.exit(f'fonte ausente: {origem} — rode npm ci antes')
                if not check:
                    (TRILHAS / '_fontes').mkdir(exist_ok=True)
                    shutil.copy(origem, TRILHAS / '_fontes' / arq)
                nome = 'Chakra Petch' if familia == 'chakra-petch' else 'IBM Plex Sans'
                faces.append(f"@font-face{{font-family:'{nome}';font-weight:{peso};font-display:swap;src:url(../_fontes/{arq}) format('woff2')}}")
    return ('<style id="radar-tema">' + ''.join(faces)
            + "body{font-family:'IBM Plex Sans',system-ui,sans-serif!important}"
            + "h1,h2,h3{font-family:'Chakra Petch',sans-serif!important}</style>")

def main(argv):
    check = '--check' in argv
    estilo = montar_estilo(check)
    n = 0
    for f in sorted(TRILHAS.glob('*/index.html')):
        t = f.read_text(encoding='utf-8')
        if '</head>' not in t:
            continue
        novo = re.sub(r'<style id="radar-tema">.*?</style>', estilo, t, count=1, flags=re.S)
        if novo == t and 'id="radar-tema"' not in t:
            novo = re.sub(r'(?P<ini>(?P<nome>--[a-z0-9-]+)\s*:\s*)#(?P<hex>[0-9a-fA-F]{6})\b', tingir, t)
            novo = novo.replace('</head>', estilo + '</head>', 1)
        if novo != t:
            n += 1
            if not check:
                f.write_text(novo, encoding='utf-8')
    print(n, 'labs', 'a atualizar (dry-run)' if check else 'atualizados')
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
