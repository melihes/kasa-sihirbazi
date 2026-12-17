/* Kasa sihirbazı — 3B kasa görünümü. Kitaplık kullanmaz; kutu ve disklerden oluşan sahneyi 2B tuvale izdüşürür.
   Ölçüler mm. x: ön → arka, y: alt → üst, z: sol (cam panel) → sağ (anakart tepsisi). */
(function (g) {
  const MB = { E: [305, 277], A: [305, 244], M: [244, 244], I: [170, 170] };   // anakart [yükseklik, derinlik]
  const COL = { case: '#8b98ad', mobo: '#2f6b4f', cpu: '#c9ced8', cool: '#b9c2cf', ram: '#e0563f', gpu: '#56c7f2', psu: '#f5c04a', sto: '#b48cff', fan: '#56c7f2' };
  const NAME = { case: 'Kasa', mobo: 'Anakart', cpu: 'İşlemci', cool: 'Soğutucu', ram: 'Bellek', gpu: 'Ekran kartı', psu: 'Güç kaynağı', sto: 'Depolama', fan: 'Kasa fanları' };
  const ORDER = ['mobo', 'cpu', 'ram', 'sto', 'cool', 'psu', 'gpu', 'fan'];

  /* Seçilen parçalardan sahne üretir */
  function scene(sel) {
    const cs = sel.case, mobo = sel.mobo, gpu = sel.gpu, cool = sel.cool, psu = sel.psu, ram = sel.ram, sto = sel.sto, cpu = sel.cpu;
    const type = cs ? cs.type : 'M', form = mobo ? mobo.form : cs ? (cs.fits.includes('A') ? 'A' : cs.fits[cs.fits.length - 1]) : 'A';
    const mh = MB[form][0], md = MB[form][1], itx = type === 'I';
    const shroud = itx ? 0 : 100;
    const gLen = gpu ? gpu.len : 0, cH = cool && cool.air && !cool.box ? cool.height : 0;
    const D = Math.max({ F: 500, M: 450, U: 400, I: 360 }[type], (cs ? cs.gpuMax : gLen) + 62, md + 120);
    const H = Math.max({ F: 520, M: 465, U: 390, I: 300 }[type], mh + shroud + 45);
    const W = Math.max({ F: 235, M: 220, U: 210, I: 185 }[type], (cs ? cs.coolMax : cH) + 52);
    const P = [], zB = W - 29, top = H - 25, rear = D - 22;
    const box = (k, x, y, z, w, h, d, c, o) => P.push(Object.assign({ t: 'box', k, x, y, z, w, h, d, c: c || COL[k] }, o));
    const disc = (k, x, y, z, r, ax, c, o) => P.push(Object.assign({ t: 'disc', k, x, y, z, r, ax, c: c || COL.fan }, o));
    /* kasa gövdesi */
    P.push({ t: 'case', k: 'case', D, H, W, shroud, look: cs ? cs.look : 'm', ghost: !cs });
    /* anakart */
    const mx = rear - md, my = top - mh;
    if (mobo || cpu || gpu || ram || cool) box('mobo', mx, my, zB, md, mh, 4, mobo ? COL.mobo : '#27313f', { ghost: !mobo });
    const cx = rear - (form === 'I' ? 85 : 105), cy = top - (form === 'I' ? 70 : 80);
    if (cpu) box('cpu', cx - 22, cy - 22, zB - 6, 44, 44, 6, COL.cpu);
    /* bellek */
    if (ram) for (let i = 0; i < Math.min(4, ram.n); i++) { const rx = cx - 52 - i * 9; box('ram', rx, cy - 66, zB - 42, 6, 133, 42, '#2a2f3a'); box('ram', rx, cy - 66, zB - 48, 6, 133, 6, ram.rgb ? '#ff5d9e' : COL.ram); }
    /* ekran kartı */
    const gy = top - (form === 'I' ? 148 : form === 'M' ? 100 : 105);
    let gInfo = null;
    if (gpu) {
      const th = Math.max(18, gpu.slots * 20.3), eh = gpu.ep && gpu.ep.h ? gpu.ep.h : gpu.fans >= 3 ? 130 : 118, gx = rear - gpu.len;
      box('gpu', gx, gy - th, zB - eh, gpu.len, th, eh, '#1c2533', { edge: COL.gpu });
      box('gpu', gx, gy - 3, zB - eh, gpu.len, 3, eh, gpu.ep && gpu.ep.bp === false ? '#2f6b4f' : '#39465a');
      const n = gpu.fans, r = Math.min(eh / 2 - 6, gpu.len / n / 2 - 5);
      for (let i = 0; i < n; i++) disc('gpu', gx + gpu.len / n * (i + .5), gy - th - 0.5, zB - eh / 2, r, 'y', COL.gpu, { dir: -1 });
      box('gpu', rear, gy - th, zB - eh - 4, 2, th, eh + 8, '#9aa6b8');
      gInfo = { front: gx, th };
    }
    /* soğutucu */
    if (cool) {
      if (cool.box) { box('cool', cx - 46, cy - 46, zB - 46, 92, 92, 40, '#aab4c2'); disc('cool', cx, cy, zB - 47, 42, 'z', '#8fa0b5', { dir: -1 }); }
      else if (cool.air) {
        const tw = cool.fans > 1 ? 2 : 1, fw = tw > 1 ? 62 : 72, h = cool.height;
        for (let t = 0; t < tw; t++) box('cool', cx - (tw * fw + (tw - 1) * 28) / 2 + t * (fw + 28), cy - 62, zB - h, fw, 124, h - 8, COL.cool, { fins: 1 });
        for (let f = 0; f < Math.min(3, cool.fans); f++) { const fx = tw > 1 ? cx - (tw * fw + 28) / 2 + fw + 14 + (f === 1 ? -fw - 28 : f === 2 ? fw + 28 : 0) : cx - fw / 2 - 13 + (f ? fw + 26 : 0); box('cool', fx - 12, cy - 60, zB - h + 4, 24, 120, 120, '#151b26', { edge: cool.rgb ? '#ff5d9e' : '#6b788f' }); }
      } else {
        box('cool', cx - 36, cy - 36, zB - 52, 72, 72, 46, '#222b3a', { edge: '#ff8a3d' });
        const L = cool.rad + 37, wR = cool.rad % 140 === 0 ? 140 : 120, n = cool.fans, topFit = L <= D - 70 && !itx;
        if (topFit) { const rx = Math.max(30, D - 50 - L), rz = Math.max(4, W - 60 - wR); box('cool', rx, H - 12 - 27, rz, L, 27, wR, '#2b3545', { fins: 1 }); for (let i = 0; i < n; i++) { box('cool', rx + L / n * i + 3, H - 12 - 52, rz, L / n - 6, 25, wR, '#151b26', { edge: cool.rgb ? '#ff5d9e' : '#6b788f' }); disc('cool', rx + L / n * (i + .5), H - 12 - 52.5, rz + wR / 2, wR / 2 - 6, 'y', cool.rgb ? '#ff5d9e' : COL.fan, { dir: -1 }); }
          P.push({ t: 'line', k: 'cool', a: [cx - 20, cy + 36, zB - 40], b: [rx + L - 30, H - 40, rz + wR / 2], c: '#4a5568', w: 7 }); P.push({ t: 'line', k: 'cool', a: [cx + 10, cy + 36, zB - 40], b: [rx + L - 60, H - 40, rz + wR / 2], c: '#4a5568', w: 7 }); }
        else { const ry = shroud + 15, rz = Math.max(4, (W - wR) / 2 - 10); box('cool', 14, ry, rz, 27, Math.min(L, H - ry - 15), wR, '#2b3545', { fins: 1 }); for (let i = 0; i < n; i++) disc('cool', 42, ry + Math.min(L, H - ry - 15) / n * (i + .5), rz + wR / 2, wR / 2 - 6, 'x', cool.rgb ? '#ff5d9e' : COL.fan);
          P.push({ t: 'line', k: 'cool', a: [cx - 36, cy - 10, zB - 40], b: [44, ry + 60, rz + wR / 2], c: '#4a5568', w: 7 }); P.push({ t: 'line', k: 'cool', a: [cx - 36, cy + 14, zB - 40], b: [44, ry + 90, rz + wR / 2], c: '#4a5568', w: 7 }); }
      }
    }
    /* depolama */
    if (sto) { if (sto.nvme) box('sto', cx - 45, gy + 16, zB - 4, 80, 22, 4, COL.sto); else box('sto', 60, itx ? 8 : shroud + 6, W - 140, sto.type === 'H' ? 147 : 100, sto.type === 'H' ? 26 : 8, sto.type === 'H' ? 102 : 70, COL.sto); }
    /* güç kaynağı */
    if (psu) { const s = psu.form === 'S', pd = s ? 125 : 160, ph = s ? 64 : 86, pw = s ? 100 : 150; box('psu', rear - pd + 10, 8, Math.max(4, zB - pw), pd, ph, pw, '#20262f', { edge: COL.psu }); disc('psu', rear - pd / 2 + 10, 7.5, Math.max(4, zB - pw) + pw / 2, Math.min(pw, pd) / 2 - 12, 'y', COL.psu, { dir: -1 }); }
    /* kasa fanları */
    if (cs && cs.fans) { const nf = Math.min(3, Math.max(0, cs.fans - 1)), frontBusy = cool && !cool.air && !cool.box && !(cool.rad + 37 <= D - 70 && !itx); if (!frontBusy) for (let i = 0; i < nf; i++) disc('fan', 12, shroud + 75 + i * 125, W / 2 - 8, 56, 'x', COL.fan); disc('fan', D - 12, Math.min(H - 75, cy), W / 2 - 8, 56, 'x', COL.fan); }
    const notes = [];
    if (cs && gpu) notes.push([cs.gpuMax - gpu.len, `Ekran kartının önünde ${cs.gpuMax - gpu.len} mm pay kalıyor (kart ${gpu.len} mm, kasa en çok ${cs.gpuMax} mm).`]);
    if (cs && cool && cool.air && !cool.box) notes.push([cs.coolMax - cool.height, `Soğutucu ile yan panel arasında ${cs.coolMax - cool.height} mm pay kalıyor (soğutucu ${cool.height} mm, kasa en çok ${cs.coolMax} mm).`]);
    if (cs && cool && !cool.air && !cool.box) notes.push([cs.rads.includes(cool.rad) ? 20 : -1, cs.rads.includes(cool.rad) ? `${cool.rad} mm radyatör ${cool.rad + 37 <= D - 70 && !itx ? 'üstte' : 'önde'} gösterildi; kasa bu boyu destekliyor.` : `Kasa ${cool.rad} mm radyatörü desteklemiyor.`]);
    if (gpu && gpu.slots >= 3) notes.push([5, `Kart ${gpu.slots} slot kalınlığında; altındaki genişleme yuvalarını kapatır.`]);
    return { P, D, H, W, notes, keys: ORDER.filter(k => P.some(p => p.k === k)), exact: !!cs };
  }

  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const shade = (c, k) => { const [r, gg, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(gg * k)},${Math.round(b * k)})`; };

  function draw(cv, sc, st) {
    const dpr = Math.min(2, g.devicePixelRatio || 1), cw = cv.clientWidth || cv.width, ch = cv.clientHeight || cv.height;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, cw, ch);
    const { D, H, W } = sc, cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch), F = 1500;
    const S = Math.min(cw / (D * 1.25), ch / (H * 1.3)) * st.zoom;
    const tr = (px, py, pz) => { const X = px - D / 2, Y = py - H / 2, Z = pz - W / 2, x1 = X * cy - Z * sy, z1 = X * sy + Z * cy, y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp, k = F / (F + z2); return [cw / 2 + x1 * S * k, ch / 2 - y1 * S * k, z2]; };
    const faces = [];
    const quad = (pts, col, o) => { const t = pts.map(p => tr(p[0], p[1], p[2])), ax = t[1][0] - t[0][0], ay = t[1][1] - t[0][1], bx = t[2][0] - t[0][0], by = t[2][1] - t[0][1], crs = ax * by - ay * bx; faces.push(Object.assign({ t, z: (t[0][2] + t[1][2] + t[2][2] + t[3][2]) / 4, col, crs }, o)); };
    const addBox = (p, o) => {
      const { x: a, y: b, z: c, w, h, d } = p, v = [[a, b, c], [a + w, b, c], [a + w, b + h, c], [a, b + h, c], [a, b, c + d], [a + w, b, c + d], [a + w, b + h, c + d], [a, b + h, c + d]];
      [[0, 3, 2, 1, .95], [4, 5, 6, 7, .55], [0, 4, 7, 3, .75], [1, 2, 6, 5, .7], [3, 7, 6, 2, 1.12], [0, 1, 5, 4, .5]].forEach(f => quad([v[f[0]], v[f[1]], v[f[2]], v[f[3]]], shade(p.c, Math.min(1.25, f[4])), Object.assign({ cull: 1, edge: p.edge, fins: p.fins && f[4] !== 1.12 && f[4] !== .5, ghost: p.ghost }, o)));
    };
    const prog = k => { if (st.t == null) return 1; const i = ORDER.indexOf(k); return i < 0 ? 1 : Math.max(0, Math.min(1, st.t - i)); };
    const ease = p => 1 - Math.pow(1 - p, 3);
    for (const p of sc.P) {
      if (p.t === 'case') continue;
      const pr = prog(p.k); if (pr <= 0) continue; const off = -(1 - ease(pr)) * 320, o = { a: pr, hot: st.hot === p.k };
      if (p.t === 'box') addBox(Object.assign({}, p, { z: p.z + off }), o);
      else if (p.t === 'disc') { const n = 22, pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, u = Math.cos(a) * p.r, w = Math.sin(a) * p.r; pts.push(p.ax === 'y' ? [p.x + u, p.y, p.z + off + w] : p.ax === 'x' ? [p.x, p.y + u, p.z + off + w] : [p.x + u, p.y + w, p.z + off]); } if (p.dir) { const nx = p.ax === 'x' ? p.dir : 0, ny = p.ax === 'y' ? p.dir : 0, nz = p.ax === 'z' ? p.dir : 0, z1 = nx * sy + nz * cy, z2 = ny * sp + z1 * cp; if (z2 > 0.02) continue; } const t = pts.map(q => tr(q[0], q[1], q[2])), c = tr(p.x, p.y, p.z + off); faces.push({ t, z: c[2] - 1, col: '#0c1016', disc: p.c, ctr: c, a: pr, r: p.r }); }
      else if (p.t === 'line') { const a = tr(p.a[0], p.a[1], p.a[2] + off), b = tr(p.b[0], p.b[1], p.b[2] + off); faces.push({ line: [a, b], z: (a[2] + b[2]) / 2, col: p.c, w: p.w * S, a: pr }); }
    }
    /* kasa: zemin, tepsi ve arka duvar önce; çerçeve en son */
    const C = sc.P[0], rect = (pts, fill, stroke, a) => { const t = pts.map(p => tr(p[0], p[1], p[2])); x.globalAlpha = a == null ? 1 : a; x.beginPath(); t.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.2; x.stroke(); } x.globalAlpha = 1; };
    const gh = C.ghost ? .45 : 1;
    rect([[0, 0, 0], [D, 0, 0], [D, 0, W], [0, 0, W]], '#141a24', '#3b475c', gh);
    rect([[0, 0, W], [D, 0, W], [D, H, W], [0, H, W]], '#1a212d', '#3b475c', gh * .95);
    rect([[D, 0, 0], [D, 0, W], [D, H, W], [D, H, 0]], '#171d28', '#3b475c', gh * .8);
    faces.sort((a, b) => b.z - a.z);
    for (const f of faces) {
      x.globalAlpha = f.a == null ? 1 : f.a;
      if (f.line) { x.strokeStyle = f.col; x.lineWidth = Math.max(1.5, f.w); x.lineCap = 'round'; x.beginPath(); x.moveTo(f.line[0][0], f.line[0][1]); x.lineTo(f.line[1][0], f.line[1][1]); x.stroke(); continue; }
      if (f.cull && f.crs <= 0) continue;
      x.beginPath(); f.t.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath();
      if (f.ghost) x.globalAlpha *= .5;
      x.fillStyle = f.col; x.fill();
      if (f.disc) { x.strokeStyle = f.disc; x.lineWidth = 1.6; x.stroke(); x.fillStyle = f.disc; x.beginPath(); const hub = f.t.map(q => [f.ctr[0] + (q[0] - f.ctr[0]) * .26, f.ctr[1] + (q[1] - f.ctr[1]) * .26]); hub.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.fill(); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < f.t.length; i += 3) { x.moveTo(hub[i][0], hub[i][1]); x.lineTo(f.t[(i + 2) % f.t.length][0], f.t[(i + 2) % f.t.length][1]); } x.stroke(); continue; }
      if (f.fins) { x.save(); x.clip(); x.strokeStyle = 'rgba(20,26,36,.55)'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < 12; i++) { const k = i / 12, a = [f.t[0][0] + (f.t[3][0] - f.t[0][0]) * k, f.t[0][1] + (f.t[3][1] - f.t[0][1]) * k], b = [f.t[1][0] + (f.t[2][0] - f.t[1][0]) * k, f.t[1][1] + (f.t[2][1] - f.t[1][1]) * k]; x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); } x.stroke(); x.restore(); }
      x.strokeStyle = f.hot ? '#ffffff' : f.edge || 'rgba(10,14,20,.55)'; x.lineWidth = f.hot ? 1.8 : f.edge ? 1.1 : .7; x.stroke();
    }
    x.globalAlpha = 1;
    /* güç kaynağı örtüsü, ön panel ve cam */
    if (C.shroud) { rect([[0, C.shroud, 0], [D, C.shroud, 0], [D, C.shroud, W], [0, C.shroud, W]], '#222b3a', '#3b475c', .28 * gh); rect([[0, 0, 0], [D, 0, 0], [D, C.shroud, 0], [0, C.shroud, 0]], '#222b3a', '#3b475c', .22 * gh); }
    rect([[0, 0, 0], [0, 0, W], [0, H, W], [0, H, 0]], C.look === 'g' ? '#5aa9ff' : C.look === 'w' ? '#b98352' : '#8b98ad', '#5d6a80', (C.look === 'm' ? .1 : .16) * gh);
    rect([[0, H, 0], [D, H, 0], [D, H, W], [0, H, W]], null, '#5d6a80', .9 * gh);
    rect([[0, 0, 0], [D, 0, 0], [D, H, 0], [0, H, 0]], '#9fd3ff', '#6b7a92', .05 * gh);
    rect([[0, 0, 0], [D, 0, 0], [D, H, 0], [0, H, 0]], null, C.ghost ? '#55627a' : '#8b98ad', gh);
  }

  /* Etkileşimli görünüm kurar; { set(sel), play(), view(name), hot(key) } döndürür */
  function mount(cv, sel, opt) {
    opt = opt || {}; let sc = scene(sel), raf = 0;
    const st = { yaw: opt.yaw == null ? -0.55 : opt.yaw, pitch: opt.pitch == null ? -0.32 : opt.pitch, zoom: opt.zoom || 1, t: null, hot: null };
    const paint = () => draw(cv, sc, st);
    if (!opt.fixed) {
      let drag = null;
      cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, st.yaw, st.pitch]; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', e => { if (!drag) return; st.yaw = drag[2] + (e.clientX - drag[0]) * 0.01; st.pitch = Math.max(-1.3, Math.min(1.3, drag[3] - (e.clientY - drag[1]) * 0.01)); paint(); });
      const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', e => { e.preventDefault(); st.zoom = Math.max(.5, Math.min(2.6, st.zoom * (e.deltaY < 0 ? 1.1 : .9))); paint(); }, { passive: false });
    }
    paint();
    return {
      set(s) { sc = scene(s); paint(); },
      hot(k) { st.hot = k; paint(); },
      view(n) { const V = { yan: [0, 0], on: [-1.5708, 0], capraz: [-0.55, -0.32], ust: [0, -1.25], arka: [2.6, -0.25] }[n]; if (V) { st.yaw = V[0]; st.pitch = V[1]; st.zoom = 1; paint(); } },
      zoom(k) { st.zoom = Math.max(.5, Math.min(2.6, st.zoom * k)); paint(); },
      play() { cancelAnimationFrame(raf); const t0 = performance.now(), n = ORDER.length; const step = now => { st.t = (now - t0) / 650; if (st.t >= n) { st.t = null; paint(); return; } paint(); if (cv.isConnected) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); },
      info: () => sc
    };
  }
  g.KS3D = { scene, mount, COL, NAME, ORDER };
})(window);
