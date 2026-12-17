/* Kasa sihirbazı — gerçekçi 3B sahne (three.js r147). Ölçüler mm.
   x: ön → arka, y: alt → üst, z: sol (cam panel) → sağ (anakart tepsisi). */
(function (g) {
  const T = g.THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  /* ---------- yordamsal dokular ---------- */
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const TX = {
    brushed: tex(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 96 + rnd() * 64 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 90, 1); } }, [2, 2]),
    grain: tex(128, 128, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 110 + rnd() * 40; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }, [6, 6]),
    pcb: tex(512, 512, (x, w, h) => { x.fillStyle = '#12161b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1e2630'; x.lineWidth = 1.5; for (let i = 0; i < 150; i++) { let px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { const L = 20 + rnd() * 70; if (rnd() < .5) px += rnd() < .5 ? L : -L; else py += rnd() < .5 ? L : -L; x.lineTo(px, py); } x.stroke(); } x.fillStyle = '#2b3542'; for (let i = 0; i < 220; i++) x.fillRect(rnd() * w, rnd() * h, 3, 3); x.fillStyle = '#39424f'; for (let i = 0; i < 40; i++) x.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 16, 6 + rnd() * 8); }),
    mesh: tex(128, 128, (x, w, h) => { x.fillStyle = '#dfe3ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#0a0b0e'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(i * 16 + (j % 2 ? 12 : 4), j * 16 + 8, 5, 0, 7); x.fill(); } }),
    honey: tex(128, 110, (x, w, h) => { x.fillStyle = '#dfe3ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#07080a'; const hx = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + r * Math.cos(i * 1.0472), cy + r * Math.sin(i * 1.0472)); x.fill(); }; for (let i = -1; i < 5; i++) for (let j = -1; j < 5; j++) hx(i * 32 + (j % 2 ? 16 : 0), j * 27.5, 13); }),
    wood: tex(256, 256, (x, w, h) => { x.fillStyle = '#8a5a34'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${40 + rnd() * 50 | 0},${22 + rnd() * 26 | 0},10,${.15 + rnd() * .3})`; x.lineWidth = 1 + rnd() * 2; const px = rnd() * w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + rnd() * 14 - 7, h * .3, px + rnd() * 14 - 7, h * .7, px + rnd() * 10 - 5, h); x.stroke(); } }),
    fins: tex(64, 64, (x, w, h) => { x.fillStyle = '#d8dce3'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a3f48'; for (let i = 0; i < 8; i++) x.fillRect(i * 8 + 5, 0, 3, h); })
  };
  const rep = (t, a, b) => { const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(a, b); c.needsUpdate = true; return c; };
  const srgb = t => { t.encoding = T.sRGBEncoding; return t; };
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: 0.2, roughness: 0.6, envMapIntensity: .6 }, o));
  const metal = (c, o) => M(c, Object.assign({ metalness: .85, roughness: .42, roughnessMap: TX.brushed, bumpMap: TX.brushed, bumpScale: .25 }, o));
  const plast = (c, o) => M(c, Object.assign({ metalness: .05, roughness: .55, bumpMap: TX.grain, bumpScale: .12 }, o));
  const glow = (c, k) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k || 1.3, roughness: .35 });
  const label = (lines, bg, w, h) => srgb(tex(w || 512, h || 256, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; lines.forEach((l, i) => { x.font = `${l[2] || 700} ${l[1]}px Arial, sans-serif`; x.textAlign = l[3] || 'left'; x.fillStyle = l[4] || '#fff'; x.fillText(l[0], l[3] === 'center' ? W / 2 : 26, H * (i + .75) / (lines.length + .5)); }); }));
  srgb(TX.pcb); srgb(TX.wood);

  function build(spec) {
    const root = new T.Group(), rotors = [], parts = {}, warns = [];
    const white = spec.white, bodyC = white ? 0xb9bdc5 : 0x17191e, innerC = white ? 0xa9adb6 : 0x121418;
    const MAT = { shell: metal(bodyC, { metalness: white ? .25 : .6, roughness: .5 }), inner: metal(innerC, { metalness: white ? .2 : .45, roughness: .62 }), silver: metal(0xc3c9d2, { roughness: .3 }), alu: metal(0xd2d6dc, { roughness: .36 }), copper: metal(0xb8743a, { roughness: .3 }), nickel: metal(0xaab0ba, { roughness: .25 }),
      pcb: M(0xffffff, { map: TX.pcb, roughness: .75, metalness: .1 }), black: plast(0x0c0d10), plastic: plast(0x1a1c21), slot: plast(0x262a31), gold: metal(0xd9aa3e, { roughness: .28 }), rubber: M(0x0d0e11, { roughness: .95 }),
      glass: new T.MeshPhysicalMaterial({ color: 0x9db4c8, transparent: true, opacity: .07, roughness: .02, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .7, depthWrite: false, side: T.DoubleSide }) };
    const grp = k => { const G = new T.Group(); G.userData.k = k; parts[k] = G; root.add(G); return G; };
    const put = (G, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    const box = (G, x, y, z, w, h, d, m) => put(G, new T.BoxGeometry(w, h, d), m, x + w / 2, y + h / 2, z + d / 2);
    const rbox = (G, x, y, z, w, h, d, m, r) => put(G, T.RoundedBoxGeometry ? new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r || 3, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), m, x + w / 2, y + h / 2, z + d / 2);
    const cyl = (G, x, y, z, r, len, ax, m, seg, r2) => { const o = put(G, new T.CylinderGeometry(r2 == null ? r : r2, r, len, seg || 32), m, x, y, z); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; return o; };
    const fins = (G, x, y, z, w, h, d, n, ax, m) => { const th = (ax === 'x' ? w : ax === 'y' ? h : d) / n * 0.36, I = new T.InstancedMesh(new T.BoxGeometry(ax === 'x' ? th : w, ax === 'y' ? th : h, ax === 'z' ? th : d), m, n), mt = new T.Matrix4(); for (let i = 0; i < n; i++) { const k = (i + .5) / n; mt.makeTranslation(ax === 'x' ? x + w * k : x + w / 2, ax === 'y' ? y + h * k : y + h / 2, ax === 'z' ? z + d * k : z + d / 2); I.setMatrixAt(i, mt); } I.instanceMatrix.needsUpdate = true; I.castShadow = I.receiveShadow = true; G.add(I); return I; };
    /* kavisli kanat profili */
    const bladeGeo = (r, n) => { const s = new T.Shape(), a = r * .3, b = r * .95, wd = Math.min(.92, 5.2 / n); s.moveTo(a, 0); s.quadraticCurveTo(a + (b - a) * .45, -r * .16, b * Math.cos(.12), b * Math.sin(.12)); s.absarc(0, 0, b, .12, wd, false); s.quadraticCurveTo(a + (b - a) * .3, r * .5, a * Math.cos(wd * .55), a * Math.sin(wd * .55)); s.absarc(0, 0, a, wd * .55, 0, true); return new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 1, curveSegments: 14 }); };
    /* fan: yerel düzlem xy, eksen +z. opt: frame(kare çerçeve), ring(ışıklı halka rengi), blades, col(kanat rengi) */
    const fan = (G, cx, cy, cz, size, thick, ax, o) => {
      o = o || {}; const F = new T.Group(), r = size / 2, fm = plast(o.frameCol ? (o.frameCol > 0x808080 ? 0xbfc3ca : o.frameCol) : (white ? 0xbfc3ca : 0x15171b));
      if (o.frame) { const sh = new T.Shape(), q = r, c = 9; sh.moveTo(-q + c, -q); sh.lineTo(q - c, -q); sh.quadraticCurveTo(q, -q, q, -q + c); sh.lineTo(q, q - c); sh.quadraticCurveTo(q, q, q - c, q); sh.lineTo(-q + c, q); sh.quadraticCurveTo(-q, q, -q, q - c); sh.lineTo(-q, -q + c); sh.quadraticCurveTo(-q, -q, -q + c, -q); const hole = new T.Path(); hole.absarc(0, 0, r - 4, 0, Math.PI * 2, true); sh.holes.push(hole); const fr = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 2, curveSegments: 28 }), fm); fr.position.z = -thick / 2; fr.castShadow = true; F.add(fr); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c2 => { const p = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, thick + 1.6, 14), M(0x08090b, { roughness: .9 })); p.rotation.x = Math.PI / 2; p.position.set(c2[0] * (r - 7.5), c2[1] * (r - 7.5), 0); F.add(p); }); }
      if (o.ring) { const rg = new T.Mesh(new T.TorusGeometry(r - 5.2, 1.9, 10, 64), glow(o.ring, 1.5)); F.add(rg); }
      const rot = new T.Group(), n = o.blades || 9, bm = M(o.col || (o.ring ? 0xdfe6f2 : white ? 0xf1f2f4 : 0x22252b), { roughness: .38, metalness: .05, transparent: !!o.ring, opacity: o.ring ? .82 : 1, emissive: o.ring || 0x000000, emissiveIntensity: o.ring ? .55 : 0 });
      const hub = new T.Mesh(new T.CylinderGeometry(r * .3, r * .31, thick * .72, 36), plast(o.ring ? 0xdfe6f2 : white ? 0xf1f2f4 : 0x1b1d22)); hub.rotation.x = Math.PI / 2; rot.add(hub);
      const cap = new T.Mesh(new T.CylinderGeometry(r * .2, r * .2, .7, 32), metal(0xbfc5ce, { roughness: .22 })); cap.rotation.x = Math.PI / 2; cap.position.z = -thick * .37; rot.add(cap);
      const bg = bladeGeo(r - 5.5, n); for (let i = 0; i < n; i++) { const piv = new T.Group(), bl = new T.Mesh(bg, bm); bl.rotation.x = -.42; bl.position.z = thick * .1; bl.castShadow = true; piv.rotation.z = i / n * Math.PI * 2; piv.add(bl); rot.add(piv); }
      F.add(rot); rotors.push(rot);
      if (ax === 'x') F.rotation.y = Math.PI / 2; if (ax === '-x') F.rotation.y = -Math.PI / 2; if (ax === 'y') F.rotation.x = Math.PI / 2; if (ax === '-y') F.rotation.x = -Math.PI / 2;
      F.position.set(cx, cy, cz); G.add(F); return F;
    };

    const { D, H, W } = spec, zB = W - 24, sh = spec.shroud, rgbC = spec.rgbColor || 0x35c8ff;
    /* ---------- kasa ---------- */
    const C = grp('case'), t = 2.2;
    rbox(C, 0, 0, 0, D, t, W, MAT.shell, 1); rbox(C, 0, 0, W - t, D, H, t, MAT.shell, 1); rbox(C, D - t, 0, 0, t, H, W, MAT.shell, 1);
    box(C, 0, 0, zB, D, H, 1.4, MAT.inner);
    /* üst panel: delikli havalandırma */
    const topM = M(bodyC, { map: rep(TX.mesh, D / 30, W / 30), bumpMap: rep(TX.mesh, D / 30, W / 30), bumpScale: .5, metalness: white ? .2 : .55, roughness: .55 });
    rbox(C, 0, H - t, 0, D, t, W, MAT.shell, 1); box(C, D * .12, H - .2, W * .14, D * .7, .5, W * .66, topM);
    /* ön panel */
    const fr = spec.look === 'w' ? M(0xffffff, { map: rep(TX.wood, 1, 2), roughness: .7, bumpMap: rep(TX.wood, 1, 2), bumpScale: .4 }) : spec.look === 'g' ? MAT.glass : M(bodyC, { map: rep(TX.mesh, W / 22, H / 22), bumpMap: rep(TX.mesh, W / 22, H / 22), bumpScale: .6, metalness: white ? .2 : .55, roughness: .55 });
    if (spec.look === 'g') { box(C, 0, 0, 0, 3, 12, W, MAT.shell); box(C, 0, H - 12, 0, 3, 12, W, MAT.shell); const gp2 = new T.Mesh(new T.PlaneGeometry(W - 8, H - 24), MAT.glass); gp2.rotation.y = Math.PI / 2; gp2.position.set(1.5, H / 2, W / 2); C.add(gp2); }
    else { rbox(C, -3, 0, 0, 6, H, W, MAT.shell, 2.5); box(C, -3.4, 14, 14, .6, H - 28, W - 28, fr); }
    /* cam yan panel ve çerçevesi */
    const frm = [[0, 0, D, 9], [0, H - 9, D, 9], [0, 0, 9, H], [D - 9, 0, 9, H]]; frm.forEach(q => rbox(C, q[0], q[1], -1.5, q[2], q[3], 3.2, MAT.shell, 1.2));
    const gl = new T.Mesh(new T.PlaneGeometry(D - 16, H - 16), MAT.glass); gl.position.set(D / 2, H / 2, -.4); C.add(gl);
    [[D - 16, 14], [D - 16, H - 14]].forEach(q => cyl(C, q[0], q[1], -2.4, 4, 2.2, 'z', MAT.nickel, 20));
    /* PSU örtüsü */
    if (sh) { rbox(C, 62, sh, 0, D - t - 62, 2, zB, MAT.shell, 1); rbox(C, 62, 0, 0, D * .46 - 62, sh, 2, MAT.shell, 1); rbox(C, 62, 0, 0, 2, sh, zB, MAT.shell, 1); box(C, D * .5, sh + 2, zB * .28, D * .34, .5, zB * .36, M(bodyC, { map: rep(TX.mesh, 6, 3), bumpMap: rep(TX.mesh, 6, 3), bumpScale: .5, metalness: .5, roughness: .55 })); }
    [[26, 26], [D - 52, 26], [26, W - 52], [D - 52, W - 52]].forEach(q => { cyl(C, q[0] + 13, -7, q[1] + 13, 15, 12, 'y', MAT.shell, 28, 13); cyl(C, q[0] + 13, -13.5, q[1] + 13, 13, 1.6, 'y', MAT.rubber, 28); });
    /* üst G/Ç: güç düğmesi ve USB */
    cyl(C, 28, H + .6, W * .5, 7, 1.4, 'y', MAT.nickel, 28); const led = new T.Mesh(new T.TorusGeometry(7.6, .6, 8, 32), glow(0xffffff, .9)); led.rotation.x = Math.PI / 2; led.position.set(28, H + 1.2, W * .5); C.add(led);
    [0, 1].forEach(i => box(C, 46 + i * 20, H, W * .5 - 3, 13, .7, 6, MAT.black)); cyl(C, 92, H + .3, W * .5, 3, .8, 'y', MAT.black, 16);
    /* arka: G/Ç kalkanı, genişleme yuvaları, PSU ızgarası */
    const top = H - 28, mbH = spec.mbH, mbD = spec.mbD, rear = D - 4, my = top - mbH, mx = rear - mbD - 8, slotY = i => top - 172 - i * 20.3 - 7;
    box(C, D - .3, top - 158, zB - 46, .9, 150, 44, MAT.silver);
    for (let i = 0; i < spec.slots; i++) { const used = spec.gpu && i >= spec.gSlot && i < spec.gSlot + Math.ceil(spec.gpu.th / 20.3 - .2); box(C, D - .3, slotY(i) - 7, zB - 118, .9, 15, 112, used ? MAT.black : M(bodyC, { map: rep(TX.mesh, 5, 1), metalness: .5, roughness: .5 })); }
    box(C, D - .3, 10, zB - 156, .9, 88, 152, M(0x9aa0aa, { map: rep(TX.honey, 7, 4.5), metalness: .7, roughness: .45 }));
    /* ---------- anakart ---------- */
    const B = grp('mobo'), cx = rear - 8 - 100, cyy = top - 82, accC = spec.accent == null ? 0x2a6fb8 : spec.accent, hs = metal(spec.mbWhite ? 0xb4b8c0 : 0x1c1f25, { roughness: .5, metalness: spec.mbWhite ? .35 : .85 }), acc = metal(accC, { roughness: .4 });
    if (spec.noMobo) { if (spec.ghostMobo) { const gm = new T.Mesh(new T.BoxGeometry(mbD, mbH, 1.8), new T.MeshStandardMaterial({ color: 0x4a5568, transparent: true, opacity: .25, roughness: .8 })); gm.position.set(mx + mbD / 2, my + mbH / 2, zB - 4); B.add(gm); } } else {
    box(B, mx, my, zB - 5, mbD, mbH, 1.8, MAT.pcb);
    [[4, 4], [mbD - 12, 4], [4, mbH - 12], [mbD - 12, mbH - 12], [mbD / 2, mbH * .55], [4, mbH * .5], [mbD - 12, mbH * .5]].forEach(q => cyl(B, mx + q[0] + 4, my + q[1] + 4, zB - 6.6, 3.2, 1.6, 'z', MAT.nickel, 14));
    rbox(B, cx - 28, cyy - 28, zB - 9.5, 56, 56, 4.6, MAT.nickel, 2); box(B, cx - 20.5, cyy - 20.5, zB - 10.2, 41, 41, 1, MAT.black); box(B, cx + 28, cyy - 6, zB - 12, 8, 12, 3, MAT.nickel);
    if (spec.vrm !== 1) { rbox(B, cx + 36, cyy - 52, zB - 36, 26, 108, 31, hs, 3); fins(B, cx + 38, cyy - 48, zB - 38.5, 22, 100, 4, 16, 'y', hs); box(B, cx + 36.5, cyy - 20, zB - 36.4, 25, 26, .5, acc);
    rbox(B, cx - 42, cyy + 36, zB - 32, 82, 24, 27, hs, 3); fins(B, cx - 40, cyy + 38, zB - 34.5, 78, 20, 4, 14, 'x', hs); }
    if (spec.vrm >= 2) rbox(B, rear - 8 - 47, top - 162, zB - 48, 47, 156, 43, plast(spec.mbWhite ? 0xb9bdc5 : 0x16181c), 4); if (spec.vrm >= 3) box(B, rear - 8 - 47.5, top - 150, zB - 48.3, .6, 130, 6, glow(spec.mbRgb || rgbC, 1.2));
    for (let i = 0; i < spec.dimm; i++) { const sx = cx - 52 - i * 9.5; box(B, sx, cyy - 70, zB - 12.5, 6.4, 140, 7.5, i % 2 ? MAT.slot : MAT.black); box(B, sx - .6, cyy - 75, zB - 15, 7.6, 6, 10, plast(0xd8dbe0)); box(B, sx - .6, cyy + 69, zB - 15, 7.6, 6, 10, plast(0xd8dbe0)); }
    rbox(B, mx + 3, cyy - 30, zB - 21, 11, 58, 16, MAT.black, 1); for (let i = 0; i < 12; i++) box(B, mx + 5, cyy - 27 + i * 4.5, zB - 21.4, 3, 3, .5, MAT.gold);
    rbox(B, cx - 12, top - 19, zB - 19, 24, 11, 14, MAT.black, 1);
    for (let i = 0; i < Math.min(spec.slots, spec.form === 'I' ? 1 : spec.form === 'M' ? 4 : 7); i++) { const big = i === 0 || i === 3 || i === 5; if (spec.form === 'A' && (i === 1 || i === 6)) continue; rbox(B, rear - 8 - (big ? 96 : 40) - 12, slotY(i) - 4.5, zB - 16.5, big ? 96 : 28, 9, 11.5, big && i === 0 ? MAT.nickel : MAT.slot, 1); if (big) box(B, rear - 8 - 108 - 6, slotY(i) - 3, zB - 15, 6, 6, 9, plast(0xd8dbe0)); }
    rbox(B, mx + 16, my + 20, zB - 18, 66, 66, 13, hs, 4); box(B, mx + 26, my + 44, zB - 18.4, 46, 3, .5, acc); box(B, mx + 26, my + 54, zB - 18.4, 30, 3, .5, acc);
    rbox(B, cx - 62, slotY(0) + 13, zB - 13, 88, 25, 8, hs, 2); fins(B, cx - 60, slotY(0) + 15, zB - 14, 84, 21, 1.2, 12, 'x', hs); if (spec.m2 >= 2 && spec.form !== 'I') rbox(B, cx - 62, slotY(1) - 7, zB - 13, 88, 23, 8, hs, 2); if (spec.wifi) [0, 1].forEach(q => { const n0 = B.children.length; cyl(B, D + 5, top - 120 - q * 16, zB - 20, 3, 10, 'x', MAT.gold, 12); for (let i = n0; i < B.children.length; i++) B.children[i].userData.out = 1; });
    for (let i = 0; i < 4; i++) rbox(B, mx + 1.5, my + 30 + i * 16, zB - 14.5, 9, 13, 9.5, MAT.black, 1);
    cyl(B, mx + mbD * .46, my + 44, zB - 8.2, 10, 3.2, 'z', MAT.nickel, 32);
    for (let i = 0; i < 12; i++) cyl(B, cx + 30 - (i % 6) * 9.5, cyy + (i < 6 ? 31 : -33), zB - 12.5, 3.6, 10, 'z', MAT.black, 14); for (let i = 0; i < 12; i++) cyl(B, cx + 30 - (i % 6) * 9.5, cyy + (i < 6 ? 31 : -33), zB - 17.8, 3.3, .5, 'z', MAT.nickel, 14);
    for (let i = 0; i < 5; i++) rbox(B, mx + 30 + i * 16, my + 3, zB - 13, 11, 5, 8, MAT.black, .6);
    if (!spec.noMobo) box(B, mx + 22, my + 30, zB - 18.5, 54, 14, .4, M(0xffffff, { map: label([[spec.chipset || '', 110, 800, 'center', '#dfe5ee']], spec.mbWhite ? '#8d939c' : '#1c1f25', 256, 128), roughness: .5, metalness: .3 }));
    if (!spec.noMobo) box(B, cx - 40, cyy - 96, zB - 6.1, 60, 9, .3, M(0xffffff, { map: label([[spec.mbText || 'ATX', 60, 700, 'center', '#9aa6b5']], '#12161b', 512, 96), roughness: .7 }));
    }
    /* ---------- işlemci ---------- */
    const P = grp('cpu'); if (spec.cpu) { rbox(P, cx - 19.5, cyy - 19.5, zB - 13, 39, 39, 3.6, MAT.nickel, 2); box(P, cx - 15, cyy - 8, zB - 13.2, 30, 16, .3, M(0xffffff, { map: label([[spec.cpu, 64, 700, 'center', '#3a3f48']], '#b4bac4', 256, 128), metalness: .6, roughness: .35 })); }
    /* ---------- bellek ---------- */
    const R = grp('ram'), rm = metal(spec.ramWhite ? 0xb9bdc5 : 0x1d2026, { roughness: .4, metalness: spec.ramWhite ? .3 : .85 });
    for (let i = 0; i < spec.ramN; i++) { const sx = cx - 52 - (spec.ramN === 2 && spec.dimm === 4 ? i * 2 + 1 : i) * 9.5; box(R, sx + 2.4, cyy - 66.5, zB - 43, 1.4, 133, 31, MAT.pcb); rbox(R, sx - .2, cyy - 66.5, zB - 47, 6.8, 133, 33, rm, 1.2); rbox(R, sx + .4, cyy - 66.5, zB - 53, 5.6, 133, 7, spec.ramRgb ? glow(rgbC, 1.25) : metal(spec.ramCol || 0x8a1f1f, { roughness: .4 }), 2); box(R, sx - .5, cyy - 20, zB - 44, .5, 40, 16, metal(0x8f96a1)); }
    /* ---------- soğutucu ---------- */
    const K = grp('cool'), co = spec.cool;
    if (co && co.type === 'box') { cyl(K, cx, cyy, zB - 34, 45, 38, 'z', metal(0xb9bec7, { roughness: .4 }), 40); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, f = new T.Mesh(new T.BoxGeometry(1, 16, 38), MAT.alu); f.position.set(cx + Math.cos(a) * 38, cyy + Math.sin(a) * 38, zB - 34); f.rotation.z = a + 1.57; K.add(f); } fan(K, cx, cyy, zB - 60, 92, 15, null, { blades: 7 }); }
    else if (co && co.type === 'air' && co.h < 100) {   /* alçak, üstten üflemeli soğutucu */
      const h = co.h, fmT = co.black ? metal(0x1b1d22, { roughness: .5 }) : MAT.alu, sz = Math.min(120, Math.max(92, h + 30));
      rbox(K, cx - 22, cyy - 22, zB - 23, 44, 44, 10, MAT.copper, 2); for (let i = 0; i < 4; i++) cyl(K, cx - 15 + i * 10, cyy, zB - 18 - (h - 44) / 2, 3, Math.max(6, h - 44), 'z', MAT.copper, 14);
      fins(K, cx - sz / 2, cyy - sz / 2, zB - h + 27, sz, sz, Math.max(8, h - 52), Math.round(sz / 2.2), 'x', fmT); fan(K, cx, cyy, zB - h + 13, sz, 25, null, { frame: 1, ring: co.rgb ? rgbC : null, frameCol: co.white ? 0xbfc3ca : 0x121317 });
    }
    else if (co && co.type === 'air') {
      const h = co.h, fs = Math.min(120, Math.max(80, h - 32)), fw = co.towers > 1 ? 44 : 50, fh = fs + 2, tw = co.towers || 1, fm2 = co.black ? metal(0x1b1d22, { roughness: .5 }) : co.white ? metal(0xe9ebee, { roughness: .5, metalness: .3 }) : MAT.alu, capM = plast(co.white ? 0xbfc3ca : 0x101114);
      rbox(K, cx - 22, cyy - 22, zB - 23, 44, 44, 10, MAT.copper, 2); box(K, cx - 30, cyy - 6, zB - 26, 60, 12, 4, MAT.nickel);
      const x0 = cx - (tw * fw + (tw - 1) * 27) / 2;
      for (let t2 = 0; t2 < tw; t2++) { const fx = x0 + t2 * (fw + 27); fins(K, fx, cyy - fh / 2, zB - h + 5, fw, fh, h - 38, Math.round((h - 38) / 1.9), 'z', fm2); rbox(K, fx - 1, cyy - fh / 2 - 1, zB - h, fw + 2, fh + 2, 5, capM, 2.5); for (let i = 0; i < 6; i++) { const px = fx + 6 + (i % 3) * ((fw - 12) / 2), py = cyy + (i < 3 ? -1 : 1) * (fh / 2 - 17); cyl(K, px, py, zB - 18 - (h - 20) / 2, 3, h - 22, 'z', co.black ? metal(0x1b1d22) : MAT.copper, 14); cyl(K, px, py, zB - h - .6, 3.4, 1.4, 'z', MAT.nickel, 14); } }
      const nf = co.fans || 1; for (let f = 0; f < nf; f++) { const fx = tw > 1 ? (f === 0 ? x0 + fw + 13.5 : f === 1 ? x0 - 13.5 : x0 + 2 * fw + 40.5) : (f === 0 ? x0 - 13.5 : x0 + fw + 13.5); fan(K, fx, cyy, zB - h + 5 + fs / 2, fs, 25, '-x', { frame: 1, ring: co.rgb ? rgbC : null, frameCol: co.white ? 0xbfc3ca : 0x121317 }); }
    } else if (co && co.type === 'aio') {
      cyl(K, cx, cyy, zB - 38, 35, 32, 'z', plast(co.white ? 0xbfc3ca : 0x121317), 48); cyl(K, cx, cyy, zB - 54.5, 30, 1, 'z', M(0x05060a, { roughness: .15, metalness: .6 }), 48); const lg = new T.Mesh(new T.TorusGeometry(31, 1.6, 10, 64), glow(rgbC, 1.5)); lg.position.set(cx, cyy, zB - 54.5); K.add(lg); rbox(K, cx - 22, cyy - 22, zB - 22, 44, 44, 9, MAT.copper, 2);
      const L = co.rad + 37, wR = co.rad % 140 === 0 ? 140 : 120, n = co.fans, onTop = L <= D - 34 && spec.radTop !== false && wR + 12 <= zB; if (!onTop && L > H - 24) warns.push(`${co.rad} mm radyatör bu kasaya ne üstten ne önden sığıyor; ${L} mm yer gerekir.`); spec._radTop = onTop; spec._radFront = !onTop;
      const radM = plast(co.white ? 0xb9bdc5 : 0x0f1013), finM = M(0x8d939d, { map: rep(TX.fins, L / 10, 1), metalness: .6, roughness: .5 });
      let end;
      if (onTop) { const rx = Math.max(6, D - 26 - L), ry = H - 8 - 27, rz = Math.max(8, zB - 34 - wR); rbox(K, rx, ry, rz, L, 27, wR, radM, 2); box(K, rx + 16, ry - .4, rz + 5, L - 32, .6, wR - 10, finM); for (let i = 0; i < n; i++) fan(K, rx + 18 + (L - 36) / n * (i + .5), ry - 13, rz + wR / 2, wR, 25, 'y', { frame: 1, ring: co.rgb ? rgbC : null, frameCol: co.white ? 0xbfc3ca : 0x121317 }); end = [rx + L - 14, ry + 6, rz + wR / 2]; }
      else { const ry = 12, hh = Math.min(L, H - ry - 12), rz = Math.max(8, (zB - wR) / 2); rbox(K, 8, ry, rz, 27, hh, wR, radM, 2); for (let i = 0; i < n; i++) fan(K, 48, ry + 18 + (hh - 36) / n * (i + .5), rz + wR / 2, wR, 25, 'x', { frame: 1, ring: co.rgb ? rgbC : null, frameCol: co.white ? 0xbfc3ca : 0x121317 }); end = [22, ry + hh - 14, rz + wR / 2]; }
      [-11, 11].forEach((o2, i) => { const cv = new T.CatmullRomCurve3([new T.Vector3(cx + 30, cyy + o2, zB - 40), new T.Vector3(cx + 62, cyy + o2 + 30, zB - 84), new T.Vector3((cx + end[0]) / 2 + 40, (cyy + end[1]) / 2 + 30, zB - 96), new T.Vector3(end[0] - (onTop ? i * 24 : 0), end[1] - (onTop ? 46 : i * 24), end[2]), new T.Vector3(end[0] - (onTop ? i * 24 : 0), end[1] - (onTop ? 0 : i * 24), end[2])]), tb = new T.Mesh(new T.TubeGeometry(cv, 48, 6, 12), M(0x0b0c0e, { roughness: .8, bumpMap: TX.grain, bumpScale: .4 })); tb.castShadow = true; K.add(tb); });
    }
    /* ---------- ekran kartı ---------- */
    const gp = spec.gpu;
    if (gp) {
      const G = grp('gpu'), th = gp.th, eh = gp.eh, len = gp.len, gy = slotY(spec.gSlot) + 6, gx = rear - 8 - 12 - len, gz = zB - 6 - eh, w2 = gp.white;
      const shr = plast(w2 ? 0xbfc3ca : 0x14161a, { roughness: .48 }), trim = metal(w2 ? 0xc9cdd4 : 0x2a2d34, { roughness: .35 }), accM = glow(gp.accent, gp.rgb ? 1.1 : .0), bpM = metal(w2 ? 0xb4b8c0 : 0x1d2026, { roughness: .42, metalness: w2 ? .3 : .85 });
      /* arka plaka (üst yüz): oluklar ve havalandırma kesiği */
      rbox(G, gx, gy - 3.4, gz, len, 3.4, eh, gp.bp === false ? MAT.pcb : bpM, 1.5);
      if (gp.bp !== false) { for (let i = 0; i < 5; i++) box(G, gx + len * .08 + i * len * .06, gy + .05, gz + eh * .18, len * .025, .3, eh * .64, MAT.black); box(G, gx + len * .68, gy + .05, gz + eh * .14, len * .26, .3, eh * .72, M(0x30343b, { map: rep(TX.honey, 5, 4), metalness: .6, roughness: .5 })); box(G, gx + len * .42, gy + .05, gz + eh * .4, len * .2, .3, eh * .2, metal(w2 ? 0xb9bec7 : 0x3a3e46)); }
      box(G, gx + 5, gy - 5.4, gz + 6, len - 10, 1.7, eh - 12, MAT.pcb);
      fins(G, gx + 12, gy - th + 12, gz + 7, len - 24, th - 19, eh - 14, Math.round((len - 24) / 2.2), 'x', MAT.alu);
      for (let i = 0; i < 4; i++) cyl(G, gx + len / 2, gy - th * .5 - 6 + i * 4, gz + 5.5, 2.6, len - 40, 'x', MAT.copper, 12);
      /* gövde kapağı */
      rbox(G, gx, gy - th, gz, len, 12, eh, shr, 3.5);
      rbox(G, gx, gy - th, gz - .5, len, th * (gp.style ? .46 : .36), 5, shr, 2.5); rbox(G, gx, gy - 10, gz - .5, len, 7, 5, shr, 2); rbox(G, gx, gy - th, gz - .5, 12, th - 2, 5, shr, 2.5); rbox(G, gx + len - 12, gy - th, gz - .5, 12, th - 2, 5, shr, 2.5); rbox(G, gx, gy - th, gz + eh - 3.5, len, th - 5, 3.5, shr, 2);
      const lt = label([[gp.label, 88, 800, 'center', w2 ? '#1a1c20' : '#e9eef6']], w2 ? '#e8eaee' : '#14161a', 512, 128); box(G, gx + len * .05, gy - th + 1.5, gz - .9, len * .4, th * (gp.style ? .4 : .3), .5, M(0xffffff, { map: lt, roughness: .5 }));
      if (gp.style >= 1) { box(G, gx + len * .5, gy - th * .78, gz - 1, len * .42, 2.2, 1, accM); rbox(G, gx + len * .5, gy - th + 2, gz - 1, len * .44, 3.2, 1.2, trim, .6); }
      if (gp.style >= 2) { box(G, gx + 14, gy - 10.6, gz - .9, len - 28, 1.6, .8, glow(gp.rgbColor || rgbC, 1.3)); }
      const n = gp.fans, fr2 = Math.min(eh - 14, (len - 14) / n - 5);
      for (let i = 0; i < n; i++) { const fx = gx + 9 + (len - 18) / n * (i + .5), fz = gz + eh / 2; put(G, new T.CylinderGeometry(fr2 / 2 + 1.4, fr2 / 2 + 1.4, 3, 56), M(0x060709, { roughness: .9 }), fx, gy - th + .9, fz); const lip = new T.Mesh(new T.TorusGeometry(fr2 / 2 + 1.6, 1.5, 10, 56), trim); lip.rotation.x = Math.PI / 2; lip.position.set(fx, gy - th - .4, fz); G.add(lip); fan(G, fx, gy - th - 4.2, fz, fr2, 9, 'y', { blades: 9, ring: gp.style >= 2 && gp.rgb ? gp.rgbColor || rgbC : null, col: w2 ? 0xf2f3f5 : 0x30343c }); }
      if (gp.style >= 1) for (let i = 0; i < n - 1; i++) { const sx = gx + 9 + (len - 18) / n * (i + 1); const w = new T.Mesh(new T.BoxGeometry(9, 2.6, eh * .5), trim); w.position.set(sx, gy - th - .6, gz + eh / 2); w.rotation.y = (i % 2 ? -1 : 1) * .5; G.add(w); }
      { const sp = new T.Shape(); sp.moveTo(0, 0); sp.lineTo(len * .2, 0); sp.lineTo(len * .26, eh * .22); sp.lineTo(len * .05, eh * .22); sp.closePath(); const eg = new T.ExtrudeGeometry(sp, { depth: 2.2, bevelEnabled: true, bevelSize: .6, bevelThickness: .6, bevelSegments: 2 }); [[gx + len * .02, gz + eh * .04, 1], [gx + len * .98, gz + eh * .96, -1]].forEach(q => { const o = new T.Mesh(eg, trim); o.rotation.x = Math.PI / 2; o.scale.set(q[2], q[2], 1); o.position.set(q[0], gy - th + .4, q[1]); o.castShadow = true; G.add(o); }); }
      if (gp.bp !== false) [[.03, .08], [.97, .08], [.03, .92], [.97, .92], [.5, .08], [.5, .92]].forEach(q => cyl(G, gx + len * q[0], gy + .3, gz + eh * q[1], 2.2, .8, 'y', MAT.nickel, 12));
      rbox(G, rear - 8 - 12, gy - th + 2, gz - 9, 1.6, Math.ceil(th / 20.3 - .2) * 20.3 - 2, eh + 19, MAT.nickel, .5);
      for (let i = 0; i < 4; i++) box(G, rear - 8 - 10.3, gy - 13 - (i % 2) * 15, gz + 16 + Math.floor(i / 2) * 46, .5, 8, 24, MAT.black);
      box(G, rear - 8 - 10.3, gy - th + 6, gz + 12, .5, th - 34 > 6 ? th - 34 : 6, eh - 20, M(0x8f96a1, { map: rep(TX.honey, 6, 2), metalness: .7, roughness: .4 }));
      box(G, gx + len * .42, gy - 5.4, gz + eh - 1.5, 89, 1.7, 9, MAT.gold);
      rbox(G, gx + len * .5, gy - 17, gz - 2.5, 24, 12, 7, MAT.black, 1.2); for (let i = 0; i < 6; i++) box(G, gx + len * .5 + 2 + i * 3.5, gy - 14, gz - 2.9, 2.2, 6, .5, MAT.gold);
    }
    /* ---------- depolama ---------- */
    if (spec.hdd) { const S3 = grp('sto'); rbox(S3, 46, (sh || 4) + 4, zB - 112, 147, 26, 102, metal(0x8f96a1, { roughness: .35 }), 2); box(S3, 60, (sh || 4) + 30, zB - 100, 110, .4, 70, M(0xffffff, { map: label([['HDD', 110, 800, 'center', '#1c1f25']], '#d2d6dc', 256, 128), roughness: .5 })).rotation.y = Math.PI; }
    else if (spec.sata) { const S2 = grp('sto'); rbox(S2, 50, (sh || 4) + 4, zB - 80, 100, 7, 70, metal(0x24272d, { roughness: .4 }), 1.5); box(S2, 62, (sh || 4) + 11, zB - 70, 60, .4, 36, M(0xffffff, { map: label([['SSD', 110, 800, 'center', '#e9eef6']], '#2a2e36', 256, 128), roughness: .5 })).rotation.y = Math.PI; }
    /* ---------- güç kaynağı ---------- */
    if (spec.psu) {
      const S = grp('psu'), sfx = spec.psu.sfx, pd = sfx ? 125 : 160, ph = sfx ? 64 : 86, pw = sfx ? 100 : 150, px = D - 5 - pd, pz = zB - 3 - pw, pc = spec.psu.white ? 0xb4b8c0 : 0x15171b;
      rbox(S, px, 5, pz, pd, ph, pw, metal(pc, { metalness: .5, roughness: .5 }), 2.5);
      box(S, px + 7, 13, pz - .4, pd - 14, ph - 16, .6, M(0xffffff, { map: label([[spec.psu.watt + ' W', 96, 800, 'left', '#f3f5f8'], [spec.psu.rating, 46, 700, 'left', '#f5c04a'], [spec.psu.note || 'ATX', 30, 400, 'left', '#9aa4b3']], '#1b1e24', 512, 256), roughness: .55 }));
      const cxp = px + pd / 2, czp = pz + pw / 2, gr = metal(0x8b919b, { roughness: .35 }); put(S, new T.CylinderGeometry(66, 66, .8, 56), M(0x050608, { roughness: .9 }), cxp, 5 + ph + .2, czp); fan(S, cxp, 5 + ph - 7, czp, 128, 12, '-y', { blades: 9 });
      for (let r = 12; r <= 66; r += 9) { const tr = new T.Mesh(new T.TorusGeometry(r, .9, 6, 56), gr); tr.rotation.x = Math.PI / 2; tr.position.set(cxp, 5 + ph + 1.2, czp); S.add(tr); } [0, 1.5708, .7854, -.7854].forEach(a => { const b2 = new T.Mesh(new T.BoxGeometry(134, 1.2, 1.8), gr); b2.position.set(cxp, 5 + ph + 1.2, czp); b2.rotation.y = a; S.add(b2); }); cyl(S, cxp, 5 + ph + 1.6, czp, 11, 1, 'y', gr, 28);
      const cab = M(0x0b0c0f, { roughness: .85, bumpMap: TX.grain, bumpScale: .5 }); for (let i = 0; i < 6; i++) { const cv = new T.CatmullRomCurve3([new T.Vector3(px + 2, 22 + (i % 3) * 22, pz + 26 + Math.floor(i / 3) * 50), new T.Vector3(px - 50, 30 + (i % 3) * 14, pz + 50 + i * 8), new T.Vector3(px - 120, 22 + i * 4, zB - 16 - i * 3), new T.Vector3(px - 170, 16 + i * 3, zB - 8)]), tb = new T.Mesh(new T.TubeGeometry(cv, 24, 4.6, 10), cab); tb.castShadow = true; S.add(tb); rbox(S, px - 3, 16 + (i % 3) * 22, pz + 19 + Math.floor(i / 3) * 50, 6, 12, 14, MAT.black, 1); }
    }
    /* ---------- kablolar ve iç aydınlatma ---------- */
    { const Cb = grp('kablo'), sleeve = M(spec.white ? 0xc4c8cf : 0x0d0e11, { roughness: .9, bumpMap: TX.grain, bumpScale: .7 }), tube = (pts, r) => { const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))), 40, r, 10), sleeve); tb.castShadow = true; Cb.add(tb); };
      if (spec.psu && sh) { if (!spec.noMobo) for (let i = 0; i < 6; i++) { const y = cyy - 24 + i * 9.4; tube([[mx - 46, sh + 2, zB - 14], [mx - 46, sh + 60, zB - 24], [mx - 40, y - 30, zB - 30], [mx - 20, y, zB - 26], [mx + 5, y, zB - 16]], 3.6); }
        if (spec.gpu) { const gp3 = spec.gpu, gx3 = rear - 8 - 12 - gp3.len, gy3 = slotY(spec.gSlot) + 6, gz3 = zB - 6 - gp3.eh; for (let i = 0; i < 3; i++) tube([[gx3 + gp3.len * .5 - 40 + i * 9, sh + 2, zB * .45], [gx3 + gp3.len * .5 - 20 + i * 9, sh + 40, gz3 - 26], [gx3 + gp3.len * .5 + 4 + i * 7.5, gy3 - 30, gz3 - 22], [gx3 + gp3.len * .5 + 4 + i * 7.5, gy3 - 13, gz3 - 6]], 3.4); }
        if (!spec.noMobo) for (let i = 0; i < 2; i++) tube([[cx - 6 + i * 9, top + 6, zB - 3], [cx - 6 + i * 9, top - 2, zB - 20], [cx - 6 + i * 9, top - 12, zB - 17]], 3.2); }
      if (spec.rgb) { const st = new T.Mesh(new T.BoxGeometry(D * .78, 1.6, 4), glow(rgbC, 1.6)); st.position.set(D * .5, H - 6, 6); Cb.add(st); const pl = new T.PointLight(rgbC, .9, 520, 1.6); pl.position.set(D * .45, H * .62, W * .25); Cb.add(pl); const pl2 = new T.PointLight(rgbC, .7, 380, 1.6); pl2.position.set(60, H * .55, W * .4); Cb.add(pl2); } }
    /* ---------- kasa fanları ---------- */
    const Fg = grp('fan'), fo = { frame: 1, ring: spec.fanRgb ? rgbC : null, frameCol: white ? 0xbfc3ca : 0x121317 };
    { const y0 = 10, y1 = H - 8 - (spec._radTop ? 56 : 0), room = Math.floor((y1 - y0) / 122), nF = spec._radFront ? 0 : Math.min(spec.frontFans, room); if (!spec._radFront && nF < spec.frontFans) warns.push(`Ön panele ${spec.frontFans} fan sığmıyor; ${nF} fan gösterildi.`); const gap = (y1 - y0 - nF * 120) / (nF + 1); for (let i = 0; i < nF; i++) fan(Fg, 18, y0 + gap * (i + 1) + 120 * i + 60, zB / 2, 120, 25, 'x', fo); }
    if (spec.rearFan) fan(Fg, D - 17, Math.min(H - 74, cyy + 4), zB / 2 - 6, 120, 25, 'x', fo);
    /* genel taşma denetimi: her parçanın sınır kutusu kasa içinde mi */
    root.updateMatrixWorld(true); const NM = { mobo: 'Anakart', cpu: 'İşlemci', ram: 'Bellek', cool: 'Soğutucu', gpu: 'Ekran kartı', psu: 'Güç kaynağı', sto: 'Depolama', fan: 'Kasa fanı' }, bb = new T.Box3();
    for (const k of Object.keys(parts)) { if (k === 'case') continue; bb.makeEmpty(); parts[k].traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.out) bb.expandByObject(o); }); if (bb.isEmpty()) continue; const o = Math.max(-bb.min.x, bb.max.x - D, -bb.min.y, bb.max.y - H, -1 - bb.min.z, bb.max.z - W); if (o > 2) warns.push(`${NM[k] || k} kasanın dışına ${Math.round(o)} mm taşıyor; bu parça bu kasaya sığmıyor.`); }
    if (spec.gpu) { bb.makeEmpty(); parts.gpu.traverse(o => { if (o.isMesh && !o.isInstancedMesh) bb.expandByObject(o); }); const fr0 = spec._radFront ? 60 : spec.frontFans ? 32 : 6; if (bb.min.x < fr0 && bb.min.x >= 0) warns.push(`Ekran kartı öndeki ${spec._radFront ? 'radyatöre' : 'fanlara'} değiyor; ${Math.round(fr0 - bb.min.x)} mm yer açılmalı.`); }
    return { root, rotors, parts, warns };
  }

  /* Kalıcı sahne: tek WebGL bağlamı; attach(el) ile yer değiştirir, set(spec) ile modeli yeniler */
  function stage(spec, opt) {
    opt = opt || {}; let R;
    try { R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (e) { return null; }
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.92; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const cv = R.domElement; cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
    const sc = new T.Scene(), c = new T.Vector3();
    if (T.RoomEnvironment) sc.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), 0.04).texture;
    const sky = new T.Mesh(new T.SphereGeometry(5200, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, map: srgb(tex(16, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d0f13'); gr.addColorStop(.48, '#262b33'); gr.addColorStop(.56, '#343a44'); gr.addColorStop(1, '#14161b'); x.fillStyle = gr; x.fillRect(0, 0, w, h); })) })); sc.add(sky);
    const floor = new T.Mesh(new T.CircleGeometry(2600, 64), new T.MeshStandardMaterial({ color: 0x8a8d93, roughness: .62, metalness: .05, envMapIntensity: .15, map: srgb(tex(512, 512, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#2d3138'); gr.addColorStop(.45, '#1d2026'); gr.addColorStop(1, '#0d0f13'); x.fillStyle = gr; x.fillRect(0, 0, w, h); })) })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const cam = new T.PerspectiveCamera(28, 1, 10, 12000);
    sc.add(new T.HemisphereLight(0xffffff, 0x30343a, .12));
    const key = new T.DirectionalLight(0xfff4e6, 1.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const s = key.shadow.camera; s.left = -800; s.right = 800; s.top = 800; s.bottom = -800; s.near = 100; s.far = 4200; key.shadow.bias = -0.0004; key.shadow.radius = 5; sc.add(key, key.target);
    const rim = new T.DirectionalLight(0xb9d2ff, .35), fill = new T.DirectionalLight(0xbfd4ff, .3), inner = new T.PointLight(0xffffff, 1.5, 1200); sc.add(rim, fill, inner);
    const ctl = new T.OrbitControls(cam, cv); ctl.enableDamping = true; ctl.minDistance = 200; ctl.maxDistance = 6500; ctl.maxPolarAngle = Math.PI * .6;
    let drawHeat = () => { }, hl = null, hg = null, dg = null, lastA = 0, m = null, D = 450, H = 470, W = 220, comp = null, low = false, anim = null, first = true;
    const view = v => { const V = { capraz: [.8, .42, -2.15], yan: [0, .08, -2.7], kart: [-.5, -.6, -1.5], ust: [.3, 2.3, -1.3], on: [-2.3, .4, -1.6], arka: [2.2, .5, 1.5], ic: [.25, .12, -1.15] }[v] || [.8, .42, -2.15]; const kz = 1.06 * Math.max(1, 1.2 / (cam.aspect || 1)); cam.position.set(c.x + V[0] * D * kz, c.y + V[1] * H * kz, c.z + V[2] * Math.max(D, H) * kz); if (v === 'kart') ctl.target.set(D * .5, H * .5, W * .5); else if (v === 'ic') ctl.target.set(D * .55, H * .56, W * .7); else ctl.target.copy(c); ctl.update(); };
    const set = sp => {
      const off = cam.position.clone().sub(ctl.target);
      if (m) { sc.remove(m.root); m.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
      spec = sp; D = sp.D; H = sp.H; W = sp.W; c.set(D / 2, H / 2, W / 2); m = build(sp); sc.add(m.root);
      sky.position.copy(c); floor.position.set(c.x, -14.4, c.z); key.position.set(D * 1.3, H * 2.7, -W * 4.6); key.target.position.copy(c); rim.position.set(-D * 1.8, H * 1.4, W * 3.2); fill.position.set(-D * 1.6, H * .7, -W * 2.5); inner.position.set(D * .5, H * .6, -W * .6);
      if (first) { first = false; view('capraz'); } else { ctl.target.copy(c); cam.position.copy(c).add(off); ctl.update(); }
      drawHeat();
      return m.warns;
    };
    const size = () => { const el = cv.parentNode; if (!el) return; const w = el.clientWidth || 300, h = el.clientHeight || 200; R.setPixelRatio(low ? 1 : Math.min(2, g.devicePixelRatio || 1)); R.setSize(w, h, false); if (comp) comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); if (lastA && Math.abs(w / h / lastA - 1) > .15 && m) view('capraz'); lastA = w / h; };
    const quality = lo => { low = !!lo; R.shadowMap.enabled = !low; key.castShadow = !low; sc.traverse(o => { if (o.material) o.material.needsUpdate = true; }); if (!low && T.EffectComposer && !comp) { comp = new T.EffectComposer(R); comp.addPass(new T.RenderPass(sc, cam)); comp.addPass(new T.UnrealBloomPass(new T.Vector2(512, 512), .5, .5, .93)); } size(); };
    const ro = g.ResizeObserver ? new ResizeObserver(size) : null;
    let hostKind = null; const attach = el => { if (cv.parentNode !== el) { if (ro) { ro.disconnect(); ro.observe(el); } el.appendChild(cv); const kind = el.id; if (kind !== hostKind) { hostKind = kind; size(); view('capraz'); } } size(); };
    const ORD = ['mobo', 'cpu', 'ram', 'sto', 'cool', 'psu', 'kablo', 'gpu', 'fan'];
    const play = () => { anim = performance.now(); };
    g.addEventListener('resize', size);
    const loop = now => { requestAnimationFrame(loop); if (!cv.isConnected || !m) return; m.rotors.forEach(r => { r.rotation.z += .16; });
      if (anim != null) { const t = (now - anim) / 600; let done = true; ORD.forEach((k, i) => { const G = m.parts[k]; if (!G) return; const p = Math.max(0, Math.min(1, t - i)), e = 1 - Math.pow(1 - p, 3); G.visible = p > 0; G.position.z = -(1 - e) * 420; if (p < 1) done = false; }); if (done) anim = null; }
      ctl.update(); comp && !low ? comp.render() : R.render(sc, cam); };
    quality(opt.low); set(spec); requestAnimationFrame(loop);
    /* ---- ısı haritası ---- */
    const hTex = tex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    const hCol = v => { const c = new T.Color(); c.setHSL(Math.max(0, .62 - .62 * Math.min(1, Math.max(0, (v - .2) / .75))), 1, .5); return c; };
    drawHeat = () => { if (hg) { sc.remove(hg); hg.traverse(o => { if (o.material && o.material.map && o.material.map !== hTex) o.material.map.dispose(); }); hg = null; } R.toneMappingExposure = hl ? .5 : (spec && spec.white ? .7 : .92); if (!hl || !m) return; hg = new T.Group(); const bb = new T.Box3(), ce = new T.Vector3(), sz = new T.Vector3();
      hl.forEach(h => { const G = h.k === 'cool' && m.parts.cpu && m.parts.cpu.children.length ? m.parts.cpu : m.parts[h.k]; if (!G) return; bb.makeEmpty(); G.traverse(o => { if (o.isMesh && !o.userData.out) bb.expandByObject(o); }); if (bb.isEmpty()) return; bb.getCenter(ce); bb.getSize(sz); let r = Math.max(sz.x, sz.y, sz.z) * .95, ly = 0; if (h.k === 'mobo') { ce.set(bb.max.x - 60, bb.max.y - 75, bb.min.z + 20); r = 120; ly = 95; } if (h.k === 'cool' || h.k === 'cpu') { r = 170; ce.z -= 40; } if (h.k === 'gpu' && spec.gpu) { ce.y = bb.max.y - (spec.gpu.eh || 120) / 2; r = spec.gpu.len * .8; }
        const col = hCol(h.v); for (let i = 0; i < 2; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: hTex, color: col, blending: T.AdditiveBlending, depthTest: false, transparent: true, opacity: i ? .28 : .85 })); sp.position.copy(ce); sp.scale.setScalar(r * (i ? 1.5 : 1)); sp.renderOrder = 5; hg.add(sp); }
        const lt = srgb(tex(512, 128, (x, w, hh) => { x.fillStyle = 'rgba(10,12,16,.82)'; x.beginPath(); x.roundRect ? x.roundRect(4, 14, w - 8, hh - 28, 22) : x.rect(4, 14, w - 8, hh - 28); x.fill(); x.fillStyle = '#' + col.getHexString(); x.beginPath(); x.arc(46, hh / 2, 16, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '600 40px Arial, sans-serif'; x.textBaseline = 'middle'; x.fillText(h.t, 76, hh / 2 + 2, w - 96); })); const ls = new T.Sprite(new T.SpriteMaterial({ map: lt, depthTest: false, transparent: true })); ls.position.set(ce.x, ce.y + ly, ce.z); ls.scale.set(190, 47.5, 1); ls.renderOrder = 6; hg.add(ls); });
      sc.add(hg); };
    const heat = l => { hl = l && l.length ? l : null; drawHeat(); };
    /* ---- masa görünümü ---- */
    const desk = on => { if (!!dg === !!on) { if (dg) dg.position.set(0, 0, 0); return; } if (!on) { sc.remove(dg); dg.traverse(o => { if (o.geometry) o.geometry.dispose(); }); dg = null; floor.visible = true; view('capraz'); return; }
      dg = new T.Group(); const B = (x, y, z, w, h, d, mat) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.set(x + w / 2, y + h / 2, z + d / 2); o.castShadow = o.receiveShadow = true; dg.add(o); return o; }, P = (c, r, me) => new T.MeshStandardMaterial({ color: c, roughness: r == null ? .6 : r, metalness: me || 0 });
      const wood = new T.MeshStandardMaterial({ roughness: .55, map: srgb(tex(512, 512, (x, w, h) => { x.fillStyle = '#7a5636'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${40 + Math.random() * 50 | 0},${25 + Math.random() * 25 | 0},10,${.05 + Math.random() * .12})`; x.lineWidth = .5 + Math.random() * 2; const y0 = Math.random() * h; x.beginPath(); x.moveTo(0, y0); x.bezierCurveTo(w * .3, y0 + Math.random() * 14 - 7, w * .7, y0 + Math.random() * 14 - 7, w, y0 + Math.random() * 8 - 4); x.stroke(); } })) });
      const y0 = -14.4, z0 = -1080, z1 = 380; B(-420, y0 - 32, z0, 900, 32, z1 - z0, wood); [[-400, z0 + 20], [-400, z1 - 70], [430, z0 + 20], [430, z1 - 70]].forEach(q => B(q[0], y0 - 752, q[1], 50, 720, 50, P(0x15171b, .5, .6)));
      const fl = new T.Mesh(new T.PlaneGeometry(6000, 6000), P(0x1b1e24, .9)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, y0 - 752, 0); fl.receiveShadow = true; dg.add(fl);
      const mz = -560, mw = 614, mh = 366; B(110, y0, mz - 120, 190, 8, 240, P(0x17191d, .4, .7)); B(190, y0, mz - 20, 26, 150, 40, P(0x17191d, .4, .7)); B(150, y0 + 95, mz - mw / 2, 22, mh, mw, P(0x0d0e11, .45));
      const scr = new T.Mesh(new T.PlaneGeometry(mw - 16, mh - 16), new T.MeshBasicMaterial({ map: srgb(tex(512, 300, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#16324f'); gr.addColorStop(.5, '#2b5d8a'); gr.addColorStop(1, '#0f2238'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 34px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('27 inç monitör', w / 2, h / 2 + 10); })) })); scr.rotation.y = -Math.PI / 2; scr.position.set(149.5, y0 + 95 + mh / 2, mz); dg.add(scr);
      B(-300, y0, mz - 220, 135, 22, 440, P(0x1c1e23, .6)); for (let r = 0; r < 5; r++) for (let c2 = 0; c2 < 14; c2++) B(-292 + r * 25, y0 + 22, mz - 212 + c2 * 30.4, 20, 5, 25, P(0x2c3038, .7)); B(-285, y0, mz + 290, 110, 3, 260 > 0 ? 250 : 0, P(0x101114, .9)); const ms = new T.Mesh(new T.SphereGeometry(1, 24, 16), P(0x202329, .4)); ms.scale.set(58, 19, 33); ms.position.set(-230, y0 + 14, mz + 400); ms.castShadow = true; dg.add(ms);
      sc.add(dg); floor.visible = false; const kd = Math.max(1, 1.35 / (cam.aspect || 1)); ctl.target.set(120, 170, -330); cam.position.set(120 - 1870 * kd, 170 + 590 * kd, -330 - 1170 * kd); ctl.update(); };
    const snap = (sp, w, h) => { try { const pos = cam.position.clone(), tg = ctl.target.clone(), f0 = first; first = true; set(sp); R.setPixelRatio(1); R.setSize(w, h, false); if (comp) comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); view('capraz'); comp && !low ? comp.render() : R.render(sc, cam); const u = cv.toDataURL('image/jpeg', .86); first = f0; size(); cam.position.copy(pos); ctl.target.copy(tg); ctl.update(); return u; } catch (e) { return ''; } };
    return { heat, desk, snap, view, set, attach, play, quality, zoom: k => { const o = cam.position.clone().sub(ctl.target).multiplyScalar(1 / k); cam.position.copy(ctl.target).add(o); ctl.update(); }, warns: () => m.warns, canvas: cv };
  }
  g.KSGL = { build, stage };
})(window);
