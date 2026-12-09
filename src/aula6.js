  const NS6 = 'http://www.w3.org/2000/svg';
  const sv = (p, t, a, txt) => { const e = document.createElementNS(NS6, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const f6 = (v, d = 2) => { const s = (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ','); return s.replace(/^-/, '−'); };
  const arrowDefs = (svg, id, color) => { const d = sv(svg, 'defs', {}); const m = sv(d, 'marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }); sv(m, 'path', { d: 'M0,0 L10,5 L0,10 z', fill: color }); };

  /* Vetor como seta (estático) */
  (() => {
    const svg = $('a6-vsvg'); if (!svg) return;
    const O = [90, 450], S = 95, P = (x, y) => [O[0] + x * S, O[1] - y * S];
    arrowDefs(svg, 'a6-ar1', '#C4622D');
    for (let i = 0; i <= 7; i++) { const [x] = P(i, 0); sv(svg, 'line', { x1: x, y1: 40, x2: x, y2: 450, stroke: '#33302C' }); if (i) sv(svg, 'text', { x, y: 478, 'text-anchor': 'middle', fill: '#8C857B', 'font-size': 18, 'font-family': 'DM Mono' }, i); }
    for (let j = 0; j <= 4; j++) { const [, y] = P(0, j); sv(svg, 'line', { x1: 90, y1: y, x2: 800, y2: y, stroke: '#33302C' }); if (j) sv(svg, 'text', { x: 74, y: y + 6, 'text-anchor': 'end', fill: '#8C857B', 'font-size': 18, 'font-family': 'DM Mono' }, j); }
    sv(svg, 'text', { x: 800, y: 508, 'text-anchor': 'end', fill: '#8C857B', 'font-size': 19, 'font-family': 'DM Sans' }, 'x₁ · área de exsudatos →');
    sv(svg, 'text', { x: 100, y: 30, fill: '#8C857B', 'font-size': 19, 'font-family': 'DM Sans' }, '↑ x₂ · hemorragias');
    [[0.4, 0.3], [0.8, 0.5], [0.3, 1], [5.2, 3.4], [6.1, 2.8], [4.4, 3.8], [1.2, 0.2], [0.6, 0.8]].forEach(([a, b]) => { const [x, y] = P(a, b); sv(svg, 'circle', { cx: x, cy: y, r: 9, fill: '#4A4540' }); });
    const [x, y] = P(1.5, 2);
    sv(svg, 'line', { x1: O[0], y1: O[1], x2: x, y2: y, stroke: '#C4622D', 'stroke-width': 6, 'marker-end': 'url(#a6-ar1)' });
    sv(svg, 'line', { x1: x, y1: y, x2: x, y2: O[1], stroke: '#C4622D', 'stroke-dasharray': '6 6', 'stroke-opacity': .5 });
    sv(svg, 'line', { x1: x, y1: y, x2: O[0], y2: y, stroke: '#C4622D', 'stroke-dasharray': '6 6', 'stroke-opacity': .5 });
    sv(svg, 'text', { x: x + 18, y: y - 10, fill: '#F7F5F1', 'font-size': 28, 'font-family': 'DM Mono' }, 'x = (1,5, 2)');
    sv(svg, 'text', { x: 790, y: 30, 'text-anchor': 'end', fill: '#8C857B', 'font-size': 19, 'font-family': 'DM Sans' }, 'outros pacientes (cinza)');
  })();

  /* Produto escalar com setas arrastáveis */
  (() => {
    const svg = $('a6-dsvg'); if (!svg) return;
    const W = 900, H = 620, S = 62, O = [W / 2, H / 2];
    const toP = (a, b) => [O[0] + a * S, O[1] - b * S], toV = (x, y) => [(x - O[0]) / S, (O[1] - y) / S];
    const d = sv(svg, 'defs', {});
    const cp = sv(d, 'clipPath', { id: 'a6-clip' }); sv(cp, 'rect', { x: 0, y: 0, width: W, height: H, rx: 20 });
    [['a6-aw', '#C4622D'], ['a6-ax', '#F7F5F1']].forEach(([id, c]) => { const m = sv(d, 'marker', { id, viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' }); sv(m, 'path', { d: 'M0,0 L10,5 L0,10 z', fill: c }); });
    const g = sv(svg, 'g', { 'clip-path': 'url(#a6-clip)' });
    const half = sv(g, 'polygon', { fill: 'rgba(196,98,45,.13)' });
    for (let i = -7; i <= 7; i++) sv(g, 'line', { x1: O[0] + i * S, y1: 0, x2: O[0] + i * S, y2: H, stroke: i ? '#2A2724' : '#4A4540' });
    for (let j = -5; j <= 5; j++) sv(g, 'line', { x1: 0, y1: O[1] - j * S, x2: W, y2: O[1] - j * S, stroke: j ? '#2A2724' : '#4A4540' });
    const dline = sv(g, 'line', { stroke: '#C4622D', 'stroke-width': 3, 'stroke-dasharray': '12 8' });
    const proj = sv(g, 'line', { stroke: '#F7F5F1', 'stroke-width': 2, 'stroke-dasharray': '4 6', 'stroke-opacity': .6 });
    const arc = sv(g, 'path', { fill: 'none', stroke: '#8C857B', 'stroke-width': 2 });
    const lw = sv(g, 'line', { stroke: '#C4622D', 'stroke-width': 7, 'marker-end': 'url(#a6-aw)' });
    const lx = sv(g, 'line', { stroke: '#F7F5F1', 'stroke-width': 7, 'marker-end': 'url(#a6-ax)' });
    const tw = sv(g, 'text', { fill: '#C4622D', 'font-size': 30, 'font-family': 'DM Mono', 'font-weight': 500 }, 'w');
    const tx = sv(g, 'text', { fill: '#F7F5F1', 'font-size': 30, 'font-family': 'DM Mono', 'font-weight': 500 }, 'x');
    const hw = sv(g, 'circle', { r: 20, fill: 'rgba(196,98,45,.35)', stroke: '#C4622D', 'stroke-width': 2, class: 'h' });
    const hx = sv(g, 'circle', { r: 20, fill: 'rgba(247,245,241,.25)', stroke: '#F7F5F1', 'stroke-width': 2, class: 'h' });
    let w = [0.8, 0.5].map(v => v * 4), x = [1.5, 2], drag = null;
    w = [3.2, 2];
    const upd = () => {
      const b = +$('a6-b').value, nw = Math.hypot(...w), nx = Math.hypot(...x), dot = w[0] * x[0] + w[1] * x[1];
      const [ox, oy] = O, [wx, wy] = toP(...w), [xx, xy] = toP(...x);
      lw.setAttribute('x1', ox); lw.setAttribute('y1', oy); lw.setAttribute('x2', wx); lw.setAttribute('y2', wy);
      lx.setAttribute('x1', ox); lx.setAttribute('y1', oy); lx.setAttribute('x2', xx); lx.setAttribute('y2', xy);
      hw.setAttribute('cx', wx); hw.setAttribute('cy', wy); hx.setAttribute('cx', xx); hx.setAttribute('cy', xy);
      tw.setAttribute('x', wx + 18); tw.setAttribute('y', wy - 16); tx.setAttribute('x', xx + 18); tx.setAttribute('y', xy - 16);
      // reta de decisão: w·p + b = 0
      if (nw > 0.05) {
        const u = [w[0] / nw, w[1] / nw], c = [-b / nw * u[0], -b / nw * u[1]], t = [-u[1], u[0]], L = 40;
        const A = toP(c[0] + t[0] * L, c[1] + t[1] * L), B = toP(c[0] - t[0] * L, c[1] - t[1] * L);
        dline.setAttribute('x1', A[0]); dline.setAttribute('y1', A[1]); dline.setAttribute('x2', B[0]); dline.setAttribute('y2', B[1]);
        const C = toP(c[0] - t[0] * L + u[0] * L, c[1] - t[1] * L + u[1] * L), D = toP(c[0] + t[0] * L + u[0] * L, c[1] + t[1] * L + u[1] * L);
        half.setAttribute('points', [A, B, C, D].map(p => p.join(',')).join(' '));
        const pr = dot / nw, P = toP(u[0] * pr, u[1] * pr);
        proj.setAttribute('x1', xx); proj.setAttribute('y1', xy); proj.setAttribute('x2', P[0]); proj.setAttribute('y2', P[1]);
      }
      const aw = Math.atan2(w[1], w[0]), ax = Math.atan2(x[1], x[0]);
      let th = nw && nx ? Math.acos(Math.max(-1, Math.min(1, dot / nw / nx))) : 0;
      let a0 = aw, da = ax - aw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const R = 46, p0 = [ox + R * Math.cos(a0), oy - R * Math.sin(a0)], p1 = [ox + R * Math.cos(a0 + da), oy - R * Math.sin(a0 + da)];
      arc.setAttribute('d', `M${p0[0]},${p0[1]} A${R},${R} 0 0 ${da > 0 ? 0 : 1} ${p1[0]},${p1[1]}`);
      $('a6-dv').textContent = f6(dot, 1);
      $('a6-dc').textContent = `${f6(w[0], 1)}×${f6(x[0], 1)} + ${f6(w[1], 1)}×${f6(x[1], 1)}`;
      $('a6-nw').textContent = f6(nw, 2); $('a6-nx').textContent = f6(nx, 2);
      $('a6-th').textContent = Math.round(th * 180 / Math.PI) + '°';
      const z = dot + b; $('a6-z').textContent = f6(z, 1); $('a6-bo').textContent = f6(b, 1);
      $('a6-vd').textContent = Math.abs(dot) < 0.3 ? 'Perpendiculares: w · x ≈ 0' : (z > 0 ? 'w · x + b > 0 → encaminhar' : 'w · x + b ≤ 0 → não encaminhar');
    };
    const snap = v => Math.round(v * 10) / 10;
    const pt = e => { const r = svg.getBoundingClientRect(); return toV((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H).map(v => Math.max(-6.8, Math.min(6.8, snap(v)))); };
    hw.addEventListener('pointerdown', e => { drag = 'w'; svg.setPointerCapture(e.pointerId); e.stopPropagation(); });
    hx.addEventListener('pointerdown', e => { drag = 'x'; svg.setPointerCapture(e.pointerId); e.stopPropagation(); });
    svg.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e); p[1] = Math.max(-4.8, Math.min(4.8, p[1])); if (drag === 'w') w = p; else x = p; upd(); });
    svg.addEventListener('pointerup', () => drag = null);
    svg.addEventListener('click', e => e.stopPropagation());
    $('a6-b').addEventListener('input', upd);
    $('s-a6dot').querySelectorAll('[data-p]').forEach(bt => bt.addEventListener('click', () => {
      const p = +bt.dataset.p; w = [3.2, 2];
      x = p === 0 ? [2.4, 1.5] : p === 1 ? [-1.5, 2.4] : [-2.4, -1.5]; upd();
    }));
    upd();
  })();

  /* Neurônio → camada */
  (() => {
    const sec = $('s-a6lay'), svg = $('a6-lsvg'); if (!svg) return;
    const IN = [[120, 190], [120, 370]], NE = [[560, 120], [560, 280], [560, 440]];
    const nrs = NE.map((p, j) => {
      const g = sv(svg, 'g', { class: 'nr' });
      IN.forEach(q => sv(g, 'line', { x1: q[0] + 50, y1: q[1], x2: p[0] - 50, y2: p[1], stroke: '#C4622D', 'stroke-width': 3, 'stroke-opacity': .7 }));
      sv(g, 'circle', { cx: p[0], cy: p[1], r: 50, fill: '#1A1A1A', stroke: '#C4622D', 'stroke-width': 3 });
      sv(g, 'text', { x: p[0], y: p[1] + 10, 'text-anchor': 'middle', fill: '#F7F5F1', 'font-size': 28, 'font-family': 'DM Mono' }, 'z' + '₁₂₃'[j]);
      sv(g, 'line', { x1: p[0] + 50, y1: p[1], x2: p[0] + 150, y2: p[1], stroke: '#8C857B', 'stroke-width': 2 });
      return g;
    });
    IN.forEach((q, i) => { sv(svg, 'circle', { cx: q[0], cy: q[1], r: 50, fill: '#262422', stroke: '#F7F5F1', 'stroke-width': 3 }); sv(svg, 'text', { x: q[0], y: q[1] + 10, 'text-anchor': 'middle', fill: '#F7F5F1', 'font-size': 28, 'font-family': 'DM Mono' }, 'x' + '₁₂'[i]); });
    const eq = sv(svg, 'text', { x: 410, y: 545, 'text-anchor': 'middle', fill: '#C4622D', 'font-size': 30, 'font-family': 'DM Mono' }, '');
    const cells = [...$('a6-W').querySelectorAll('tr')].slice(1).map(r => [...r.querySelectorAll('td')]);
    const ths = [...$('a6-W').querySelectorAll('th.c')];
    const caps = [
      '<b>Neurônio 1</b> é o perceptron da aula 5: z₁ = 0,8·x₁ + 0,5·x₂ + b₁. Seus pesos são a coluna 1.',
      '<b>Neurônio 2</b> recebe as mesmas entradas, com outros pesos: z₂ = −1·x₁ + 1·x₂ + b₂.',
      '<b>Neurônio 3</b>: z₃ = 0,5·x₁ − 0,5·x₂ + b₃. Três neurônios, três colunas.',
      'As três somas de uma vez: <b>z = x @ W + b</b>, com x (2,) @ W (2, 3) → z (3,).'];
    sec._onStep = k => {
      const n = Math.min(k, 2);
      nrs.forEach((g, j) => g.style.opacity = j <= n ? 1 : .08);
      cells.forEach(r => r.forEach((c, j) => { c.classList.toggle('on', j <= n); c.classList.toggle('cur', k < 3 ? j === k : true); c.style.opacity = j <= n ? 1 : .25; }));
      ths.forEach((t, j) => t.style.opacity = j <= n ? 1 : .25);
      eq.textContent = k === 3 ? 'z = x @ W + b' : '';
      $('a6-lcap').innerHTML = caps[k];
    };
  })();

  /* Produto matricial célula a célula */
  (() => {
    const sec = $('s-a6mm'); if (!sec) return;
    const X = [[1.5, 2], [0.5, 0], [3, 1]], W = [[0.8, -1, 0.5], [0.5, 1, -0.5]], PN = ['A', 'B', 'C'];
    const Y = X.map(r => W[0].map((_, j) => r[0] * W[0][j] + r[1] * W[1][j]));
    const tab = (el, M) => { el.innerHTML = M.map(r => '<tr>' + r.map(v => `<td>${f6(v)}</td>`).join('') + '</tr>').join(''); return [...el.querySelectorAll('tr')].map(r => [...r.children]); };
    const cX = tab($('a6-mX'), X), cW = tab($('a6-mW'), W), cY = tab($('a6-mY'), Y);
    sec._onStep = k => {
      const c = k - 1, i = Math.floor(c / 3), j = c % 3;
      cX.forEach((r, a) => r.forEach(e => { e.classList.toggle('hl', k > 0 && a === i); e.classList.toggle('dim', k > 0 && a !== i); }));
      cW.forEach(r => r.forEach((e, b) => { e.classList.toggle('hl', k > 0 && b === j); e.classList.toggle('dim', k > 0 && b !== j); }));
      cY.forEach((r, a) => r.forEach((e, b) => { const n = a * 3 + b; e.classList.toggle('e', n > c); e.classList.toggle('cur', n === c); }));
      $('a6-mc').innerHTML = k === 0
        ? 'Y[i, j] = linha i de X · coluna j de W<small>Clique para calcular a primeira célula: paciente A, neurônio 1.</small>'
        : `Y[${PN[i]}, ${j + 1}] = ${f6(X[i][0])} × ${f6(W[0][j])} + ${f6(X[i][1])} × ${f6(W[1][j])} = <em>${f6(Y[i][j])}</em><small>paciente ${PN[i]} · neurônio ${j + 1}${k === 9 ? ' · 9 células × 2 multiplicações = 18 multiplicações no total' : ''}</small>`;
    };
  })();

  /* Quiz de shapes */
  { const s = $('s-a6qz'); if (s) s._onStep = k => s.querySelectorAll('.a6-qz .it').forEach((e, i) => e.classList.toggle('rev', i < k)); }

  /* Flatten + contagem de parâmetros */
  (() => {
    const sec = $('s-a6fl'); if (!sec) return;
    const SID = [32, 64, 128, 224, 512, 1024], KS = [1, 16, 64, 128, 512, 1024, 4096];
    const big = n => n >= 1e9 ? f6(n / 1e9, 1) + ' bi' : n >= 1e6 ? f6(n / 1e6, 1) + ' mi' : n.toLocaleString('pt-BR');
    const upd = () => {
      const s = SID[+$('a6-s').value], k = KS[+$('a6-k').value], d = s * s * 3, p = d * k + k;
      $('a6-so').textContent = s + ' px'; $('a6-ko').textContent = k.toLocaleString('pt-BR');
      $('a6-eq').innerHTML = `<b>${s}×${s}×3</b> = ${d.toLocaleString('pt-BR')} entradas × <b>${k.toLocaleString('pt-BR')}</b> + ${k.toLocaleString('pt-BR')} bias`;
      $('a6-pv').textContent = p.toLocaleString('pt-BR');
      const mb = p * 4 / 1e6; $('a6-mb').textContent = mb >= 1000 ? f6(mb / 1000, 1) + ' GB' : f6(mb, mb < 10 ? 1 : 0) + ' MB';
      $('a6-mul').textContent = big(d * k);
    };
    $('a6-s').addEventListener('input', upd); $('a6-k').addEventListener('input', upd); upd();
    const cv = $('a6-strip'), c = cv.getContext('2d'), im = new Image();
    im.onload = () => {
      const o = document.createElement('canvas'); o.width = o.height = 20; o.getContext('2d').drawImage(im, 0, 0, 20, 20);
      for (let r = 0; r < 20; r++) c.drawImage(o, 0, r, 20, 1, r * 20, 0, 20, 1);
    };
    im.src = 'img/retina-rd.jpg';
  })();
