/* The Poincaré disc on the front page. The view is an isometry of the hyperbolic plane, w = (a z + b) / (conj(b) z + conj(a)),
   kept as the pair of complex numbers a and b. Dragging composes it with the translation that carries the grabbed point to
   the pointer, so every distance in the disc stays the same while the picture changes. Nothing here is data. */
(() => {
  const root = document.getElementById('disc'); if (!root) return;
  const { step, states: S } = JSON.parse(document.getElementById('lineage').textContent), n = S.length;
  const $ = (q) => root.querySelector(q), still = matchMedia('(prefers-reduced-motion: reduce)');
  const index = Object.fromEntries(S.map((s, i) => [s.id, i]));
  const { tanh, atanh, hypot, cos, sin, PI, min, max, abs } = Math;

  /* ---- complex numbers and isometries */
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], con = (p) => [p[0], -p[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const div = (p, q) => { const s = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / s, (p[1] * q[0] - p[0] * q[1]) / s]; };
  const act = (m, z) => div(add(mul(m.a, z), m.b), add(mul(con(m.b), z), con(m.a)));
  const after = (m, k) => { const a = add(mul(m.a, k.a), mul(m.b, con(k.b))), b = add(mul(m.a, k.b), mul(m.b, con(k.a))), s = Math.sqrt(a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2); return { a: [a[0] / s, a[1] / s], b: [b[0] / s, b[1] / s] }; };
  const shift = (p) => { const s = 1 / Math.sqrt(1 - p[0] ** 2 - p[1] ** 2); return { a: [s, 0], b: [p[0] * s, p[1] * s] }; };          // carries the centre to p
  const turn = (t) => ({ a: [cos(t / 2), sin(t / 2)], b: [0, 0] });
  const back = (m) => ({ a: con(m.a), b: [-m.b[0], -m.b[1]] });
  const gap = (p, q) => 2 * atanh(min(hypot(...act(shift([-p[0], -p[1]]), q)), 1 - 1e-12));                                              // hyperbolic distance
  /** The points of the shortest line from p to q. */
  const geodesic = (p, q, k) => { const v = act(shift([-p[0], -p[1]]), q), r = hypot(...v), d = atanh(min(r, 1 - 1e-12)), m = shift(p); return Array.from({ length: k + 1 }, (_, i) => act(m, r ? [v[0] / r * tanh(d * i / k), v[1] / r * tanh(d * i / k)] : [0, 0])); };

  /* ---- the cells: random points around each state, equally far from it in both drawings */
  let seed = 20260626; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const cells = S.flatMap((s, i) => Array.from({ length: 32 }, () => {
    const r = 0.3 * Math.sqrt(-2 * Math.log(1 - rnd() * 0.985)), t = 2 * PI * rnd();
    return { i, branch: s.branch, flat: [s.flat[0] + r * cos(t), s.flat[1] + r * sin(t)], disc: act(shift(s.disc), [tanh(r * step / 2) * cos(t), tanh(r * step / 2) * sin(t)]) };
  }));
  const branches = [...new Set(S.map((s) => s.branch))], byBranch = branches.map((b) => [b, cells.filter((c) => c.branch === b)]);
  const edges = S.flatMap((s, i) => (s.up < 0 ? [] : [{ from: s.up, to: i, branch: s.branch, disc: geodesic(S[s.up].disc, s.disc, 9) }]));
  const ends = S.map((_, i) => !S.some((s) => s.up === i));                                                   // the mature cells, at the tips of the tree
  const line = (i) => { const l = [i]; while (S[i].up >= 0) l.push(i = S[i].up); return l; };
  const route = (i, j) => { const a = line(i), b = line(j), meet = a.find((x) => b.includes(x)); return new Set([...a.slice(0, a.indexOf(meet)), ...b.slice(0, b.indexOf(meet))]); };   // edges, named by their lower end

  /* ---- what is shown */
  const start = { from: index[root.dataset.from], to: index[root.dataset.to] };
  let view = shift([0, 0]), from = start.from, to = start.to, hover = -1, grown = still.matches ? 1 : 0, ink = {}, sides = { disc: {}, flat: {} };
  const disc = { canvas: $('.d-disc canvas') }, flat = { canvas: $('.d-flat canvas') };
  const colours = () => { const c = getComputedStyle(root); for (const k of ['ink', 'paper', 'panel', 'plate', 'line', 'strong', 'soft', 'code', 'choice', 'metric', 'data', 'method', 'sim']) ink[k] = c.getPropertyValue('--' + k).trim(); };
  const tone = JSON.parse(root.dataset.tones);
  function size(p) {
    const w = p.canvas.clientWidth, h = p.canvas.clientHeight, d = min(devicePixelRatio || 1, 2);
    if (p.w !== w || p.h !== h || p.d !== d) { Object.assign(p, { w, h, d }); p.canvas.width = w * d; p.canvas.height = h * d; }
    const c = p.c = p.canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c;
  }
  const grow = (z) => { if (grown === 1) return z; const r = hypot(...z); return r ? [z[0] / r * tanh(grown * atanh(r)), z[1] / r * tanh(grown * atanh(r))] : z; };

  const path = (c, pts, X, Y) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); };
  /** Names, most important first; each takes the first free side, and keeps the side it had. A name without room is left out. */
  function names(c, list, width, room, memory) {
    const taken = [], free = (b) => room(b) && !taken.some((t) => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
    c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = ink.paper;
    for (const { i, x, y, r, big } of list) {
      c.font = `${big ? 700 : 400} ${big ? 15 : 14}px Atkinson, system-ui, sans-serif`;
      const w = c.measureText(S[i].short).width, h = 15, o = r + 5, sides = { e: [x + o, y], w: [x - o - w, y], n: [x - w / 2, y - o - 7], s: [x - w / 2, y + o + 8] };
      const order = [...new Set([memory[i], ...(x < width * 0.5 ? ['w', 'e'] : ['e', 'w']), 'n', 's'].filter(Boolean))];
      const side = order.find((k) => free([sides[k][0] - 2, sides[k][1] - h / 2, sides[k][0] + w + 2, sides[k][1] + h / 2])) || (big && (x < width * 0.5 ? 'e' : 'w'));
      if (!side) { delete memory[i]; continue; }
      memory[i] = side; const [a, b] = sides[side]; taken.push([a - 3, b - h / 2, a + w + 3, b + h / 2]);
      c.lineWidth = 4.5; c.globalAlpha = 0.88; c.strokeText(S[i].short, a, b); c.globalAlpha = 1; c.fillStyle = ink.ink; c.fillText(S[i].short, a, b);
    }
  }
  const pins = (c, list) => list.forEach(([x, y, r, col]) => { c.beginPath(); c.arc(x, y, r + 4.5, 0, 7); c.fillStyle = ink.paper; c.fill(); c.beginPath(); c.arc(x, y, r + 2.5, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = ink.ink; c.stroke(); });

  const ring = (c, p, r) => { c.beginPath(); c.arc(...p, r, 0, 7); c.setLineDash([3.5, 3.5]); c.strokeStyle = ink.ink; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]); };                // the state at the centre, in both drawings

  function drawDisc(way) {
    const c = size(disc), R = disc.R = min(disc.w, disc.h) / 2 - 3, ox = disc.w / 2, oy = disc.h / 2, X = (z) => ox + z[0] * R, Y = (z) => oy + z[1] * R;
    c.beginPath(); c.arc(ox, oy, R, 0, 7); c.fillStyle = ink.paper; c.fill();
    c.save(); c.clip();
    const o = act(view, [0, 0]), q = o[0] ** 2 + o[1] ** 2; c.strokeStyle = ink.line; c.lineWidth = 1;                                          // circles of equal distance from the stem cell
    for (let k = 1; k <= 7; k++) { const t = tanh(k * step * grown / 2), s = 1 - q * t * t; c.beginPath(); c.arc(X([o[0] * (1 - t * t) / s, 0]), Y([0, o[1] * (1 - t * t) / s]), t * (1 - q) / s * R, 0, 7); c.stroke(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    const at = S.map((s) => act(view, grow(s.disc))), f = at.map((z) => 1 - z[0] ** 2 - z[1] ** 2), near = f.reduce((m, v, i) => (v > f[m] ? i : m), 0); disc.at = at.map((z) => [X(z), Y(z)]); disc.f = f;
    const E = edges.map((e) => e.disc.map((z) => act(view, grow(z))));
    c.strokeStyle = ink.ink; c.globalAlpha = 0.2; c.lineWidth = 7; edges.forEach((e, k) => { if (way.has(e.to)) { path(c, E[k], X, Y); c.stroke(); } }); c.globalAlpha = 1;
    c.strokeStyle = ink.strong; c.lineWidth = 1.4; E.forEach((p) => { path(c, p, X, Y); c.stroke(); });
    c.globalAlpha = 0.78;
    for (const [b, list] of byBranch) { c.fillStyle = ink[tone[b]]; c.beginPath(); for (const p of list) { const z = act(view, grow(p.disc)), r = max(0.55, R * 0.0148 * (1 - z[0] ** 2 - z[1] ** 2)), x = X(z), y = Y(z); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
    c.globalAlpha = 1;
    const dot = (i) => max(1.1, R * 0.0135 * f[i]);
    S.forEach((s, i) => { if (f[i] < 0.02) return; c.beginPath(); c.arc(X(at[i]), Y(at[i]), dot(i) + 1.4 * min(1, f[i] * 4), 0, 7); c.fillStyle = ink.paper; c.fill(); c.beginPath(); c.arc(X(at[i]), Y(at[i]), dot(i), 0, 7); c.fillStyle = ink.ink; c.fill(); });
    if (from !== to && grown === 1) { path(c, geodesic(at[from], at[to], 40), X, Y); c.strokeStyle = ink.paper; c.lineWidth = 6; c.stroke(); c.strokeStyle = ink.ink; c.lineWidth = 2.6; c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(ox, oy, R, 0, 7); c.strokeStyle = ink.ink; c.lineWidth = 1.6; c.stroke();
    if (grown === 1) { ring(c, disc.at[near], 17); pins(c, [from, to].map((i) => [...disc.at[i], dot(i), ink[tone[S[i].branch]]])); }
    const rank = (i) => (i === hover ? -9 : i === from || i === to ? -8 : S[i].depth - 5 * f[i]), order = [...S.keys()].filter((i) => f[i] > (ends[i] ? 0.035 : 0.53) || rank(i) < -7).sort((a, b) => rank(a) - rank(b)).slice(0, max(9, Math.round(R / 11)));
    if (grown > 0.95) names(c, order.map((i) => ({ i, x: disc.at[i][0], y: disc.at[i][1], r: i === near ? 16 : dot(i) + (i === from || i === to ? 5 : 1), big: i === from || i === to || i === hover })), disc.w, (b) => [[0, 1], [2, 1], [0, 3], [2, 3]].every(([p, q]) => hypot(b[p] - ox, b[q] - oy) < R - 3), sides.disc);
    return near;
  }

  function drawFlat(way, near) {
    const c = size(flat), xs = S.map((s) => s.flat[0]), ys = S.map((s) => s.flat[1]), l = min(...xs) - 0.75, r = max(...xs) + 0.75, t = min(...ys) - 0.75, b = max(...ys) + 0.75;
    const k = min(flat.w / (r - l), flat.h / (b - t)), ox = flat.w / 2 - (l + r) / 2 * k, oy = flat.h / 2 - (t + b) / 2 * k, X = (z) => ox + z[0] * grown * k, Y = (z) => oy + z[1] * grown * k;
    c.fillStyle = ink.paper; c.fillRect(0, 0, flat.w, flat.h); flat.k = k;
    c.strokeStyle = ink.line; c.lineWidth = 1; for (let q = 1; q <= 12; q++) { c.beginPath(); c.arc(ox, oy, q * k * grown, 0, 7); c.stroke(); }
    c.lineCap = 'round'; flat.at = S.map((s) => [X(s.flat), Y(s.flat)]); const seg = (e) => [S[e.from].flat, S[e.to].flat];
    c.strokeStyle = ink.ink; c.globalAlpha = 0.2; c.lineWidth = 6; edges.forEach((e) => { if (way.has(e.to)) { path(c, seg(e), X, Y); c.stroke(); } }); c.globalAlpha = 1;
    c.strokeStyle = ink.strong; c.lineWidth = 1.2; edges.forEach((e) => { path(c, seg(e), X, Y); c.stroke(); });
    c.globalAlpha = 0.78; for (const [br, list] of byBranch) { c.fillStyle = ink[tone[br]]; c.beginPath(); for (const p of list) { const x = X(p.flat), y = Y(p.flat); c.moveTo(x + 2, y); c.arc(x, y, 2, 0, 7); } c.fill(); } c.globalAlpha = 1;
    flat.at.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fillStyle = ink.paper; c.fill(); c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fillStyle = ink.ink; c.fill(); });
    if (from !== to && grown === 1) { path(c, [S[from].flat, S[to].flat], X, Y); c.strokeStyle = ink.paper; c.lineWidth = 6; c.stroke(); c.strokeStyle = ink.ink; c.lineWidth = 2.6; c.stroke(); }
    if (grown === 1) { ring(c, flat.at[near], 13); pins(c, [from, to].map((i) => [...flat.at[i], 2, ink[tone[S[i].branch]]])); }
    const order = [...new Set([hover, from, to, near, 0])].filter((i) => i >= 0);
    if (grown > 0.95) names(c, order.map((i) => ({ i, x: flat.at[i][0], y: flat.at[i][1], r: i === near ? 13 : i === from || i === to ? 6 : 3, big: i === from || i === to || i === hover })), flat.w, (b) => b[0] > 4 && b[1] > 2 && b[2] < flat.w - 4 && b[3] < flat.h - 2, sides.flat);
  }

  let due = 0; const draw = () => { due = 0; const way = route(from, to), near = drawDisc(way); drawFlat(way, near); mark(near); };
  const redraw = () => { due ||= requestAnimationFrame(draw); };

  /* ---- the panel of distances and the buttons */
  const say = $('[aria-live]'), bars = root.querySelectorAll('[data-bar]'), buttons = root.querySelectorAll('[data-go]'), lists = { from: $('#d-from'), to: $('#d-to') };
  function measure() {
    const a = S[from], b = S[to], v = { tree: route(from, to).size, disc: gap(a.disc, b.disc) / step, flat: hypot(a.flat[0] - b.flat[0], a.flat[1] - b.flat[1]) };
    bars.forEach((e) => { const x = v[e.dataset.bar]; e.querySelector('i').style.width = `${x / 12 * 100}%`; e.querySelector('b').textContent = e.dataset.bar === 'tree' ? x : x.toFixed(1); });
    lists.from.value = a.id; lists.to.value = b.id;
  }
  let shown = -1; function mark(near) { if (near === shown) return; shown = near; const b = S[near].branch; buttons.forEach((e) => e.setAttribute('aria-pressed', String(S[index[e.dataset.go]].branch === b))); }

  /* ---- moving */
  let run = 0; const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  /** Glides to a view: straight along the line that brings the point to the centre, turning on the way into the wanted position. */
  function glide(goal, point) {
    cancelAnimationFrame(run); const first = view, z = act(first, point), r = hypot(...z), d = atanh(min(r, 1 - 1e-12)), u = r ? [z[0] / r, z[1] / r] : [0, 0];
    const rest = after(goal, back(after(shift([-z[0], -z[1]]), first))); let t = 2 * Math.atan2(rest.a[1], rest.a[0]); t = ((t + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
    if (still.matches || (r < 1e-6 && abs(t) < 1e-6)) { view = goal; redraw(); return; }
    const ms = 420 + 330 * min(3, d), t0 = performance.now();
    const frame = (now) => { const k = max(0, min(1, (now - t0) / ms)), e = ease(k), s = tanh(e * d); view = k === 1 ? goal : after(turn(t * e), after(shift([-u[0] * s, -u[1] * s]), first)); draw(); if (k < 1) run = requestAnimationFrame(frame); };
    run = requestAnimationFrame(frame);
  }
  const centre = (i) => { const p = S[i].disc; glide(shift([-p[0], -p[1]]), p); say.textContent = `${S[i].name} is at the centre of the disc.`; };
  const pick = (i, end) => { if (end) { if (end === 'from') from = i; else to = i; } else if (i !== to) { from = to; to = i; } measure(); centre(i); };
  const home = () => { from = start.from; to = start.to; measure(); centre(index.hsc); };

  const inside = (p, e) => { const b = p.canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const nearest = (p, [x, y], reach) => { let best = -1, d = reach; p.at?.forEach(([a, b], i) => { const q = hypot(a - x, b - y); if (q < d && (!p.f || p.f[i] > 0.012)) { d = q; best = i; } }); return best; };
  const toDisc = ([x, y]) => { const z = [(x - disc.w / 2) / disc.R, (y - disc.h / 2) / disc.R], r = hypot(...z); return r > 0.95 ? [z[0] / r * 0.95, z[1] / r * 0.95] : z; };
  let grab = null;
  disc.canvas.addEventListener('pointerdown', (e) => { if (e.button) return; cancelAnimationFrame(run); grown = 1; const p = inside(disc, e); if (hypot(p[0] - disc.w / 2, p[1] - disc.h / 2) > disc.R) return; grab = { p, z: toDisc(p), moved: false }; disc.canvas.setPointerCapture(e.pointerId); });
  disc.canvas.addEventListener('pointermove', (e) => {
    const p = inside(disc, e);
    if (!grab) { const h = nearest(disc, p, 16); if (h !== hover) { hover = h; disc.canvas.style.cursor = h < 0 ? '' : 'pointer'; redraw(); } return; }
    if (!grab.moved && hypot(p[0] - grab.p[0], p[1] - grab.p[1]) < 5) return;
    if (!grab.moved) { grab.moved = true; hover = -1; disc.canvas.classList.add('is-held'); }
    const s = grab.z, g = toDisc(p), c = mul(g, s), d = [g[0] - s[0], g[1] - s[1]], k = 1 / (1 - c[0] ** 2 - c[1] ** 2), m = add(d, mul(c, con(d)));   // the translation with s -> g
    view = after(shift([m[0] * k, m[1] * k]), view); grab.z = g; redraw();
  });
  const drop = (e) => { if (!grab) return; const g = grab; grab = null; disc.canvas.classList.remove('is-held'); if (g.moved || e.type === 'pointercancel') return; const i = nearest(disc, g.p, e.pointerType === 'mouse' ? 16 : 26); if (i >= 0) pick(i); else { const z = act(back(view), g.z); glide(after(shift([-g.z[0], -g.z[1]]), view), z); } };
  disc.canvas.addEventListener('pointerup', drop); disc.canvas.addEventListener('pointercancel', drop);
  flat.canvas.addEventListener('pointermove', (e) => { const h = nearest(flat, inside(flat, e), 14); if (h !== hover) { hover = h; flat.canvas.style.cursor = h < 0 ? '' : 'pointer'; redraw(); } });
  flat.canvas.addEventListener('click', (e) => { const i = nearest(flat, inside(flat, e), 24); if (i >= 0) pick(i); });
  for (const p of [disc, flat]) p.canvas.addEventListener('pointerleave', () => { if (hover >= 0 && !grab) { hover = -1; redraw(); } });
  disc.canvas.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); cancelAnimationFrame(run); view = after(shift([d[0] * 0.11, d[1] * 0.11]), view); redraw(); } else if (e.key === 'Home') { e.preventDefault(); home(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(shown); }
  });
  buttons.forEach((b) => b.addEventListener('click', () => centre(index[b.dataset.go])));
  $('[data-reset]').addEventListener('click', home);
  for (const end of ['from', 'to']) lists[end].addEventListener('change', () => pick(index[lists[end].value], end));

  /* ---- first picture, changes of size and of light and dark */
  colours(); measure(); root.classList.add('is-live');
  new ResizeObserver(redraw).observe(root); const again = () => { colours(); redraw(); };
  addEventListener('zf-theme', again); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', again); document.fonts?.ready.then(redraw);
  if (!still.matches) { const t0 = performance.now(); const open = (now) => { if (grown === 1) return; const k = max(0, min(1, (now - t0) / 900)); grown = k === 1 ? 1 : 1 - (1 - k) ** 3; draw(); if (k < 1) requestAnimationFrame(open); }; requestAnimationFrame(open); }
  addEventListener('visibilitychange', () => { if (grown < 1) { grown = 1; redraw(); } });
})();
