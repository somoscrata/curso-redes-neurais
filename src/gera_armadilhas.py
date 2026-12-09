#!/usr/bin/env python3
"""Gera o dataset ilustrativo da aula 3 (armadilhas fotográficas) e os números da EDA.

    python3 gera_armadilhas.py

Saídas:
  ../dados/armadilhas.csv     o "HD" que a turma recebe (sujo de propósito)
  aula3.js                    bloco entre /*DADOS*/ e /*FIM*/ com os resultados reais
                              das células mostradas nos slides

Problemas plantados (é o que a EDA tem de achar):
  · rótulos digitados de jeitos diferentes por três voluntários
  · rótulo faltando: fotos noturnas difíceis puladas + junho das C20–C24 ainda sem rótulo
  · temperatura vazia em toda câmera modelo B (não tem sensor)
  · relógio zerado (ano 2000) na C14 e na C21 depois da troca de pilhas
  · pasta de abril da C03 importada duas vezes (duplicatas exatas)
  · C05 com defeito: fotos pretas antes de parar
  · C09 num barreiro: concentra queixadas e antas (atalho de fundo)
"""
import json, pathlib, re
import numpy as np
import pandas as pd

S = pathlib.Path(__file__).resolve().parent
OUT = S.parent / 'dados'; OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(2026)

INI, DIAS = pd.Timestamp('2026-03-01'), 122            # março a junho
CAMS = [f'C{i:02d}' for i in range(1, 25)]
MOD_B = set(CAMS[16:])                                  # C17–C24: modelo B, sem termômetro
RES = {'A': (1920, 1080), 'B': (2560, 1440)}

# espécie: peso base, perfil de atividade (horas com pico), tamanho de grupo
ESP = {
    'cutia':         (26, 'dia'),   'paca':        (16, 'noite'),
    'queixada':      (7,  'dia'),   'cateto':      (8,  'dia'),
    'tatu':          (11, 'noite'), 'mutum':       (8,  'dia'),
    'veado-mateiro': (8,  'tudo'),  'anta':        (4,  'noite'),
    'jaguatirica':   (3,  'noite'), 'onça-pintada': (1.2, 'crep'),
    'humano':        (3,  'dia'),
}
PERF = {
    'dia':   lambda h: np.exp(-((h - 11) / 3.6) ** 2),
    'noite': lambda h: np.exp(-(((h - 0) + 12) % 24 - 12) ** 2 / (2 * 3.2 ** 2)) * 1.0 + .02,
    'tudo':  lambda h: .5 + .5 * np.exp(-((h - 18) / 3) ** 2) + .4 * np.exp(-((h - 6) / 2) ** 2),
    'crep':  lambda h: np.exp(-((h - 19) / 2.2) ** 2) + .8 * np.exp(-((h - 5) / 2) ** 2) + .15,
    'vazia': lambda h: np.exp(-((h - 13) / 3.0) ** 2) + .05,   # vento e sol mexem a vegetação
}
H = np.arange(24)
hora_de = lambda perfil: rng.choice(24, p=(lambda w: w / w.sum())(PERF[perfil](H)))

# três voluntários, três jeitos de escrever
def escreve(esp, vol):
    if esp is None: return None
    if vol == 0: return esp.capitalize()
    if vol == 1: return esp + (' ' if rng.random() < .3 else '')
    t = esp.replace('ç', 'c').replace('-', ' ')
    return {'vazia': 'vazio'}.get(t, t)
VOL = {c: (0 if i < 8 else 1 if i < 16 else 2) for i, c in enumerate(CAMS)}

linhas, seqn = [], {c: 0 for c in CAMS}
for c in CAMS:
    taxa = {'C09': 3.2, 'C02': 1.6, 'C11': 1.5, 'C18': .7, 'C23': .6}.get(c, 1.1)
    fim = 45 if c == 'C05' else DIAS                     # C05 para em meados de abril
    p_vazia = .62 if c in MOD_B else .52
    pesos = {e: w for e, (w, _) in ESP.items()}
    if c == 'C09': pesos.update(queixada=60, anta=22, cateto=14, paca=24)
    if c in ('C02', 'C11'): pesos['onça-pintada'] = 4
    esp_l, w = list(pesos), np.array(list(pesos.values()), float)
    for dia in range(fim):
        for _ in range(rng.poisson(taxa)):
            vazia = rng.random() < p_vazia
            esp = 'vazia' if vazia else esp_l[rng.choice(len(esp_l), p=w / w.sum())]
            h = hora_de('vazia' if vazia else ESP[esp][1])
            t = INI + pd.Timedelta(days=dia, hours=int(h), minutes=int(rng.integers(60)), seconds=int(rng.integers(60)))
            noite = h < 6 or h >= 18
            n = 0 if vazia else int(rng.integers(3, 16)) if esp == 'queixada' else 1 + int(rng.random() < .15)
            # rótulo some: noite difícil (voluntário pula) ou ainda não rotulado
            falta = rng.random() < (.09 if noite else .02) or (c in CAMS[19:] and t.month == 6)
            seqn[c] += 1
            nf = rng.choice([3, 2, 1], p=[.9, .07, .03])
            mod = 'B' if c in MOD_B else 'A'
            for k in range(nf):
                tk = t + pd.Timedelta(seconds=k)
                if c == 'C05' and dia >= fim - 6: br = rng.uniform(0, 4)        # defeito
                elif noite: br = rng.normal(68, 13)                              # infravermelho
                else: br = rng.normal(124, 24)
                temp = None if mod == 'B' else round(float(23 + 6 * np.sin((h - 9) / 24 * 2 * np.pi) + rng.normal(0, 1.2)))
                linhas.append(dict(t=tk, camera=c, sequencia=f'{c}-{seqn[c]:04d}', especie=None if falta else esp,
                                   n=None if falta else n, temperatura=temp, largura=RES[mod][0], altura=RES[mod][1],
                                   brilho=round(float(np.clip(br, 0, 255)), 1)))

