# Células do notebook da aula 3, na ordem dos slides (fonte única: slides e .ipynb)
CELLS = [
'''# Carrega a planilha e mostra (linhas, colunas)
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("armadilhas.csv")
df.shape''',
'''# As 5 primeiras linhas do arquivo
df.head()''',
'''# 5 linhas sorteadas (12 fixa o sorteio)
df.sample(5, random_state=12)''',
'''# Tipo de cada coluna e quantos valores preenchidos
df.info()''',
'''# Quantos valores diferentes cada coluna tem
df.nunique()''',
'''# Quantos vazios (NaN) há em cada coluna
df.isna().sum()''',
'''# Desenha os vazios: cada linha da tabela, uma faixa
plt.imshow(df.isna(), aspect="auto",
           interpolation="nearest")
plt.xticks(range(10), df.columns, rotation=90);''',
'''# Converte texto em data e conta fotos por ano
df["datahora"] = pd.to_datetime(df.datahora)
df.datahora.dt.year.value_counts()''',
'''# Quais câmeras gravaram o ano 2000?
ano2000 = df.datahora.dt.year == 2000
df[ano2000].camera.value_counts()''',
'''# Fração de temperatura vazia em cada câmera
(df.temperatura.isna()
   .groupby(df.camera).mean())''',
'''# Fração de rótulo vazio de dia (False) e à noite (True)
noite = ~df.datahora.dt.hour.between(6, 17)
df.especie.isna().groupby(noite).mean().round(3)''',
'''# Cada grafia do rótulo e quantas vezes aparece
df.especie.value_counts()''',
'''# Padroniza: tira espaços, minúsculas, corrige grafias
mapa = {"vazio": "vazia",
        "onca pintada": "onça-pintada",
        "veado mateiro": "veado-mateiro"}
df["especie"] = (df.especie.str.strip()
                   .str.lower().replace(mapa))
df.especie.nunique()''',
'''# Linhas idênticas a uma anterior, por câmera
dup = df.duplicated()
df[dup].camera.value_counts()''',
'''# Remove as cópias e marca as datas de 2000 como NaT
df = df.drop_duplicates()
df.loc[df.datahora.dt.year == 2000, "datahora"] = pd.NaT
df.shape''',
'''# Histograma do brilho médio das fotos
df.brilho.hist(bins=51);''',
'''# Fotos quase pretas: de que câmera? Depois, remove
pretas = df.brilho < 5
print(df[pretas].camera.value_counts())
df = df[~pretas]''',
'''# Quantas fotos de cada espécie
df.especie.value_counts()''',
'''# Uma linha por visita (sequência), e conta de novo
vis = df.groupby("sequencia").first()
vis.especie.value_counts()''',
'''# Hora das visitas com animal
h = vis.datahora.dt.hour
animal = vis.especie.notna() & (vis.especie != "vazia")
h[animal].hist(bins=24);''',
'''# Hora das visitas de cutia e de paca, sobrepostas
for e in ["cutia", "paca"]:
    h[vis.especie == e].hist(bins=24, alpha=.6)''',
'''# Fração de cada espécie que veio de cada câmera
ct = pd.crosstab(vis.camera, vis.especie,
                 normalize="columns")
ct.loc["C09"].round(2).nlargest(3)''',
'''# Todas as decisões de limpeza numa função
def limpa(df):
    df = df.drop_duplicates().copy()
    df["especie"] = (df.especie.str.strip()
                       .str.lower().replace(mapa))
    df["datahora"] = pd.to_datetime(df.datahora)
    ano2000 = df.datahora.dt.year == 2000
    df.loc[ano2000, "datahora"] = pd.NaT
    return df[df.brilho >= 5]          # sem as pretas

limpo = limpa(pd.read_csv("armadilhas.csv"))
treino = limpo.dropna(subset=["especie"])  # só rotuladas
len(treino)''',
]

# Títulos das seções do notebook (antes da célula de índice i)
SECOES = {0: '## 1 · Abrir e olhar', 5: '## 2 · O que falta', 11: '## 3 · Limpar', 17: '## 4 · Distribuições', 22: '## 5 · A limpeza vira função'}
