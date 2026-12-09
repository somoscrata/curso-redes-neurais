(() => {
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  let cur = 0;

  const fit = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; };
  addEventListener('resize', fit); fit();

  const notes = document.getElementById('notes');
  const steps = new Map();
  const setStep = (sl, k) => {
    steps.set(sl, k);
    sl.querySelectorAll('.st').forEach((e, j) => e.classList.toggle('on', j === k));
    sl.querySelectorAll('.sd').forEach((e, j) => { e.classList.toggle('cur', j === k); e.classList.toggle('past', j < k); });
    sl.querySelectorAll('.rv').forEach((e, j) => e.classList.toggle('on', j <= k));
    if (sl._onStep) sl._onStep(k);
  };
  const initSteps = () => document.querySelectorAll('[data-steps]').forEach(sl => {
    setStep(sl, 0);
    sl.querySelectorAll('.sd').forEach(d => d.addEventListener('click', ev => { ev.stopPropagation(); setStep(sl, +d.dataset.go); }));
  });
  const next = () => {
    const sl = slides[cur], n = +sl.dataset.steps || 0;
    if (n && steps.get(sl) < n - 1) return setStep(sl, steps.get(sl) + 1);
    if (cur < N - 1) { const t = slides[cur + 1]; if (t.dataset.steps) setStep(t, 0); go(cur + 1); }
  };
  const prev = () => {
    const sl = slides[cur], n = +sl.dataset.steps || 0;
    if (n && steps.get(sl) > 0) return setStep(sl, steps.get(sl) - 1);
    if (cur > 0) { const t = slides[cur - 1]; if (t.dataset.steps) setStep(t, +t.dataset.steps - 1); go(cur - 1); }
  };
  const go = i => {
    cur = Math.max(0, Math.min(N - 1, i));
    slides.forEach((s, k) => s.classList.toggle('on', k === cur));
    document.getElementById('bar').style.width = ((cur + 1) / N * 100) + '%';
    document.getElementById('count').textContent = String(cur + 1).padStart(2, '0') + ' / ' + N;
    document.getElementById('notesTitle').textContent = (cur + 1) + ' · ' + (slides[cur].dataset.t || '');
    const n = slides[cur].querySelector('.note');
    document.getElementById('notesBody').innerHTML = n ? n.innerHTML : '<p>Sem notas.</p>';
    if (location.hash.split('.')[0] !== '#' + (cur + 1)) history.replaceState(null, '', '#' + (cur + 1));
  };
  const fromHash = () => {
    const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash); if (!m) return 0;
    const i = Math.max(0, Math.min(N - 1, +m[1] - 1)), sl = slides[i];
    if (sl.dataset.steps) setStep(sl, Math.max(0, Math.min(+sl.dataset.steps - 1, (+m[2] || 1) - 1)));
    return i;
  };
  addEventListener('hashchange', () => go(fromHash()));

  const toggleNotes = () => notes.classList.toggle('on');
  const toggleFs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  document.getElementById('notesBtn').onclick = toggleNotes;
  document.getElementById('fsBtn').onclick = toggleFs;

  addEventListener('keydown', e => {
    if (e.target.isContentEditable || e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(N - 1);
    else if (e.key === 'n' || e.key === 'N') toggleNotes();
    else if (e.key === 'f' || e.key === 'F') toggleFs();
  });
  stage.addEventListener('click', e => {
    if (e.target.closest('button,input,label,.slot,canvas,a')) return;
    const r = stage.getBoundingClientRect();
    e.clientX > r.left + r.width / 3 ? next() : prev();
  });

  /* Rede decorativa da capa */
  (() => {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const layers = [3, 5, 5, 2], pts = [];
    layers.forEach((n, li) => { for (let k = 0; k < n; k++) pts.push({ li, x: 420 + li * 140 + (rnd() - .5) * 24, y: 560 + (k - (n - 1) / 2) * 130 + (rnd() - .5) * 30 }); });
    const L = document.getElementById('net-lines'), G = document.getElementById('net-nodes');
    if (!L || !G) return;
    let h = '';
    pts.forEach(a => pts.forEach(b => { if (b.li === a.li + 1) h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke-opacity="${(.15 + rnd() * .45).toFixed(2)}"/>`; }));
    L.innerHTML = h;
    G.innerHTML = pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="${p.li === 3 ? 16 : 11}" fill="${p.li === 3 ? '#C4622D' : '#1A1A1A'}" stroke="#C4622D" stroke-width="2"/>`).join('');
  })();

  const $ = id => document.getElementById(id);
  const fmt = (v, d = 0) => v.toFixed(d).replace('.', ',');
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
