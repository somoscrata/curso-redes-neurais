# Redes Neurais: Fundamentos e Aplicações Práticas · aulas da CRATA

Slides das aulas 1 a 6 (Unidade 1 · Resolver) do curso de extensão de Redes Neurais (LASI/UFAC, 2026–2027).
As aulas 7 a 32 são conduzidas pelo IEEE CIS UnB.

| Arquivo | Aula |
|---|---|
| `aula-01.html` | O que uma rede neural realmente aprende? |
| `aula-02.html` | De problema real a problema de ML |
| `aula-03.html` | Conhecendo os dados |
| `aula-04.html` | Aulas 4 e 5: treino, validação, teste, baseline e perceptron |
| `aula-06.html` | Álgebra para redes neurais |

## Como apresentar

Abra o `.html` no navegador (as imagens ficam em `img/`). Setas ou clique avançam; `N` mostra as notas do professor; `F` põe em tela cheia.

## Como editar

As aulas 3, 4 e 6 são geradas a partir de `src/` (`aulaN.html`, `aulaN.css`, `aulaN.js` + `base.css` e `engine.js` compartilhados):

```bash
python3 src/build.py 3 4 6   # gera aula-0N.html
./src/shot.sh 4              # captura cada slide em PNG para conferir o layout
```

As aulas 1 e 2 são arquivos únicos, editados diretamente. Os dados da prática estão em `dados/`.