df = pd.DataFrame(linhas).sort_values(['camera', 't']).reset_index(drop=True)
df['arquivo'] = df.groupby('camera').cumcount().add(1).map('{:05d}'.format)
df['arquivo'] = df.camera + '_' + df.arquivo + '.jpg'
# relógio zerado depois da troca de pilhas
reset = {'C14': pd.Timestamp('2026-05-12 09:40'), 'C21': pd.Timestamp('2026-04-03 15:10')}
def mostra(r):
    z = reset.get(r.camera)
    t = pd.Timestamp('2000-01-01') + (r.t - z) if z is not None and r.t >= z else r.t
    return t.strftime('%Y-%m-%d %H:%M:%S')
df['datahora'] = df.apply(mostra, axis=1)
# rótulo por sequência, no estilo do voluntário daquela câmera
lab = {s: escreve(e, VOL[s[:3]]) for s, e in df.groupby('sequencia').especie.first().items()}
df['especie'] = df.sequencia.map(lab)
df['n_animais'] = df.n.astype('Int64')
cols = ['arquivo', 'camera', 'sequencia', 'datahora', 'especie', 'n_animais', 'temperatura', 'largura', 'altura', 'brilho']
df = df[cols]
# a pasta de abril da C03 foi copiada duas vezes
dup = df[(df.camera == 'C03') & df.datahora.str.startswith('2026-04')]
df = pd.concat([df, dup], ignore_index=True)
df['temperatura'] = df.temperatura.astype('Int64')
df.to_csv(OUT / 'armadilhas.csv', index=False)
print(OUT / 'armadilhas.csv', df.shape)

# ---------- As células da aula, na ordem dos slides, rodadas de verdade ----------
R = {}
df = pd.read_csv(OUT / 'armadilhas.csv')
# 1-2 · carregar
R['shape'] = list(df.shape)
R['head'] = df.head().astype(str).replace({'nan': 'NaN'}).values.tolist()
R['cols'] = list(df.columns)
# 3-4 · info e nunique
R['dtypes'] = [str(t) for t in df.dtypes]
R['nonnull'] = df.notna().sum().tolist()
R['nunique'] = df.nunique().tolist()
# 5-6 · faltantes e matriz (linhas agrupadas em faixas, na ordem do arquivo)
R['na'] = df.isna().sum().tolist()
nb = 170; faixa = np.arange(len(df)) * nb // len(df)
R['na_mat'] = [df[c].isna().groupby(faixa).mean().round(2).tolist() for c in df.columns]
R['na_mat_cam'] = df.camera.groupby(faixa).first().tolist()
# 7-8 · datas
df['datahora'] = pd.to_datetime(df.datahora)
R['ano'] = {str(k): int(v) for k, v in df.datahora.dt.year.value_counts().items()}
R['ano_cam'] = df[df.datahora.dt.year == 2000].camera.value_counts().to_dict()
R['sem'] = df.datahora[df.datahora.dt.year == 2026].dt.to_period('W').value_counts().sort_index().tolist()
# 9-10 · por que falta
R['na_cam'] = df.temperatura.isna().groupby(df.camera).mean().round(2).to_dict()
noite = ~df.datahora.dt.hour.between(6, 17)
R['na_noite'] = df.especie.isna().groupby(noite).mean().round(3).tolist()
# 11-12 · rótulos
R['nunique_raw'] = int(df.especie.nunique())
R['vc_raw'] = [[repr(k)[1:-1], int(v)] for k, v in df.especie.value_counts().items()]
mapa = {'vazio': 'vazia', 'onca pintada': 'onça-pintada', 'veado mateiro': 'veado-mateiro'}
R['grupos'] = {}
for k, v in df.especie.dropna().value_counts().items():
    g = mapa.get(k.strip().lower(), k.strip().lower())
    R['grupos'].setdefault(g, []).append([repr(k)[1:-1], int(v)])
