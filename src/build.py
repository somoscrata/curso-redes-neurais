#!/usr/bin/env python3
"""Monta as aulas v2 a partir de src/: python3 build.py [3 4 6 7]

A aula 4 é a fusão das antigas aulas 4 e 5 (aula-04.html); as versões separadas
estão em ../arquivo/aulas-4-e-5-separadas/.

Cada aula N usa src/aulaN.html (slides; 1a linha: <!-- title: ... -->),
src/aulaN.css (estilos próprios) e src/aulaN.js (widgets; roda dentro do
mesmo escopo do engine, com $, fmt, rng e gauss disponíveis).
Saída: ../aula-0N.html
"""
import pathlib, re, sys
S = pathlib.Path(__file__).resolve().parent
R = lambda n: (S / n).read_text(encoding='utf-8') if (S / n).exists() else ''

def build(n):
    body = R(f'aula{n}.html')
    m = re.match(r'\s*<!--\s*title:\s*(.*?)\s*-->', body)
    title = m.group(1) if m else f'Aula {n:02d} · CRATA'
    head = R('_head.html').replace(re.search(r'<title>.*?</title>', R('_head.html')).group(0), f'<title>{title}</title>')
    engine = R('engine.js').rstrip()
    assert engine.startswith('(() => {')
    html = (head + '<style>\n' + R('base.css') + '\n/* ===== Aula %d ===== */\n' % n + R(f'aula{n}.css') + '\n</style>\n</head>\n<body>\n'
            '<div id="viewport"><div id="stage">\n' + body + '\n</div></div>\n\n'
            '<div id="bar"></div>\n<div id="hud"><span id="count"></span><button id="notesBtn" type="button">N · notas</button><button id="fsBtn" type="button">F · tela cheia</button></div>\n'
            '<div id="notes"><h4 id="notesTitle"></h4><div id="notesBody"></div></div>\n'
            '<script>\n' + engine + '\n\n  /* ===== Aula %d ===== */\n' % n + R(f'aula{n}.js') + '\n\n  initSteps();\n  go(fromHash());\n})();\n</script>\n</body>\n</html>\n')
    out = S.parent / f'aula-{n:02d}.html'
    out.write_text(html, encoding='utf-8')
    print(out, len(html), 'bytes,', body.count('<section'), 'slides')

for a in (sys.argv[1:] or ["3", "4", "6"]):
    build(int(a))
