  /* Quiz "vaza ou não": uma resposta por clique */
  { const s = $('a4-s-quiz'); s._onStep = k => s.querySelectorAll('.qz').forEach((e, i) => e.classList.toggle('rev', i < k)); }

  /* Complexidade x generalização: ajuste polinomial por mínimos quadrados */
  (() => {
    const r = rng(23), f = x => Math.sin(1.6 * Math.PI * x) * .9 + .25 * x;
    const mk = off => Array.from({ length: 12 }, (_, i) => { const x = Math.min(.99, Math.max(.01, (i + off + (r() - .5) * .5) / 12)); return [x, f(x) + gauss(r) * .22]; });
    const TR = mk(.3), VA = mk(.75);
    // base de Chebyshev em u = 2x − 1 (bem condicionada)
    const basis = (x, m) => { const u = 2 * x - 1, T = [1, u]; for (let k = 2; k < m; k++) T.push(2 * u * T[k - 1] - T[k - 2]); return T.slice(0, m); };
    const fitPoly = d => {
      const m = d + 1, n = TR.length;
      const A = TR.map(([x]) => basis(x, m)); // n × m
      // Gram-Schmidt modificado nas colunas: A = Q R
      const Q = A.map(row => row.slice()), R = Array.from({ length: m }, () => new Array(m).fill(0));
      for (let j = 0; j < m; j++) {
        for (let i = 0; i < j; i++) { let s = 0; for (let t = 0; t < n; t++) s += Q[t][i] * Q[t][j]; R[i][j] = s; for (let t = 0; t < n; t++) Q[t][j] -= s * Q[t][i]; }
        let nn = 0; for (let t = 0; t < n; t++) nn += Q[t][j] ** 2; nn = Math.sqrt(nn) || 1e-12; R[j][j] = nn; for (let t = 0; t < n; t++) Q[t][j] /= nn;
      }
      const c = []; for (let j = 0; j < m; j++) { let s = 0; for (let t = 0; t < n; t++) s += Q[t][j] * TR[t][1]; c.push(s); }
      const a = new Array(m).fill(0); for (let j = m - 1; j >= 0; j--) { let s = c[j]; for (let k = j + 1; k < m; k++) s -= R[j][k] * a[k]; a[j] = s / R[j][j]; }
      return x => basis(x, m).reduce((s, b, k) => s + b * a[k], 0);
    };
    const rmse = (p, D) => Math.sqrt(D.reduce((s, [x, y]) => s + (p(x) - y) ** 2, 0) / D.length);
    const ERR = []; for (let d = 1; d <= 11; d++) { const p = fitPoly(d); ERR.push([rmse(p, TR), rmse(p, VA)]); }
    const cv = $('a4-fit-cv'), c = cv.getContext('2d'), W = 2000, H = 1200;
    const X = x => 90 + x * (W - 180), Y = y => H / 2 - y * 380;
    const U = $('a4-fit-u'), NS = 'http://www.w3.org/2000/svg';
    const ux = d => 60 + (d - 1) * 52, uy = e => 250 - Math.min(e, .9) / .9 * 220;
    const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const draw = () => {
      const d = +$('a4-fit-d').value, p = fitPoly(d);
      c.clearRect(0, 0, W, H);
      c.strokeStyle = '#33302C'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, Y(0)); c.lineTo(W - 60, Y(0)); c.stroke();
      c.setLineDash([14, 12]); c.strokeStyle = 'rgba(216,211,203,.35)'; c.lineWidth = 4; c.beginPath();
      for (let k = 0; k <= 400; k++) { const x = k / 400; k ? c.lineTo(X(x), Y(f(x))) : c.moveTo(X(x), Y(f(x))); } c.stroke(); c.setLineDash([]);
      c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
      c.strokeStyle = '#C4622D'; c.lineWidth = 7; c.beginPath();
      for (let k = 0; k <= 800; k++) { const x = k / 800, y = Math.max(-1.7, Math.min(1.7, p(x))); k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); } c.stroke(); c.restore();
      VA.forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), 17, 0, 7); c.strokeStyle = '#E07A45'; c.lineWidth = 6; c.stroke(); });
      TR.forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), 15, 0, 7); c.fillStyle = '#F7F5F1'; c.fill(); });
      c.font = '30px "DM Mono", monospace'; c.fillStyle = '#8C857B'; c.fillText('tracejado: a curva verdadeira, que o modelo não conhece', 60, H - 40);
      $('a4-fit-o').textContent = d; $('a4-fit-tr').textContent = fmt(ERR[d - 1][0], 2); $('a4-fit-va').textContent = ERR[d - 1][1] > 9.99 ? '> 10' : fmt(ERR[d - 1][1], 2);
      // curva em U
      let h = `<line x1="60" y1="250" x2="590" y2="250" stroke="#4A4540" stroke-width="2"/><line x1="60" y1="20" x2="60" y2="250" stroke="#4A4540" stroke-width="2"/>`;
      h += `<line x1="${ux(d)}" y1="20" x2="${ux(d)}" y2="250" stroke="#8C857B" stroke-dasharray="5 5" stroke-width="2"/>`;
      h += `<path d="${line(ERR.map((e, i) => [ux(i + 1), uy(e[0])]))}" fill="none" stroke="#F7F5F1" stroke-width="4"/>`;
      h += `<path d="${line(ERR.map((e, i) => [ux(i + 1), uy(e[1])]))}" fill="none" stroke="#C4622D" stroke-width="4"/>`;
      h += `<circle cx="${ux(d)}" cy="${uy(ERR[d - 1][0])}" r="9" fill="#F7F5F1"/><circle cx="${ux(d)}" cy="${uy(ERR[d - 1][1])}" r="9" fill="#C4622D"/>`;
      h += `<text x="325" y="288" fill="#8C857B" font-family="DM Mono" font-size="18" text-anchor="middle">complexidade (grau) →</text><text x="22" y="140" fill="#8C857B" font-family="DM Mono" font-size="18" text-anchor="middle" transform="rotate(-90 22 140)">erro</text>`;
      U.innerHTML = h;
    };
    $('a4-fit-d').addEventListener('input', draw); draw();
  })();

  /* Escolher o melhor de K modelos infla a nota da validação */
  (() => {
    let seed = 5, V = [], T = [];
    const roll = () => { const r = rng(seed++ * 7919 + 13); V = []; T = []; for (let i = 0; i < 200; i++) { V.push(Math.round((.8 + gauss(r) * Math.sqrt(.16 / 200)) * 200) / 200); T.push(.8 + gauss(r) * Math.sqrt(.16 / 2000)); } };
    const svg = $('a4-pk-svg'), lo = .70, hi = .92, px = a => 60 + (a - lo) / (hi - lo) * 920;
    const draw = () => {
      const K = +$('a4-pk-k').value; let best = 0;
      for (let i = 1; i < K; i++) if (V[i] > V[best]) best = i;
      const stack = {}; let h = '';
      h += `<line x1="${px(.8)}" y1="20" x2="${px(.8)}" y2="370" stroke="#8C857B" stroke-dasharray="8 8" stroke-width="2"/>`;
      h += `<text x="${px(.8) + 12}" y="46" fill="#8C857B" font-family="DM Mono" font-size="18">80%: nota verdadeira</text>`;
      for (let a = 72; a <= 90; a += 2) h += `<text x="${px(a / 100)}" y="404" fill="#5C5850" font-family="DM Mono" font-size="18" text-anchor="middle">${a}%</text>`;
      h += `<line x1="40" y1="300" x2="1000" y2="300" stroke="#33302C" stroke-width="2"/>`;
      h += `<text x="40" y="46" fill="#8C857B" font-family="DM Mono" font-size="18">validação</text><text x="40" y="350" fill="#8C857B" font-family="DM Mono" font-size="18">teste</text>`;
      for (let i = 0; i < K; i++) {
        const v = V[i], k = Math.round(v * 200), n = stack[k] = (stack[k] || 0) + 1;
        if (i === best) continue;
        h += `<circle cx="${px(v)}" cy="${292 - n * 15}" r="6.5" fill="#5C5850"/>`;
      }
      const bn = stack[Math.round(V[best] * 200)];
      h += `<circle cx="${px(V[best])}" cy="${292 - bn * 15}" r="13" fill="#C4622D"/>`;
      h += `<path d="M${px(V[best])} ${292 - bn * 15 + 16} L${px(T[best])} 324" stroke="#C4622D" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`;
      h += `<circle cx="${px(T[best])}" cy="336" r="13" fill="none" stroke="#C4622D" stroke-width="4"/>`;
      svg.innerHTML = h;
      $('a4-pk-o').textContent = K;
      $('a4-pk-v').textContent = fmt(V[best] * 100, 1) + '%'; $('a4-pk-t').textContent = fmt(T[best] * 100, 1) + '%';
    };
    $('a4-pk-k').addEventListener('input', draw);
    $('a4-pk-r').addEventListener('click', () => { roll(); draw(); });
    roll(); draw();
  })();

  /* Divisão por foto x por visita */
  (() => {
    const r0 = rng(31), P = Array.from({ length: 60 }, () => [1 + (r0() < .45), 1 + (r0() < .35)]);
    let mode = 0, seed = 3;
    const grid = $('a4-sp-grid');
    grid.innerHTML = P.map(e => `<div class="pt">${e.map(n => `<div class="eye">${'<i class="ph"></i>'.repeat(n)}</div>`).join('')}</div>`).join('');
    const split = () => {
      const r = rng(seed * 104729 + mode), boxes = [...grid.children];
      let nt = 0, tw = 0;
      P.forEach((e, i) => {
        const ph = [...boxes[i].querySelectorAll('.ph')], pt = r() < .2;
        const isT = ph.map(() => mode === 1 ? pt : r() < .2);
        const anyTrain = isT.some(t => !t);
        ph.forEach((el, j) => { el.classList.toggle('t', isT[j]); el.classList.toggle('tw', isT[j] && anyTrain); if (isT[j]) { nt++; if (anyTrain) tw++; } });
      });
      const acc = nt ? (tw * .97 + (nt - tw) * .80) / nt : 0;
      $('a4-sp-tw').textContent = nt ? Math.round(tw / nt * 100) + '%' : '–';
      $('a4-sp-acc').textContent = fmt(acc * 100, 0) + '%';
      $('a4-sp-msg').innerHTML = mode === 0
        ? 'O modelo <strong style="color:var(--paper)">reconhece a cena</strong>, não o animal. O número parece ótimo.'
        : 'Toda visita de teste é nova. <strong style="color:var(--paper)">É o que vai acontecer com as fotos do mês que vem.</strong>';
    };
    $('a4-sp-tabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      mode = +b.dataset.m; $('a4-sp-tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); split();
    }));
    $('a4-sp-r').addEventListener('click', () => { seed++; split(); });
    split();
  })();

  /* ===== vindo da antiga aula 5 (perceptron) ===== */
  const NS5 = 'http://www.w3.org/2000/svg';
  const mk5 = (p, t, a, txt) => { const e = document.createElementNS(NS5, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const f1 = v => { if (Math.abs(v) < 0.05) v = 0; return fmt(v, 1).replace('-', '−'); };
  const sgn = v => (v < 0 ? ' − ' : ' + ') + f1(Math.abs(v));
  const COB = '#C4622D', GRY = '#8C857B';

  /* 24 fotos ilustrativas: [blocos de brilho, blocos de contorno, tem animal] (separáveis) */
  const D5 = [[1,5,0],[4,7,1],[2,2,0],[9,9,1],[9,7,1],[3,8,1],[8,6,1],[1,1,0],[7,2,0],[3,3,0],[9,3,1],[3,5,0],[1,4,0],[8,9,1],[7,7,1],[4,4,0],[2,3,0],[6,1,0],[5,3,0],[3,1,0],[3,2,0],[2,6,0],[8,1,0],[1,7,0]];
  const pred = (w1, w2, b, x, y) => (w1 * x + w2 * y + b >= 0 ? 1 : 0);

  /* Plano 2D genérico: grade, eixos, semiplano z >= 0, reta z = 0, seta w e pontos */
  const plane = (svg, o) => {
    const S = +svg.getAttribute('width'), L = 74, B = 70, T = 26, R = 26, lo = o.lo, hi = o.hi;
    const sx = x => L + (x - lo) / (hi - lo) * (S - L - R), sy = y => S - B - (y - lo) / (hi - lo) * (S - B - T);
    const st = mk5(svg, 'g', {}), dyn = mk5(svg, 'g', {});
    o.ticks.forEach(t => {
      mk5(st, 'line', { x1: sx(t), y1: sy(lo), x2: sx(t), y2: sy(hi), stroke: '#33302C', 'stroke-width': 1 });
      mk5(st, 'line', { x1: sx(lo), y1: sy(t), x2: sx(hi), y2: sy(t), stroke: '#33302C', 'stroke-width': 1 });
      mk5(st, 'text', { x: sx(t), y: S - B + 26, class: 'gax', 'text-anchor': 'middle' }, String(t));
      mk5(st, 'text', { x: L - 14, y: sy(t) + 6, class: 'gax', 'text-anchor': 'end' }, String(t));
    });
    mk5(st, 'text', { x: (L + S - R) / 2, y: S - 14, class: 'gax', 'text-anchor': 'middle', style: 'font-size:18px;fill:#D8D3CB' }, o.xl);
    mk5(st, 'text', { x: 0, y: 0, class: 'gax', 'text-anchor': 'middle', style: 'font-size:18px;fill:#D8D3CB', transform: `translate(22 ${(T + S - B) / 2}) rotate(-90)` }, o.yl);
    const box = [[lo, lo], [hi, lo], [hi, hi], [lo, hi]];
    const clip = (poly, a, b, c) => { // mantém a*x + b*y + c >= 0
      const out = []; const f = p => a * p[0] + b * p[1] + c;
      poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
        if (fp >= 0) out.push(p);
        if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
      return out;
    };
    const seg = (a, b, c) => { const pts = [];
      box.forEach((p, i) => { const q = box[(i + 1) % 4], fp = a * p[0] + b * p[1] + c, fq = a * q[0] + b * q[1] + c;
        if (fp === 0) pts.push(p); else if (fp * fq < 0) { const t = fp / (fp - fq); pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
      return pts.length >= 2 ? [pts[0], pts[1]] : null;
    };
    const poly = (g, P, fill, op) => P.length > 2 && mk5(g, 'polygon', { points: P.map(p => sx(p[0]) + ',' + sy(p[1])).join(' '), fill, 'fill-opacity': op });
    const line = (g, a, b, c, col, w, arrow) => {
      const s = seg(a, b, c); if (!s) return;
      mk5(g, 'line', { x1: sx(s[0][0]), y1: sy(s[0][1]), x2: sx(s[1][0]), y2: sy(s[1][1]), stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' });
      if (arrow) {
        const mx = (sx(s[0][0]) + sx(s[1][0])) / 2, my = (sy(s[0][1]) + sy(s[1][1])) / 2, n = Math.hypot(a, b), dx = a / n * 64, dy = -b / n * 64;
        mk5(g, 'line', { x1: mx, y1: my, x2: mx + dx, y2: my + dy, stroke: '#F7F5F1', 'stroke-width': 4 });
        const ang = Math.atan2(dy, dx), hx = mx + dx, hy = my + dy;
        mk5(g, 'polygon', { points: [[hx + Math.cos(ang) * 10, hy + Math.sin(ang) * 10], [hx + Math.cos(ang + 2.4) * 14, hy + Math.sin(ang + 2.4) * 14], [hx + Math.cos(ang - 2.4) * 14, hy + Math.sin(ang - 2.4) * 14]].map(p => p.join(',')).join(' '), fill: '#F7F5F1' });
        mk5(g, 'text', { x: hx + Math.cos(ang) * 30, y: hy + Math.sin(ang) * 30 + 8, 'text-anchor': 'middle', style: 'font:600 24px var(--f-body);fill:#F7F5F1' }, 'w');
      }
    };
    const dots = (g, P, w1, w2, b, r = 13, mark = true) => P.forEach(([x, y, t]) => {
      const bad = mark && pred(w1, w2, b, x, y) !== t;
      mk5(g, 'circle', { cx: sx(x), cy: sy(y), r, fill: t ? COB : GRY, class: 'gpt' + (bad ? ' bad' : '') });
    });
    const draw = (w1, w2, b, P, extra) => {
      dyn.innerHTML = '';
      if (Math.abs(w1) + Math.abs(w2) < 1e-9) { if (b >= 0) poly(dyn, box, COB, .2); }
      else poly(dyn, clip(box, w1, w2, b), COB, .2);
      line(dyn, w1, w2, b, COB, 5, true);
      dots(dyn, P, w1, w2, b);
      if (extra) extra(dyn);
    };
    return { sx, sy, draw, dyn, clip, poly, line, dots, box };
  };

  /* Neurônio biológico (esquema) */
  (() => {
    const s = $('a5-bio'); if (!s) return;
    const g = mk5(s, 'g', { fill: 'none', stroke: '#8C857B', 'stroke-width': 5, 'stroke-linecap': 'round' });
    const cx = 300, cy = 290;
    const br = [[-150, -150, [[-60, -40], [-20, -70]]], [-190, -40, [[-70, -30], [-70, 30]]], [-180, 90, [[-60, 10], [-30, 60]]], [-90, 170, [[-60, 50], [20, 70]]], [-60, -190, [[-50, -60], [30, -60]]]];
    const tips = [];
    br.forEach(([dx, dy, subs]) => {
      const ex = cx + dx, ey = cy + dy;
      mk5(g, 'path', { d: `M${cx} ${cy} Q${cx + dx * .4} ${cy + dy * .7} ${ex} ${ey}`, 'stroke-width': 7 });
      subs.forEach(([sx2, sy2]) => { mk5(g, 'path', { d: `M${ex} ${ey} q${sx2 * .5} ${sy2 * .2} ${sx2} ${sy2}`, 'stroke-width': 4 }); tips.push([ex + sx2, ey + sy2]); });
    });
    tips.forEach(([x, y]) => { mk5(s, 'circle', { cx: x, cy: y, r: 9, fill: COB }); });
    mk5(s, 'path', { d: `M${cx - 70} ${cy} C${cx - 75} ${cy - 60} ${cx - 10} ${cy - 85} ${cx + 45} ${cy - 55} C${cx + 95} ${cy - 30} ${cx + 85} ${cy + 45} ${cx + 40} ${cy + 65} C${cx - 10} ${cy + 90} ${cx - 68} ${cy + 55} ${cx - 70} ${cy} Z`, fill: '#262422', stroke: '#D8D3CB', 'stroke-width': 4 });
    mk5(s, 'circle', { cx: cx + 5, cy: cy, r: 22, fill: '#4A4540' });
    const ax = mk5(s, 'g', {});
    mk5(ax, 'line', { x1: cx + 85, y1: cy, x2: 900, y2: cy, stroke: '#8C857B', 'stroke-width': 6 });
    for (let k = 0; k < 5; k++) mk5(ax, 'rect', { x: 430 + k * 92, y: cy - 16, width: 70, height: 32, rx: 16, fill: '#33302C', stroke: '#8C857B', 'stroke-width': 3 });
    [[-60], [-25], [15], [55]].forEach(([dy]) => { mk5(ax, 'path', { d: `M900 ${cy} Q950 ${cy + dy * .3} 990 ${cy + dy}`, fill: 'none', stroke: '#8C857B', 'stroke-width': 4 }); mk5(ax, 'circle', { cx: 996, cy: cy + dy, r: 10, fill: COB }); });
    mk5(s, 'path', { d: `M560 ${cy - 110} h40 l14 -60 l18 110 l14 -50 h40`, fill: 'none', stroke: COB, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    mk5(s, 'text', { x: 622, y: cy - 190, class: 'bio-lb', 'text-anchor': 'middle', fill: COB, style: 'fill:#C4622D' }, 'disparo');
    mk5(s, 'text', { x: 10, y: 180, class: 'bio-lb' }, 'DENDRITOS');
    mk5(s, 'circle', { cx: 566, cy: 520, r: 9, fill: COB }); mk5(s, 'text', { x: 584, y: 527, class: 'bio-lb' }, 'SINAPSES (conexões)');
    mk5(s, 'text', { x: cx + 40, y: cy - 110, class: 'bio-lb' }, 'CORPO CELULAR');
    mk5(s, 'text', { x: 660, y: cy + 60, class: 'bio-lb', 'text-anchor': 'middle' }, 'AXÔNIO');
    mk5(s, 'text', { x: 1050, y: cy + 110, class: 'bio-lb', 'text-anchor': 'end' }, 'SAÍDA');
  })();

  /* Widget: um neurônio por dentro */
  (() => {
    const s = $('a5-neu'); if (!s) return;
    const ids = ['x1', 'x2', 'w1', 'w2', 'b'], el = {}; ids.forEach(k => el[k] = $('a5-' + k));
    const g = mk5(s, 'g', {});
    const upd = () => {
      const v = {}; ids.forEach(k => v[k] = +el[k].value);
      $('a5-x1o').textContent = v.x1; $('a5-x2o').textContent = v.x2;
      $('a5-w1o').textContent = f1(v.w1); $('a5-w2o').textContent = f1(v.w2); $('a5-bo').textContent = f1(v.b);
      const z = v.w1 * v.x1 + v.w2 * v.x2 + v.b, y = z >= 0 ? 1 : 0;
      g.innerHTML = '';
      const IN = [[110, 140, v.x1, v.w1, 'w₁', 'brilho'], [110, 380, v.x2, v.w2, 'w₂', 'contorno']], SX = 470, SY = 260;
      IN.forEach(([x, y0, xv, w, wl, nm]) => {
        if (Math.abs(w) > 1e-9) mk5(g, 'line', { x1: x, y1: y0, x2: SX, y2: SY, stroke: w > 0 ? COB : GRY, 'stroke-width': 2 + Math.abs(w) * 7, 'stroke-linecap': 'round' });
        else mk5(g, 'line', { x1: x, y1: y0, x2: SX, y2: SY, stroke: '#33302C', 'stroke-width': 2, 'stroke-dasharray': '6 8' });
        const mx = (x + SX) / 2, my = (y0 + SY) / 2 + (y0 < SY ? -26 : 40);
        mk5(g, 'text', { x: mx, y: my, 'text-anchor': 'middle', style: 'font:500 26px var(--f-mono);fill:#F7F5F1' }, wl + ' = ' + f1(w));
        mk5(g, 'circle', { cx: x, cy: y0, r: 56, fill: '#0D0D0D', stroke: '#D8D3CB', 'stroke-width': 3 });
        mk5(g, 'text', { x, y: y0 + 16, 'text-anchor': 'middle', style: 'font:700 46px var(--f-body);fill:#F7F5F1' }, String(xv));
        mk5(g, 'text', { x, y: y0 + (y0 < SY ? -72 : 96), 'text-anchor': 'middle', style: 'font:400 19px var(--f-mono);fill:#8C857B' }, nm);
      });
      mk5(g, 'line', { x1: SX, y1: 470, x2: SX, y2: SY + 74, stroke: v.b >= 0 ? COB : GRY, 'stroke-width': 4 });
      mk5(g, 'text', { x: SX + 16, y: 490, style: 'font:500 24px var(--f-mono);fill:#F7F5F1' }, 'b = ' + f1(v.b));
      mk5(g, 'circle', { cx: SX, cy: SY, r: 74, fill: '#262422', stroke: '#D8D3CB', 'stroke-width': 3 });
      mk5(g, 'text', { x: SX, y: SY - 14, 'text-anchor': 'middle', style: 'font:400 20px var(--f-mono);fill:#8C857B' }, 'z');
      mk5(g, 'text', { x: SX, y: SY + 28, 'text-anchor': 'middle', style: `font:500 38px var(--f-mono);fill:${z >= 0 ? COB : '#D8D3CB'}` }, f1(z));
      mk5(g, 'line', { x1: SX + 74, y1: SY, x2: 620, y2: SY, stroke: '#8C857B', 'stroke-width': 4 });
      mk5(g, 'rect', { x: 620, y: SY - 60, width: 130, height: 120, rx: 18, fill: '#262422', stroke: '#D8D3CB', 'stroke-width': 3 });
      mk5(g, 'path', { d: `M640 ${SY + 34} H685 V${SY - 34} H730`, fill: 'none', stroke: COB, 'stroke-width': 5 });
      mk5(g, 'circle', { cx: z >= 0 ? 712 : 660, cy: z >= 0 ? SY - 34 : SY + 34, r: 9, fill: '#F7F5F1' });
      mk5(g, 'line', { x1: 750, y1: SY, x2: 810, y2: SY, stroke: '#8C857B', 'stroke-width': 4 });
      mk5(g, 'circle', { cx: 870, cy: SY, r: 60, fill: y ? COB : '#4A4540' });
      mk5(g, 'text', { x: 870, y: SY + 18, 'text-anchor': 'middle', style: 'font:700 52px var(--f-body);fill:#fff' }, String(y));
      mk5(g, 'text', { x: 870, y: SY + 110, 'text-anchor': 'middle', style: `font:600 26px var(--f-body);fill:${y ? COB : '#D8D3CB'}` }, y ? 'tem animal' : 'vazia');
      $('a5-neu-f').innerHTML = `z = ${f1(v.w1)}·${v.x1} + ${f1(v.w2)}·${v.x2}${sgn(v.b)} = <b>${f1(z)}</b> → ŷ = <b>${y}</b>`;
    };
    ids.forEach(k => el[k].addEventListener('input', upd)); upd();
  })();

  /* Widget: exemplo de MLP no XOR (2 entradas → A, B → C, degrau, pesos à mão) */
  (() => {
    const s = $('a4-mlp'); if (!s) return;
    const H = [
      { w: [1, 1], b: -0.5, nm: 'A · OU', f: 'x₁ + x₂ − 0,5 ≥ 0' },
      { w: [-1, -1], b: 1.5, nm: 'B · NÃO-E', f: '−x₁ − x₂ + 1,5 ≥ 0' }];
    const WO = [1, 1], BO = -1.5, g = mk5(s, 'g', {}), seen = new Set();
    const IX = 100, IY = [150, 410], HX = 480, HY = [150, 410], OX = 760, OY = 280, RX = 920;
    const net = x => { const hz = H.map(h => h.w[0] * x[0] + h.w[1] * x[1] + h.b), hv = hz.map(z => z >= 0 ? 1 : 0); const oz = WO[0] * hv[0] + WO[1] * hv[1] + BO; return { hz, hv, oz, y: oz >= 0 ? 1 : 0 }; };
    let x = [0, 1];
    const lab = (tx, ty, t) => mk5(g, 'text', { x: tx, y: ty, 'text-anchor': 'middle', style: 'font:500 22px var(--f-mono);fill:#F7F5F1;paint-order:stroke;stroke:#1A1A1A;stroke-width:8px' }, t);
    const upd = () => {
      seen.add(x.join(','));
      const { hz, hv, oz, y } = net(x);
      g.innerHTML = '';
      const line = (xa, ya, xb, yb, w, on) => mk5(g, 'line', { x1: xa, y1: ya, x2: xb, y2: yb, stroke: w > 0 ? COB : GRY, 'stroke-width': 2 + Math.abs(w) * 4, opacity: on ? 1 : .3, 'stroke-linecap': 'round' });
      H.forEach((h, k) => IY.forEach((iy, i) => line(IX, iy, HX, HY[k], h.w[i], x[i])));
      H.forEach((h, k) => line(HX, HY[k], OX, OY, WO[k], hv[k]));
      [[250, 128, '+1'], [250, 432, '−1'], [212, 206, '−1'], [212, 360, '+1'], [630, 196, '+1'], [630, 372, '+1']].forEach(([tx, ty, t]) => lab(tx, ty, t));
      IY.forEach((iy, i) => {
        mk5(g, 'circle', { cx: IX, cy: iy, r: 54, fill: x[i] ? '#F7F5F1' : '#0D0D0D', stroke: '#D8D3CB', 'stroke-width': 3 });
        mk5(g, 'text', { x: IX, y: iy + 16, 'text-anchor': 'middle', style: `font:700 46px var(--f-body);fill:${x[i] ? '#0D0D0D' : '#F7F5F1'}` }, String(x[i]));
        mk5(g, 'text', { x: IX, y: iy + (i ? 92 : -72), 'text-anchor': 'middle', style: 'font:400 20px var(--f-mono);fill:#8C857B' }, i ? 'x₂' : 'x₁');
      });
      H.forEach((h, k) => {
        mk5(g, 'circle', { cx: HX, cy: HY[k], r: 56, fill: hv[k] ? COB : '#262422', stroke: '#D8D3CB', 'stroke-width': 3 });
        mk5(g, 'text', { x: HX, y: HY[k] + 16, 'text-anchor': 'middle', style: 'font:700 44px var(--f-body);fill:#fff' }, String(hv[k]));
        mk5(g, 'text', { x: HX, y: HY[k] + (k ? 94 : -72), 'text-anchor': 'middle', style: 'font:500 20px var(--f-mono);fill:#8C857B' }, (k ? 'B' : 'A') + ' · b = ' + f1(h.b));
      });
      mk5(g, 'circle', { cx: OX, cy: OY, r: 64, fill: '#262422', stroke: '#D8D3CB', 'stroke-width': 3 });
      mk5(g, 'text', { x: OX, y: OY - 12, 'text-anchor': 'middle', style: 'font:400 18px var(--f-mono);fill:#8C857B' }, 'z');
      mk5(g, 'text', { x: OX, y: OY + 28, 'text-anchor': 'middle', style: `font:500 34px var(--f-mono);fill:${y ? COB : '#D8D3CB'}` }, f1(oz));
      mk5(g, 'text', { x: OX, y: OY + 104, 'text-anchor': 'middle', style: 'font:500 20px var(--f-mono);fill:#8C857B' }, 'C · b = −1,5');
      mk5(g, 'line', { x1: OX + 64, y1: OY, x2: RX - 52, y2: OY, stroke: GRY, 'stroke-width': 4 });
      mk5(g, 'circle', { cx: RX, cy: OY, r: 52, fill: y ? COB : '#4A4540' });
      mk5(g, 'text', { x: RX, y: OY + 17, 'text-anchor': 'middle', style: 'font:700 48px var(--f-body);fill:#fff' }, String(y));
      mk5(g, 'text', { x: RX, y: OY - 70, 'text-anchor': 'middle', style: 'font:500 20px var(--f-mono);fill:#8C857B' }, 'ŷ');
      $('a4-mlp-h').innerHTML = H.map((h, k) => `<div><p><b>${h.nm}</b><span>${h.f.replace(/x₁/g, 'x₁').replace('≥ 0', '')}= ${f1(hz[k])} ≥ 0?</span></p><i class="${hv[k] ? 'on' : ''}">${hv[k]}</i></div>`).join('');
      $('a4-mlp-f').innerHTML = `saída C: z = ${hv[0]} + ${hv[1]} − 1,5 = <b>${f1(oz)}</b> → ŷ = <b>${y}</b>`;
      $('a4-mlp-t').innerHTML = '<tr><th>x₁</th><th>x₂</th><th>A</th><th>B</th><th>ŷ</th><th>XOR</th></tr>' + [[0, 0], [0, 1], [1, 0], [1, 1]].map(p => {
        const k = p.join(','), r = net(p), v = seen.has(k);
        return `<tr class="${k === x.join(',') ? 'cur' : ''}"><td>${p[0]}</td><td>${p[1]}</td><td>${v ? r.hv[0] : '·'}</td><td>${v ? r.hv[1] : '·'}</td><td class="${v ? 'ok' : ''}">${v ? r.y : '·'}</td><td>${p[0] ^ p[1]}</td></tr>`;
      }).join('');
      s.closest('section').querySelectorAll('.mlp-pre button').forEach(bt => bt.classList.toggle('on', bt.dataset.x === x.join(',')));
    };
    s.closest('section').querySelectorAll('.mlp-pre button').forEach(bt => bt.addEventListener('click', ev => { ev.stopPropagation(); x = bt.dataset.x.split(',').map(Number); upd(); }));
    upd();
  })();

  /* Widget: a reta de decisão */
  (() => {
    const s = $('a5-geo'); if (!s) return;
    const P = plane(s, { lo: 0, hi: 10, ticks: [0, 2, 4, 6, 8, 10], xl: 'x₁ · blocos de brilho', yl: 'x₂ · blocos de contorno' });
    const w1 = $('a5-gw1'), w2 = $('a5-gw2'), b = $('a5-gb');
    const upd = () => {
      const a = +w1.value, c = +w2.value, d = +b.value;
      $('a5-gw1o').textContent = f1(a); $('a5-gw2o').textContent = f1(c); $('a5-gbo').textContent = f1(d);
      P.draw(a, c, d, D5);
      let fn = 0, fp = 0; D5.forEach(([x, y, t]) => { const h = pred(a, c, d, x, y); if (h < t) fn++; if (h > t) fp++; });
      $('a5-gerr').textContent = fn + fp; $('a5-gfn').textContent = fn; $('a5-gfp').textContent = fp;
    };
    const set = (a, c, d) => { w1.value = a; w2.value = c; b.value = d; upd(); };
    $('a5-gp0').onclick = () => set(1, 0, -5); $('a5-gp1').onclick = () => set(1, 1, -8);
    [w1, w2, b].forEach(e => e.addEventListener('input', upd)); upd();
  })();

  /* Widget: treino passo a passo (regra do perceptron, η = 0,1, começando na regra à mão) */
  (() => {
    const s = $('a5-tr'); if (!s) return;
    const P = plane(s, { lo: 0, hi: 10, ticks: [0, 2, 4, 6, 8, 10], xl: 'x₁ · blocos de brilho', yl: 'x₂ · blocos de contorno' });
    const ETA = .1, r1 = v => Math.round(v * 10) / 10;
    let w, b, idx, ep, errEp, nUpd, hist, last, done;
    const render = () => {
      P.draw(w[0], w[1], b, D5, g => { if (last != null) { const [x, y] = D5[last]; mk5(g, 'circle', { cx: P.sx(x), cy: P.sy(y), r: 24, fill: 'none', stroke: '#F7F5F1', 'stroke-width': 4 }); } });
      $('a5-tr-w').textContent = `w = (${f1(w[0])} ; ${f1(w[1])}) · b = ${f1(b)}`;
      $('a5-tr-ep').textContent = ep; $('a5-tr-e').textContent = errEp; $('a5-tr-u').textContent = nUpd;
      const mx = Math.max(6, ...hist);
      $('a5-tr-h').innerHTML = hist.map(e => `<i class="${e ? '' : 'z'}" style="height:${Math.max(3, e / mx * 110)}px"><span>${e}</span></i>`).join('');
      $('a5-tr-hint').style.display = hist.length ? 'none' : '';
    };
    const reset = () => { w = [1, 0]; b = -5; idx = 0; ep = 1; errEp = 0; nUpd = 0; hist = []; last = null; done = false;
      $('a5-tr-now').innerHTML = '<span class="lbl">Foto</span><p>Começamos com a regra à mão: w = (1 ; 0), b = −5. Clique em “próxima foto”.</p>'; render(); };
    const step = () => {
      if (done) return;
      const [x, y, t] = D5[idx], z = w[0] * x + w[1] * y + b, h = z >= 0 ? 1 : 0, d = t - h;
      let html = `<span class="lbl">Foto ${idx + 1} de 24 · época ${ep}</span><p>x = (<b>${x}</b> ; <b>${y}</b>) · tem animal: <b>${t ? 'sim' : 'não'}</b></p><p>z = ${f1(z)} → ŷ = ${h} · ${d === 0 ? '<b>acertou</b>, nada muda' : d > 0 ? '<b style="color:#C4622D">animal perdido</b>' : '<b style="color:#C4622D">alarme falso</b>'}</p>`;
      if (d) {
        w = [r1(w[0] + ETA * d * x), r1(w[1] + ETA * d * y)]; b = r1(b + ETA * d); errEp++; nUpd++;
        html += `<p class="upd-f">w ${d > 0 ? '+' : '−'}= 0,1 · (${x} ; ${y}) · b ${d > 0 ? '+' : '−'}= 0,1</p>`;
      }
      last = idx; idx++;
      if (idx === D5.length) {
        hist.push(errEp);
        if (errEp === 0) { done = true; html += `<p class="upd-f">Época ${ep} sem nenhum erro: convergiu.</p>`; }
        else { ep++; errEp = 0; } idx = 0;
      }
      $('a5-tr-now').innerHTML = html; render();
      return idx === 0;
    };
    $('a5-tr1').onclick = step;
    $('a5-trE').onclick = () => { for (let k = 0; k < 24 && !done; k++) if (step()) break; };
    $('a5-tr0').onclick = reset; reset();
  })();

  /* Widget: XOR */
  (() => {
    const s = $('a5-xor'); if (!s) return;
    const X = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
    const P = plane(s, { lo: -.5, hi: 1.5, ticks: [0, 1], xl: 'x₁', yl: 'x₂' });
    const w1 = $('a5-xw1'), w2 = $('a5-xw2'), b = $('a5-xb');
    const upd = () => {
      const a = +w1.value, c = +w2.value, d = +b.value;
      $('a5-xw1o').textContent = f1(a); $('a5-xw2o').textContent = f1(c); $('a5-xbo').textContent = f1(d);
      P.draw(a, c, d, []);
      P.dots(P.dyn, X, a, c, d, 24);
      $('a5-xok').textContent = X.filter(([x, y, t]) => pred(a, c, d, x, y) === t).length;
    };
    $('a5-xt').onclick = () => {
      let w = [0, 0], bb = 0; const hist = [];
      for (let e = 0; e < 20; e++) { let n = 0; X.forEach(([x, y, t]) => { const dd = t - pred(w[0], w[1], bb, x, y); if (dd) { n++; w = [w[0] + .1 * dd * x, w[1] + .1 * dd * y]; bb += .1 * dd; } }); hist.push(n); }
      w1.value = w[0]; w2.value = w[1]; b.value = bb; upd();
      $('a5-xh').innerHTML = hist.map(e => `<i style="height:${Math.max(3, e / 4 * 56)}px"></i>`).join('');
    };
    [w1, w2, b].forEach(e => e.addEventListener('input', upd)); upd();
  })();

  /* Duas retas resolvem o XOR */
  (() => {
    const sec = $('a5-two'), s = $('a5-two-svg'); if (!s) return;
    const X = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
    const P = plane(s, { lo: -.5, hi: 1.5, ticks: [0, 1], xl: 'x₁', yl: 'x₂' });
    sec._onStep = k => {
      const g = P.dyn; g.innerHTML = '';
      if (k === 0) P.poly(g, P.clip(P.box, 1, 1, -.5), COB, .2);
      if (k === 1) P.poly(g, P.clip(P.box, -1, -1, 1.5), COB, .2);
      if (k === 2) P.poly(g, P.clip(P.clip(P.box, 1, 1, -.5), -1, -1, 1.5), COB, .35);
      P.line(g, 1, 1, -.5, k === 1 ? '#8C857B' : COB, 5);
      if (k >= 1) P.line(g, -1, -1, 1.5, k === 0 ? '#8C857B' : COB, 5);
      const lab = (x, y, t) => mk5(g, 'text', { x: P.sx(x), y: P.sy(y), 'text-anchor': 'middle', style: 'font:600 24px var(--f-mono);fill:#F7F5F1' }, t);
      lab(-.25, .02, 'A'); if (k >= 1) lab(1.25, .78, 'B');
      P.dots(g, X, 0, 0, 0, 24, false);
    };
  })();

  /* Degrau x curva suave */
  (() => {
    const s = $('a5-stp'); if (!s) return;
    const W = 980, H = 520, L = 80, R = 40, T = 40, B = 80, sx = z => L + (z + 10) / 20 * (W - L - R), sy = v => H - B - v * (H - B - T);
    mk5(s, 'line', { x1: L, y1: sy(0), x2: W - R, y2: sy(0), stroke: '#DDD8D1', 'stroke-width': 2 });
    mk5(s, 'line', { x1: sx(0), y1: T, x2: sx(0), y2: H - B, stroke: '#DDD8D1', 'stroke-width': 2 });
    mk5(s, 'line', { x1: L, y1: sy(1), x2: W - R, y2: sy(1), stroke: '#DDD8D1', 'stroke-width': 1, 'stroke-dasharray': '6 6' });
    [-10, -5, 0, 5, 10].forEach(z => mk5(s, 'text', { x: sx(z), y: H - B + 34, 'text-anchor': 'middle', style: 'font:400 20px var(--f-mono);fill:#6A655C' }, String(z).replace('-', '−')));
    mk5(s, 'text', { x: L - 16, y: sy(0) + 7, 'text-anchor': 'end', style: 'font:400 20px var(--f-mono);fill:#6A655C' }, '0');
    mk5(s, 'text', { x: L - 16, y: sy(1) + 7, 'text-anchor': 'end', style: 'font:400 20px var(--f-mono);fill:#6A655C' }, '1');
    mk5(s, 'text', { x: W - R, y: H - 14, 'text-anchor': 'end', style: 'font:400 20px var(--f-mono);fill:#6A655C' }, 'z = w · x + b');
    let d = ''; for (let z = -10; z <= 10.001; z += .1) d += (d ? 'L' : 'M') + sx(z).toFixed(1) + ' ' + sy(1 / (1 + Math.exp(-z))).toFixed(1);
    mk5(s, 'path', { d, fill: 'none', stroke: COB, 'stroke-width': 6 });
    mk5(s, 'path', { d: `M${sx(-10)} ${sy(0)} H${sx(0)} V${sy(1)} H${sx(10)}`, fill: 'none', stroke: '#26241F', 'stroke-width': 5, 'stroke-linejoin': 'round' });
    [[-9, 'z = −9'], [-.1, 'z = −0,1']].forEach(([z, t], i) => { mk5(s, 'circle', { cx: sx(z), cy: sy(0), r: 11, fill: '#26241F' }); mk5(s, 'text', { x: sx(z) + (i ? -26 : 0), y: i ? sy(0) + 62 : sy(0) - 24, 'text-anchor': i ? 'end' : 'middle', style: 'font:500 21px var(--f-mono);fill:#26241F' }, t + ' → 0'); });
    mk5(s, 'text', { x: sx(4.5), y: sy(.62), style: 'font:600 24px var(--f-body);fill:#C4622D' }, 'suave');
    mk5(s, 'text', { x: sx(.6), y: sy(1) - 14, style: 'font:600 24px var(--f-body);fill:#26241F' }, 'degrau');
  })();