df['especie'] = df.especie.str.strip().str.lower().replace(mapa)
R['nunique_limpo'] = int(df.especie.nunique())
# 13-14 · duplicatas e relógio
R['n0'] = len(df)
R['dup'] = int(df.duplicated().sum())
R['dup_cam'] = df[df.duplicated()].camera.value_counts().to_dict()
df = df.drop_duplicates()
R['shape_dup'] = list(df.shape)
df.loc[df.datahora.dt.year == 2000, 'datahora'] = pd.NaT
R['nat'] = int(df.datahora.isna().sum())
# 15-16 · brilho
R['brilho_hist'] = np.histogram(df.brilho, bins=51, range=(0, 255))[0].tolist()
h = df.datahora.dt.hour
R['brilho_dia'] = round(float(df.brilho[h.between(6, 17)].mean()), 1)
R['brilho_noite'] = round(float(df.brilho[(h < 6) | (h > 17)].mean()), 1)
R['pretas'] = int((df.brilho < 5).sum())
R['pretas_cam'] = df[df.brilho < 5].camera.value_counts().to_dict()
df = df[df.brilho >= 5]
R['shape_br'] = list(df.shape)
# 17-18 · classes: foto e visita
R['vc'] = df.especie.value_counts().to_dict()
vis = df.groupby('sequencia').first()
R['vc_seq'] = vis.especie.value_counts().to_dict()
R['n_vis'] = len(vis)
# 19-20 · hora
hv = vis.datahora.dt.hour
R['hora'] = {e: np.bincount(hv[(vis.especie == e) & hv.notna()].astype(int), minlength=24).tolist() for e in ['cutia', 'paca']}
R['hora']['animais'] = np.bincount(hv[(vis.especie.notna()) & (vis.especie != 'vazia') & hv.notna()].astype(int), minlength=24).tolist()
# 21 · câmera × espécie
ct = pd.crosstab(vis.camera, vis.especie, normalize='columns')
R['ct_cols'] = list(ct.columns); R['ct_rows'] = list(ct.index); R['ct'] = ct.round(3).values.tolist()
# 22 · função de limpeza
treino = df.dropna(subset=['especie'])
R['funil'] = [R['n0'], R['dup'], R['pretas'], int(df.especie.isna().sum()), len(treino)]
R['res'] = df.groupby(['largura', 'altura']).size().reset_index().values.tolist()

# ---------- Células: saída real de cada uma, e o notebook da prática ----------
import ast, contextlib, io, os, warnings
from cells_aula3 import CELLS, SECOES
import matplotlib; matplotlib.use('Agg')
outs, env, cwd = [], {}, os.getcwd()
os.chdir(OUT)
warnings.simplefilter('error', pd.errors.SettingWithCopyWarning)
for c in CELLS:
    t = ast.parse(c); last = None
    if isinstance(t.body[-1], ast.Expr) and not c.rstrip().endswith(';'):
        last = ast.Expression(t.body.pop().value)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(compile(t, 'c', 'exec'), env)
        r = eval(compile(last, 'c', 'eval'), env) if last else None
    o = buf.getvalue() + ('' if r is None or 'matplotlib' in type(r).__module__ else repr(r))
    outs.append(o.rstrip('\n'))
os.chdir(cwd)
import matplotlib.pyplot as plt; plt.close('all')
R['cells'], R['outs'] = CELLS, outs
nb = {'nbformat': 4, 'nbformat_minor': 5, 'metadata': {'language_info': {'name': 'python'}}, 'cells': [
    {'cell_type': 'markdown', 'metadata': {}, 'source': '# Aula 03 · Análise exploratória: armadilhas fotográficas\n\n'
     'Dataset ilustrativo gerado para a aula: 24 câmeras, março a junho de 2026. Suba o `armadilhas.csv` para o Colab antes de rodar.'}]}
for i, c in enumerate(CELLS):
    if i in SECOES: nb['cells'].append({'cell_type': 'markdown', 'metadata': {}, 'source': SECOES[i]})
    nb['cells'].append({'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [], 'source': c})
(OUT / 'aula03_eda.ipynb').write_text(json.dumps(nb, ensure_ascii=False, indent=1), encoding='utf-8')

js = S / 'aula3.js'
src = js.read_text(encoding='utf-8') if js.exists() else '/*DADOS*/\n/*FIM*/\n'
blk = '/*DADOS*/\n  const A3 = ' + json.dumps(R, ensure_ascii=False, separators=(',', ':'), default=int) + ';\n  /*FIM*/'
src = re.sub(r'/\*DADOS\*/.*?/\*FIM\*/', lambda m: blk, src, flags=re.S)
js.write_text(src, encoding='utf-8')
print(json.dumps({k: v for k, v in R.items() if k not in ('head', 'na_mat', 'na_mat_cam', 'ct', 'grupos', 'vc_raw', 'sem', 'brilho_hist', 'hora')}, ensure_ascii=False, default=int))
