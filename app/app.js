/* Kasa sihirbazı arayüzü */ /* WIRED-1 */ /* WIRED-2 */ /* WIRED-3 */ /* WIRED-4 */ /* WIRED-5 */ /* WIRED-6 */ /* WIRED-7 */
(function () {
  const { DB, issues, evalItem, power, fps, bottleneck, advise, PRESET } = KS, IMG = window.IMG || {}, SPR = window.SPR || { map: {}, pr: {} };
  const PRC = id => SPR.pr[id] || null, TL = t => '₺'.repeat(t) ;
  const PX = id => (SPR.px && SPR.px[id]) || null;
  /* a'nın b'ye göre fiyat farkı (%). İkisinden biri tahminse ≈ ile gösterilir */
  const pdiff = (a, b) => { const x = PX(a), y = PX(b); if (!x || !y) return null; return { d: Math.round((x[0] / y[0] - 1) * 100), est: !(x[1] && y[1]) }; };
  const pword = (r, same) => r == null ? '' : Math.abs(r.d) < 2 ? same : `${r.est ? '≈ ' : ''}%${Math.abs(r.d)} ${r.d > 0 ? 'pahalı' : 'ucuz'}`;
  const LINES = [[/founders|limited edition|reference|referans/i, 'Referans', 'Çip üreticisinin kendi tasarımı; ölçüsü ve soğutması ortalamadır.'],
    [/astral|matrix/i, 'En üst', 'Serinin en büyük ve en pahalı soğutucusu; en düşük sıcaklık ve ses, en uzun gövde.'],
    [/rog|strix|suprim|aorus|nitro\+|red devil|taichi|gamerock|phantom(?! gaming)|ichill|amp extreme|mercury|vanguard|bifrost/i, 'Üst', 'Markanın üst serisi: daha büyük soğutucu, daha sessiz çalışma, RGB ve fabrika hız ayarı. Kasada daha çok yer ister.'],
    [/tuf|gaming trio|gaming x|gaming oc|hellhound|merc|steel legend|jetstream|trinity|amp|pure|aero|qick|quicksilver|x3|phoenix gs|duke|elite/i, 'Orta', 'Orta seri: 3 fanlı sağlam soğutma, makul ses; üst seriye göre daha sade ve daha ucuz.'],
    [/itx|mini|low.?profile|\blp\b|sff|twin edge|phoenix|stormx/i, 'Kompakt', 'Küçük kasalar için kısa gövde; soğutucu küçük olduğundan yük altında daha sesli ve sıcak çalışır.'],
    [/dual|ventus|shadow|windforce|eagle|pulse|fighter|reaper|swift|swft|challenger|prime|twin|ghost|inspire|armor|turbo|pegasus|verto/i, 'Giriş', 'Serinin sade ve uygun fiyatlı modeli: yeterli soğutma, RGB yok ya da az, genelde daha kısa gövde.']];
  const lineInfo = v => { const l = LINES.find(x => x[0].test(v.line)); return l ? [l[1], l[2]] : v.fans >= 3 ? ['Orta', '3 fanlı soğutma; ses ve sıcaklık dengelidir.'] : ['Giriş', `${v.fans} fanlı sade model.`]; };
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STEPS = [['goal', 'Hedef'], ['case', 'Kasa'], ['cpu', 'İşlemci'], ['mobo', 'Anakart'], ['ram', 'Bellek'], ['gpu', 'Ekran kartı'], ['cool', 'Soğutucu'], ['sto', 'Depolama'], ['psu', 'Güç kaynağı'], ['sum', 'Özet']];
  const CATS = ['case', 'cpu', 'mobo', 'ram', 'gpu', 'cool', 'sto', 'psu'];
  const CN = { case: 'Kasa', cpu: 'İşlemci', mobo: 'Anakart', ram: 'Bellek', gpu: 'Ekran kartı', cool: 'Soğutucu', sto: 'Depolama', psu: 'Güç kaynağı' };
  const INTRO = {
    case: 'Kasa; anakart boyutunu, ekran kartı uzunluğunu ve soğutucu yüksekliğini belirler. İstersen bu adımı atlayıp sonra dönebilirsin.',
    cpu: 'Soket, anakart ve bellek türünü belirler. Oyun endeksi 1080p ölçümlerine dayanır (Ryzen 7 9850X3D = 100).',
    mobo: 'İşlemcinin soketine ve nesline uymayan anakartlar nedenleriyle birlikte soluk görünür.',
    ram: 'Anakartın bellek türü (DDR4 / DDR5) ve yuva sayısı burada süzülür. İki modüllü kit seçmek çift kanal sağlar.',
    gpu: 'Önce kart modelini, sonra üretici varyantını seç. Kasaya sığıp sığmadığı varyantın uzunluğuna göre denetlenir.',
    cool: 'Hava soğutucularda kasa yüksekliği, sıvı soğutmada radyatör yeri denetlenir. Kapasite işlemcinin azami gücüyle karşılaştırılır.',
    sto: 'Oyunlar için NVMe SSD yeterlidir; Gen3 ile Gen4 arasında yükleme farkı hissedilmez.',
    psu: 'Önerilen güç: (işlemci azami gücü + ekran kartı + 75 W) × 1,2 ve kart üreticisinin önerisinden az olamaz.'
  };
  const S = { step: 0, goal: { res: 1440, hz: 144, games: ['cp2077', 'cs2', 'wukong', 'gowr'], preset: 'ultra', rt: false, up: 'off', fg: 0, target: 0, uses: [], showTL: true, tlDef: 1, budget: 0, bmin: 0, upb: 0, view: 'grid', purpose: 'oyun', prio: 'denge', saleOnly: true }, cmpSel: {}, cmpOpen: null, smart: null, sel: {}, chip: null, q: '', f: {}, hide: false, realOnly: false, limit: 48, allGames: false, cmp: null, detail: null, saved: [] };
  const SKEY = 'kasa-sistemler-v1';
  try { S.saved = JSON.parse(localStorage.getItem(SKEY) || '[]') || []; } catch (e) { }
  const saveList = () => { try { localStorage.setItem(SKEY, JSON.stringify(S.saved)); } catch (e) { } };
  const selIds = () => { const o = {}; for (const c of CATS) if (S.sel[c]) o[c] = S.sel[c].id; return o; };
  const fromIds = ids => { const o = {}; for (const c of CATS) if (ids[c] && DB[c + 'By'][ids[c]]) o[c] = DB[c + 'By'][ids[c]]; return o; };
  const KEY = 'kasa-sihirbazi-v1';
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) { Object.assign(S.goal, d.goal || {}); if (!S.goal.tlDef) { S.goal.showTL = true; S.goal.tlDef = 1; } S.step = d.step || 0; for (const c of CATS) if (d.sel && d.sel[c] && DB[c + 'By'][d.sel[c]]) S.sel[c] = DB[c + 'By'][d.sel[c]]; S.goal.games = S.goal.games.filter(g => DB.gameBy[g]); }
  } catch (e) { }
  const save = () => { try { const sel = {}; for (const c of CATS) if (S.sel[c]) sel[c] = S.sel[c].id; localStorage.setItem(KEY, JSON.stringify({ goal: S.goal, sel, step: S.step })); } catch (e) { } };

  /* ---------- çizimler ---------- */
  const VC = { N: '#8bd450', A: '#ff6b5e', I: '#5aa9ff' };
  const svg = b => `<svg viewBox="0 0 160 100" aria-hidden="true">${b}</svg>`;
  const ART = {
    gpu(v) {
      const c = v.chip, col = VC[c.v], w = Math.max(70, Math.min(150, 70 + (v.len - 160) / 200 * 80)), x = (160 - w) / 2, n = v.fans, r = Math.min(17, w / n / 2 - 3);
      let f = ''; for (let i = 0; i < n; i++) { const cx = x + w / n * (i + .5); f += `<circle cx="${cx}" cy="51" r="${r}" fill="#0c1016" stroke="#3b475c" stroke-width="1.5"/><circle cx="${cx}" cy="51" r="${r * .28}" fill="${col}"/><path d="M${cx} ${51 - r + 2}A${r - 2} ${r - 2} 0 0 1 ${cx + r - 2} 51M${cx} ${51 + r - 2}A${r - 2} ${r - 2} 0 0 1 ${cx - r + 2} 51" stroke="#55627a" stroke-width="2" fill="none"/>`; }
      return svg(`<rect x="${x - 5}" y="24" width="5" height="54" rx="1.5" fill="#7b8698"/><rect x="${x}" y="30" width="${w}" height="42" rx="7" fill="#1c2431" stroke="${col}" stroke-width="1.6"/><rect x="${x + 6}" y="72" width="${w * .45}" height="5" fill="#c9a24a"/>${f}<rect x="${x + w - 16}" y="33" width="10" height="3" rx="1.5" fill="${col}"/>`);
    },
    cpu(c) {
      const col = c.brand === 'AMD' ? '#e0563f' : '#3f8cff', m = c.name.match(/Ryzen (\d)|i(\d)-|Ultra (\d)/), t = !m ? c.name[0] : c.brand === 'AMD' ? 'R' + m[1] : m[2] ? 'i' + m[2] : 'U' + m[3];
      let p = ''; for (let i = 0; i < 9; i++) p += `<rect x="${47 + i * 7.6}" y="14" width="4" height="5" fill="#c9a24a"/><rect x="${47 + i * 7.6}" y="81" width="4" height="5" fill="#c9a24a"/><rect x="42" y="${19 + i * 7.6 - 3}" width="5" height="4" fill="#c9a24a"/><rect x="113" y="${19 + i * 7.6 - 3}" width="5" height="4" fill="#c9a24a"/>`;
      return svg(`${p}<rect x="47" y="19" width="66" height="62" rx="6" fill="#222b3a" stroke="#55627a"/><rect x="55" y="27" width="50" height="46" rx="4" fill="${col}"/><text x="80" y="58" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="24" fill="#fff">${t}</text>${c.x3d ? '<text x="80" y="69" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="600" font-size="9" fill="#fff">X3D</text>' : ''}`);
    },
    mobo(m) {
      const d = { A: [74, 88], M: [74, 72], I: [54, 54], E: [92, 88] }[m.form], w = d[0], h = d[1], x = (160 - w) / 2, y = (100 - h) / 2, col = m.socket[0] === 'A' ? '#e0563f' : '#3f8cff';
      let r = ''; for (let i = 0; i < m.dimm; i++) r += `<rect x="${x + w - 10 - i * 5}" y="${y + 8}" width="3" height="${Math.min(34, h - 22)}" fill="#8a96aa"/>`;
      let s = ''; for (let i = 0; i < (m.form === 'I' ? 1 : m.form === 'M' ? 2 : 3); i++) s += `<rect x="${x + 8}" y="${y + h - 12 - i * 10}" width="${w * .55}" height="4" rx="1" fill="${i ? '#4a5568' : '#c9a24a'}"/>`;
      return svg(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#18222b" stroke="#3b475c"/><rect x="${x + 10}" y="${y + 9}" width="24" height="24" rx="2" fill="#2a3444" stroke="${col}" stroke-width="1.5"/><rect x="${x + 4}" y="${y + 5}" width="4" height="30" fill="#5d6a80"/>${r}${s}`);
    },
    ram(r) {
      let o = ''; const n = Math.min(4, r.n), x0 = 80 - n * 11;
      for (let i = 0; i < n; i++) o += `<g transform="translate(${x0 + i * 22} 0) rotate(-8 10 50)"><rect x="3" y="20" width="14" height="60" rx="2" fill="#262f3f" stroke="#55627a"/><rect x="3" y="20" width="14" height="${r.rgb ? 10 : 6}" rx="2" fill="${r.rgb ? 'url(#rg)' : '#8a96aa'}"/><rect x="5" y="78" width="10" height="4" fill="#c9a24a"/></g>`;
      return svg(`<defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#ff5d6c"/><stop offset=".5" stop-color="#f5c04a"/><stop offset="1" stop-color="#56c7f2"/></linearGradient></defs>${o}<text x="80" y="96" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="600" font-size="10" fill="#93a0b5">${r.type}</text>`);
    },
    case(c) {
      const h = { F: 92, M: 82, U: 68, I: 50 }[c.type], w = c.type === 'I' ? 62 : 54, x = (160 - w) / 2, y = 96 - h;
      let front = ''; if (c.look === 'm') for (let i = 0; i < 6; i++) front += `<rect x="${x + 4}" y="${y + 8 + i * (h - 16) / 6}" width="9" height="2" fill="#55627a"/>`;
      if (c.look === 'w') for (let i = 0; i < 4; i++) front += `<rect x="${x + 3 + i * 3}" y="${y + 6}" width="2" height="${h - 12}" fill="#b98352"/>`;
      let fans = ''; const n = Math.min(3, c.fans); for (let i = 0; i < n; i++) fans += `<circle cx="${x + w - 12}" cy="${y + 14 + i * 17}" r="6" fill="none" stroke="#56c7f2" stroke-width="1.5" opacity=".8"/>`;
      return svg(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#1a212d" stroke="#55627a" stroke-width="1.5"/><rect x="${x + 16}" y="${y + 5}" width="${w - 21}" height="${h - 10}" rx="3" fill="${c.look === 'g' ? '#22344a' : '#202938'}" stroke="#3b475c"/>${front}${fans}<rect x="${x + 6}" y="96" width="8" height="3" fill="#55627a"/><rect x="${x + w - 14}" y="96" width="8" height="3" fill="#55627a"/>`);
    },
    cool(c) {
      if (c.air) {
        const h = Math.max(22, Math.min(70, c.height * .42)), y = 86 - h, tw = c.fans > 1 ? 2 : 1; let o = '';
        for (let t = 0; t < tw; t++) { const x = 80 - (tw * 30) / 2 + t * 32; o += `<rect x="${x}" y="${y}" width="26" height="${h}" rx="2" fill="#2b3545" stroke="#6b788f"/>`; for (let i = 1; i < h / 5; i++) o += `<path d="M${x} ${y + i * 5}h26" stroke="#55627a"/>`; }
        return svg(`${o}<rect x="62" y="86" width="36" height="6" rx="1" fill="#c98a4a"/><circle cx="${tw > 1 ? 80 : 66}" cy="${y + h / 2}" r="${Math.min(14, h / 2 - 2)}" fill="#0c1016" stroke="${c.rgb ? '#56c7f2' : '#6b788f'}" stroke-width="1.5"/>`);
      }
      const w = { 120: 40, 240: 76, 280: 86, 360: 112, 420: 128 }[c.rad], x = (160 - w) / 2, n = c.fans; let f = '';
      for (let i = 0; i < n; i++) f += `<circle cx="${x + w / n * (i + .5)}" cy="34" r="${Math.min(15, w / n / 2 - 2)}" fill="#0c1016" stroke="${c.rgb ? '#56c7f2' : '#6b788f'}" stroke-width="1.5"/>`;
      return svg(`<rect x="${x}" y="16" width="${w}" height="36" rx="4" fill="#1c2431" stroke="#55627a"/>${f}<path d="M${x + 10} 52C${x + 10} 80 60 70 72 80M${x + 20} 52C${x + 20} 70 66 62 80 74" stroke="#3b475c" stroke-width="3.5" fill="none"/><circle cx="84" cy="82" r="13" fill="#222b3a" stroke="#ff8a3d" stroke-width="1.5"/>`);
    },
    sto(s) {
      if (s.nvme) return svg(`<rect x="30" y="38" width="100" height="24" rx="2" fill="#18222b" stroke="#55627a"/><rect x="38" y="43" width="20" height="14" fill="#2f3a4c"/><rect x="62" y="43" width="20" height="14" fill="#2f3a4c"/><rect x="88" y="45" width="12" height="10" fill="#56c7f2" opacity=".7"/><rect x="24" y="42" width="6" height="16" fill="#c9a24a"/><circle cx="124" cy="50" r="3" fill="#0c1016" stroke="#8a96aa"/>`);
      if (s.type === 'S') return svg(`<rect x="44" y="22" width="72" height="56" rx="5" fill="#222b3a" stroke="#6b788f"/><rect x="54" y="34" width="52" height="16" rx="2" fill="#2f3a4c"/><text x="80" y="66" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="600" font-size="10" fill="#93a0b5">SATA</text>`);
      return svg(`<rect x="40" y="14" width="80" height="72" rx="5" fill="#2a3342" stroke="#6b788f"/><circle cx="80" cy="46" r="24" fill="#8a96aa"/><circle cx="80" cy="46" r="6" fill="#2a3342"/><path d="M104 76L86 52" stroke="#1a212d" stroke-width="4" stroke-linecap="round"/>`);
    },
    psu(p) {
      const s = p.form === 'S', w = s ? 70 : 92, h = s ? 46 : 58, x = (160 - w) / 2, y = (100 - h) / 2;
      return svg(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#1c2431" stroke="#6b788f"/><circle cx="${x + h / 2}" cy="50" r="${h / 2 - 6}" fill="#0c1016" stroke="#55627a"/><circle cx="${x + h / 2}" cy="50" r="5" fill="#ff8a3d"/><text x="${x + w - 6}" y="55" text-anchor="end" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="15" fill="#e8edf5">${p.watt}W</text>`);
    }
  };
  const UIMG = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('kasa-img-') === 0) UIMG[k.slice(9)] = localStorage.getItem(k); } } catch (e) { }
  const sprite = m => { const s = Math.floor(m[0] / SPR.per), i = m[0] % SPR.per; return `<div class="spw"><div class="spi" style="background-image:url(spr/s${s}.jpg);background-position:${(i % SPR.cols) / (SPR.cols - 1) * 100}% ${Math.floor(i / SPR.cols) / (SPR.rows - 1) * 100}%"></div>${m[1] ? '<i class="apx">≈ benzer model görseli</i>' : ''}</div>`; };
  const art = (cat, it, id) => { const m = SPR.map[id], ref = !UIMG[id] && !m && !IMG[id] && cat === 'gpu' && it && it.chip && IMG[it.chip.id], src = UIMG[id] || (m && !m[1] ? null : IMG[id]) || ref; return (src ? `<img src="${src}" alt="" loading="lazy"${ref ? ' class="ref"' : ''}>${ref ? '<i class="apx">≈ referans kart görseli</i>' : ''}` : m ? sprite(m) : ART[cat](it)) + `<span class="imgact">${cat !== 'gpu' || !it.chip || id !== it.chip.id ? `<span role="button" tabindex="0" data-det="${cat}:${id}">Ayrıntı</span>` : ''}<span role="button" tabindex="0" data-img="${id}">${UIMG[id] ? 'Resmi kaldır' : 'Resim ekle'}</span>${UIMG[id] ? '' : `<a href="https://www.google.com/search?udm=2&q=${encodeURIComponent((cat === 'gpu' && it.chip && id === it.chip.id ? it.chip.full : it.name).replace(/\(.*?\)/g, ''))}" target="_blank" rel="noopener">Görsel ara</a>`}</span>`; };

  /* ---------- rozetler ---------- */
  const gb = n => n >= 1000 ? (n / 1000) + ' TB' : n + ' GB';
  const B = {
    case: c => [[c.typeName, 'hi'], [`Ekran kartı ≤ ${c.gpuMax} mm`], [`Soğutucu ≤ ${c.coolMax} mm`], [c.rads.length ? `Radyatör ≤ ${Math.max(...c.rads)} mm` : 'Sıvı soğutma yok'], [c.fans ? `${c.fans} fan dahil` : 'Fansız'], c.approx && ['≈ ölçü', 'ap']],
    cpu: c => [[c.socket, 'hi'], [`${c.cores} çekirdek / ${c.threads} iş parçacığı`], [`${c.tdp} W`], [`Oyun endeksi ${c.est ? '≈' : ''}${c.idx}`, 'cy'], c.igpu && ['Dahili grafik'], c.box && ['Kutu soğutuculu']],
    mobo: m => [[m.socket, 'hi'], [m.chipset], [m.formName], [m.ramType, 'cy'], [`${m.dimm} RAM yuvası`], [`${m.m2} M.2`], m.wifi && ['Wi-Fi'], m.vrm === 3 && ['Güçlü VRM']],
    ram: r => [[`${r.total} GB`, 'hi'], [r.type, 'cy'], [`${r.n} modül`], [`${r.speed} MHz`], [`CL${r.cl}`], [r.prof === 'XE' ? 'XMP + EXPO' : r.prof === 'E' ? 'EXPO' : 'XMP'], r.rgb && ['RGB']],
    chip: c => [[`${c.vram} GB ${c.vtype}`, 'hi'], [`${c.tdp} W`], [`PCIe ${c.gen}.0 x${c.lanes}`], [c.up, 'cy'], [c.rtHw ? 'Işın izleme' : 'RT yok'], [String(c.year)]],
    gpu: v => [[`${v.fans} Fan`, 'hi'], [`${v.approx ? '≈ ' : ''}${v.len} mm`], [`${v.slots} slot`], [`${v.chip.vram} GB`, 'cy'], [v.chip.conn === '12V' ? '12V-2x6' : v.chip.conn === 'none' ? 'Ek güç yok' : v.chip.conn.replace('x', '×') + '-pin']],
    cool: c => c.box ? [['Kutu', 'hi'], ['≈ 95 W']] : c.air ? [['Hava', 'hi'], [`${c.approx ? '≈ ' : ''}${c.height} mm`], [`≈ ${c.cap} W`], [`${c.fans} fan`], c.rgb && ['RGB']] : [['Sıvı', 'hi'], [`${c.rad} mm radyatör`, 'cy'], [`≈ ${c.cap} W`], [`${c.fans} fan`], c.rgb && ['RGB']],
    sto: s => [[gb(s.gb), 'hi'], [s.typeName, 'cy'], [`${s.read} MB/sn okuma`]],
    psu: p => [[`${p.watt} W`, 'hi'], [p.rating === 'Standard' ? 'Sertifika belirtilmemiş' : `80+ ${p.rating}`], [p.formName], [p.atx >= 3 ? `ATX ${p.atx.toFixed(1)}` : 'ATX 2.x', p.atx >= 3 ? 'cy' : ''], p.native && ['12V-2x6 kablo'], [`${p.approx ? '≈ ' : ''}${p.pcie8}×8-pin`]]
  };
  const badges = l => `<div class="bd">${l.filter(Boolean).map(b => `<span class="b ${b[1] || ''}">${esc(b[0])}</span>`).join('')}</div>`;
  const PF = ['Fiyat', x => PRC(x.id) ? TL(PRC(x.id)[0]) : null], SF = ['Satış', x => preal(x) ? 'Satışta (ilan fiyatlı)' : 'Satışta ilan yok'], bk = (v, l, u) => { for (const b of l) if (v < b) return `${b} ${u} altı`; return `${l[l.length - 1]} ${u} ve üstü`; };
  const FAC = {
    case: [['Tip', c => c.typeName], ['Ön panel', c => ({ m: 'Mesh', g: 'Cam', w: 'Kapalı / ahşap' }[c.look])], ['Dahili fan', c => c.fans >= 4 ? '4 ve üstü' : String(c.fans)], ['Radyatör', c => c.rads.length ? Math.max(...c.rads) + ' mm\'ye kadar' : 'Yok'], ['Kart payı', c => bk(c.gpuMax, [300, 340, 380, 420], 'mm')], ['Marka', c => c.brand], PF, SF],
    cpu: [['Marka', c => c.brand], ['Soket', c => c.socket], ['Nesil', c => c.genName], ['Çekirdek', c => c.cores + ' çekirdek'], ['3D V-Cache', c => c.x3d ? 'X3D' : 'X3D değil'], ['Dahili grafik', c => c.igpu ? 'Var' : 'Yok'], ['Güç', c => bk(c.maxW, [90, 150, 200, 260], 'W')], ['Yıl', c => String(c.year)], PF, SF],
    mobo: [['Soket', m => m.socket], ['Yonga seti', m => m.chipset], ['Boyut', m => m.formName], ['Bellek', m => m.ramType], ['RAM yuvası', m => m.dimm + ' yuva'], ['M.2', m => m.m2 + ' yuva'], ['Wi-Fi', m => m.wifi ? 'Var' : 'Yok'], ['VRM', m => ['', 'Giriş', 'Orta', 'Güçlü'][m.vrm]], ['Marka', m => m.brand], PF, SF],
    ram: [['Tip', r => r.type], ['Kapasite', r => r.total + ' GB'], ['Modül', r => r.n + ' modül'], ['Hız', r => r.speed + ' MHz'], ['Gecikme', r => 'CL' + r.cl], ['Profil', r => r.prof === 'XE' ? 'XMP + EXPO' : r.prof === 'E' ? 'EXPO' : 'XMP'], ['RGB', r => r.rgb ? 'Var' : 'Yok'], ['Marka', r => r.brand], PF, SF],
    gpu: [['Üretici', c => c.vendor], ['Seri', c => c.series], ['VRAM', c => c.vram + ' GB'], ['Güç', c => bk(c.tdp, [120, 200, 300, 400], 'W')], ['Işın izleme', c => c.rtHw ? 'Var' : 'Yok'], ['Kare üretimi', c => c.fg.length ? c.fg.includes(4) ? '4X\'e kadar' : '2X' : 'Yok'], ['Yıl', c => String(c.year)], PF, SF],
    cool: [['Tip', c => c.air ? 'Hava' : 'Sıvı'], ['Radyatör', c => c.rad ? c.rad + ' mm' : null], ['Kapasite', c => bk(c.cap, [150, 200, 250, 300], 'W')], ['Fan', c => c.fans + ' fan'], ['RGB', c => c.rgb ? 'Var' : 'Yok'], ['Marka', c => c.brand], PF, SF],
    sto: [['Tip', s => s.typeName], ['Kapasite', s => gb(s.gb)], ['Hız', s => bk(s.read, [600, 3600, 5200, 7500, 10000], 'MB/sn')], ['Marka', s => s.brand], PF, SF],
    psu: [['Güç', p => p.watt < 650 ? '650 W altı' : p.watt < 850 ? '650–800 W' : p.watt < 1000 ? '850 W' : '1000 W ve üstü'], ['Sertifika', p => p.rating === 'Standard' ? 'Belirtilmemiş' : p.rating], ['Boyut', p => p.formName], ['Standart', p => p.atx >= 3 ? 'ATX 3.x' : 'ATX 2.x'], ['12V-2x6', p => p.native ? 'Var' : 'Yok'], ['Marka', p => p.brand], PF, SF]
  };

  /* ---------- durum ---------- */
  function chipEval(c) {
    let best = null, shortest = null;
    for (const v of c.variants) { const e = tgt('gpu', v, evalItem('gpu', v, S.sel)); e.v = v; if (!best || rank(e.st) < rank(best.st)) best = e; if (!shortest || v.len < shortest.v.len) shortest = e; }
    return best.st === 'err' ? shortest : best;
  }
  const rank = s => ({ ok: 0, warn: 1, err: 2 }[s]);
  function tgt(cat, it, e) {
    const T = S.goal.target; if (!T || e.st === 'err' || (cat !== 'gpu' && cat !== 'cpu')) return e;
    const g = pgame('res'), s2 = Object.assign({}, S.sel); s2[cat] = it; if (cat === 'cpu' && !s2.gpu) s2.gpu = DB.chipBy.rtx5090.variants[0];
    const r = fps(s2, S.goal, g); if (r.na) return e;
    const v = cat === 'cpu' ? Math.min(r.cpu, r.fps) : r.fps;
    if (v < T) { e.warn.unshift({ msg: `Hedefin ${T} FPS; ${g.name} oyununda ${cat === 'cpu' ? 'işlemci tavanı' : 'bu kartla'} ≈ ${Math.round(v)} FPS.` }); e.st = 'warn'; }
    return e;
  }
  const others = cat => CATS.some(c => c !== cat && S.sel[c]);
  const sttText = (e, cat) => e.st === 'err' ? e.err[0].msg : e.st === 'warn' ? e.warn[0].msg : others(cat) ? 'Seçtiklerinle uyumlu' : 'Seçilebilir';

  /* ---------- görünümler ---------- */
  function seg(key, opts, cur) { return `<div class="seg" data-seg="${key}">${opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${String(o[0]) === String(cur)}">${esc(o[1])}</button>`).join('')}</div>`; }
  const EXP = {
    res: 'Çözünürlük arttıkça görüntü netleşir ve yük ekran kartına biner. 4K, 1080p\'nin dört katı piksel demektir: FPS yarının altına iner, 12 GB\'tan az VRAM zorlanır. Buna karşılık işlemci darboğazı 4K\'da azalır, 1080p\'de artar.',
    hz: 'Monitörün saniyede gösterebildiği kare sayısı. FPS\'i değiştirmez; FPS bu değerin üstüne çıksa da ekranda fazlasını göremezsin. İşlemci tavanı monitör Hz\'inin üstündeyse darboğaz uyarısı verilmez.',
    preset: 'Düşük ayar dokuları, gölgeleri ve efektleri sadeleştirir: FPS artar, görüntü kabalaşır. Ultra ile Yüksek arasındaki görsel fark çoğu oyunda küçüktür ama FPS farkı hissedilir.',
    rt: 'Işın izleme (RTX) ışığı, gölgeleri ve yansımaları gerçek ışın hesabıyla çizer: su, cam ve metal yüzeylerde gerçekçi yansımalar görürsün. Karşılığında FPS oyuna göre %20–50 düşer; AMD ve eski kartlarda kayıp daha büyüktür. Yalnızca destekleyen oyunlarda etkilidir.',
    up: 'Oyun daha düşük çözünürlükte çizilir, yapay zekâ onu ekran çözünürlüğüne büyütür. Kalite modunda fark zor seçilir; Performans modunda ince detaylar bulanıklaşır, hareket hâlinde titreme görülebilir. İşlemci tavanını yükseltmez; e-spor oyunlarında hesaba katılmaz.',
    target: 'İstediğin en düşük FPS. Seçtiğin ilk oyunda bu değere ulaşamayan ekran kartları ve işlemciler listede uyarıyla işaretlenir.',
    fg: 'Yapay zekâ gerçek karelerin arasına ara kareler ekler. Görüntü akıcılaşır ama oyunun tepki hızı temel FPS\'te kalır ve gecikme artar; hızlı sahnelerde bozulma olabilir. Temel FPS 60\'ın altındaysa önerilmez. 3X ve 4X yalnızca RTX 50 serisinde vardır.'
  };
  const REF = { cpu: DB.cpuBy['ryzen-7-7800x3d'], gpu: DB.chipBy.rtx5070.variants[0] };
  function pgame(key) {
    const gs = (S.goal.games.length ? S.goal.games : ['cp2077']).map(id => DB.gameBy[id]).filter(g => !g.noPc);
    return (key === 'rt' ? gs.find(g => g.rt && !g.rtReq) : key === 'up' || key === 'fg' ? gs.find(g => !g.light && !g.cap) : gs[0]) || DB.gameBy.cp2077;
  }
  const gval = (k, v) => k === 'rt' || k === 'showTL' ? v === '1' : k === 'preset' || k === 'up' || k === 'purpose' || k === 'prio' ? v : +v;
  function pv(key, vals, cur) {
    if (key === 'target') return '';
    const ref = !S.sel.gpu, sel = ref ? REF : S.sel, g = pgame(key);
    if (key === 'hz') { const r = fps(sel, S.goal, g); if (r.na) return ''; const f = Math.round(r.fps); return `<p class="pv"><b>${esc(g.name)}${ref ? ' · örnek sistem' : ''}:</b> ≈ ${f} FPS. ${f >= S.goal.hz ? `<span class="cur">${S.goal.hz} Hz monitörü dolduruyor</span>; fazlası ekranda görünmez.` : `<span class="cur">${S.goal.hz} Hz monitörü doldurmuyor</span>; ekranda en fazla ${f} kare görürsün.`}</p>`; }
    const parts = vals.map(([v, l]) => { const o = Object.assign({}, S.goal); o[key] = gval(key, String(v)); const r = fps(sel, o, g); return `<span class="${String(cur) === String(v) ? 'cur' : ''}">${l} ${r.na ? '—' : '≈ ' + Math.round(r.fps)}</span>`; });
    return `<p class="pv"><b>${esc(g.name)}${ref ? ' · örnek sistem' : ''}:</b> ${parts.join(' · ')} FPS</p>`;
  }
  function optsBlock(explain, keys) {
    const g = S.goal, chip = S.sel.gpu && S.sel.gpu.chip;
    const fgo = [[0, 'Kapalı'], [2, '2X']]; if (!chip || chip.fg.includes(3)) fgo.push([3, '3X'], [4, '4X']);
    const rows = [['res', 'Çözünürlük', [[1080, '1080p'], [1440, '1440p'], [2160, '4K']], g.res], ['hz', 'Monitör yenileme hızı', [60, 75, 120, 144, 165, 240, 360].map(h => [h, h + ' Hz']), g.hz],
    ['preset', 'Grafik ayarı', Object.entries(PRESET).map(([k, v]) => [k, v.n]), g.preset], ['rt', 'Işın izleme (ray tracing)', [['0', 'Kapalı'], ['1', 'Açık']], g.rt ? '1' : '0'],
    ['up', 'Ölçekleme (DLSS / FSR / XeSS)', [['off', 'Kapalı'], ['quality', 'Kalite'], ['balanced', 'Dengeli'], ['performance', 'Performans']], g.up], ['fg', 'Kare üretimi (frame generation)', fgo, g.fg], ['target', 'Hedef FPS', [[0, 'Yok'], [60, '60'], [100, '100'], [144, '144'], [240, '240']], g.target || 0]];
    return `<div class="opts ${explain ? 'wide' : ''}">${rows.filter(r => !keys || keys.includes(r[0])).map(r => `<div><span>${r[1]}</span>${seg(r[0], r[2], r[3])}${explain ? `<p class="ex">${EXP[r[0]]}</p>` : ''}${pv(r[0], r[2], r[3])}</div>`).join('')}</div>${explain && !S.sel.gpu && !keys ? '<p class="fine" style="margin:12px 0 0">Örnek sistem: Ryzen 7 7800X3D + RTX 5070. Kendi parçalarını seçince değerler senin sistemine göre hesaplanır.</p>' : ''}`;
  }
  const UI = { pcEdit: null, pcw: true, heat: false, desk: false, adv: false, games: false, tab: 'genel', all: false, help: {} };
  function viewGoal() {
    const g = S.goal, by = {}; DB.game.forEach(x => { if (!g.games.includes(x.id)) (by[x.genre] = by[x.genre] || []).push(x); });
    const selG = g.games.map(id => DB.gameBy[id]).filter(Boolean);
    const PT = { oyun: 'Ölçüt seçtiğin oyunlardaki FPS\'tir; Hedef FPS seçtiysen her oyunda onu tutturan kasa aranır.', yayin: 'Oyun FPS\'i ile birlikte yayını kaldıracak çekirdek sayısına bakılır.', yazilim: 'Derleme ve sanal makineler için çekirdek sayısı ve bellek öne alınır; ekran kartı ikinci plandadır.', render: 'Çok çekirdekli işlemci, bol VRAM ve NVIDIA kart öne alınır; bellek 64 GB hedeflenir.', kurgu: 'Çekirdek sayısı, VRAM ve bellek birlikte tartılır; depolama 2 TB hedeflenir.', ai: 'Belirleyici olan VRAM\'dir ve NVIDIA kartlar öne alınır.', ofis: 'İşlemci ve bellek öne alınır; ekran kartına para ayrılmaz.' };
    const game = g.purpose === 'oyun' || g.purpose === 'yayin', mode = !game && g.mode === 'fps' ? 'butce' : g.mode || (g.target && game ? 'fps' : 'butce');
    const R3 = { 1080: '1080p', 1440: '1440p', 2160: '4K' }, hi = t => `<b class="hl">${t}</b>`;
    const sum = `${hi(esc(PURP[g.purpose]))} için, ${hi(R3[g.res] + ' · ' + g.hz + ' Hz')} monitörde${game ? `, ${hi(PRESET[g.preset].n)} ayarda${selG.length ? `, seçtiğin ${hi(selG.length + ' oyunda')}` : ''}` : ''} ${mode === 'fps' ? `${hi('en az ' + (g.target || 60) + ' FPS')} veren en ucuz kasa${g.budget ? `; ${hi(fmtTL(g.budget))} geçilmez` : ''}` : mode === 'max' ? hi('para sınırı olmadan en güçlü kasa') : g.budget ? `${hi((g.bmin ? fmtTL(g.bmin) + ' – ' : '') + fmtTL(g.budget))} bütçeyle en iyi kasa` : 'en güçlü kasa ' + hi('(bütçe yazmadın)')}.`;
    const cta = mode === 'fps' ? `${g.target || 60} FPS veren kasayı topla` : mode === 'butce' && g.budget ? `${fmtTL(g.budget)} bütçeyle kasayı topla` : 'En güçlü kasayı topla';
    const MODES = [['butce', 'Bütçeme göre']].concat(game ? [['fps', 'FPS hedefime göre']] : [], [['max', 'En güçlüsü olsun']]);
    return `<div class="head"><h2>Hedef</h2></div>${UI.hwNew ? `<div class="blk adv"><p style="margin:0"><b>Bilgisayarın tanındı:</b> ${esc(UI.hwNew)}. Parçaları, oyunlardaki FPS'i ve yükseltme önerilerini görmek için <button type="button" class="lnk" id="gopc">kendi bilgisayarına bak</button>.</p></div>` : ''}
    <div class="blk gsum"><small>Toplanacak kasa</small><p>${sum}</p><div class="cta in"><button type="button" class="btn big" id="smart">${cta}</button><button type="button" class="btn sec" data-step="1">Parçaları kendim seçeceğim</button><button type="button" class="btn sec" id="gopc">Kendi bilgisayarım</button><p class="fine" id="smartmsg"></p></div></div>
    <div class="blk grow"><h3><i class="no">1</i>Neye göre toplansın?</h3>${seg('mode', MODES, mode)}
      ${mode === 'butce' ? `<div class="gfld"><span>Bütçen (TL)</span><div class="tools" style="margin:0"><input type="text" id="budget" inputmode="numeric" autocomplete="off" placeholder="en çok, ör. 100.000" value="${fmtN(g.budget)}" aria-label="En çok bütçe"><div class="seg">${[50000, 75000, 100000, 150000, 200000].map(v => `<button type="button" data-bq="${v}" aria-pressed="${g.budget === v}">${v / 1000} bin</button>`).join('')}</div></div><details data-ui="bmin" ${UI.bmin || g.bmin ? 'open' : ''}><summary>Alt sınır da koy</summary><div class="tools" style="margin:6px 0 0"><input type="text" id="bmin" inputmode="numeric" autocomplete="off" placeholder="en az" value="${fmtN(g.bmin)}" aria-label="En az bütçe"><span class="fine">Kasa bu tutarın altına inmez.</span></div></details></div>` : ''}
      ${mode === 'fps' ? `<div class="gfld"><span>Her oyunda en az</span>${seg('target', [[60, '60 FPS'], [100, '100 FPS'], [144, '144 FPS'], [240, '240 FPS']], g.target || 60)}${(g.target || 60) > g.hz ? `<p class="fine keep warn">Monitörün ${g.hz} Hz; ${g.hz} FPS'in üstünü ekranda göremezsin.</p>` : ''}</div><div class="gfld"><span>En çok şu kadar harcarım (isteğe bağlı)</span><div class="tools" style="margin:0"><input type="text" id="budget" inputmode="numeric" autocomplete="off" placeholder="sınır yok" value="${fmtN(g.budget)}" aria-label="En çok bütçe"></div></div>` : ''}
      ${mode === 'max' ? '<p class="fine keep">Para sınırı yok; seçtiğin amaç için en güçlü uyumlu kasa toplanır. Tutarı çok yüksek çıkabilir.</p>' : ''}</div>
    <div class="blk grow"><h3><i class="no">2</i>Monitörün</h3><div class="gtwo"><div class="gfld"><span>Çözünürlük</span>${seg('res', [[1080, '1080p'], [1440, '1440p'], [2160, '4K']], g.res)}</div><div class="gfld"><span>Yenileme hızı</span>${seg('hz', [60, 75, 120, 144, 165, 240, 360].map(h => [h, h + ' Hz']), g.hz)}</div></div>${UI.monNote ? `<p class="fine keep">${esc(UI.monNote)}</p>` : ''}</div>
    ${game ? `<div class="blk grow"><h3><i class="no">3</i>Oyunlar ve grafik ayarı</h3><div class="gfld"><span>Oyunların · ${selG.length}</span><div class="seg" data-games>${selG.map(x => `<button type="button" data-v="${x.id}" aria-pressed="true">${esc(x.name)} ×</button>`).join('') || '<span class="fine">Oyun seçilmedi</span>'}</div>
    <details data-ui="games" ${UI.games ? 'open' : ''}><summary>Oyun ekle</summary>${Object.entries(by).map(([k, l]) => `<p class="count">${k}</p><div class="seg" data-games style="margin-bottom:10px">${l.map(x => `<button type="button" data-v="${x.id}" aria-pressed="false">${esc(x.name)}</button>`).join('')}</div>`).join('')}</details></div>
    <div class="gfld"><span>Grafik ayarı</span>${seg('preset', Object.entries(PRESET).map(([k, v]) => [k, v.n]), g.preset)}</div></div>` : ''}
    <details class="blk fold" data-ui="adv" ${UI.adv ? 'open' : ''}><summary>Diğer ayarlar (kullanım amacı, ışın izleme, DLSS, fiyat gösterimi)</summary>
    <div class="opts wide"><div><span>Ne için?</span>${seg('purpose', Object.entries(PURP), g.purpose)}<p class="ex">${PT[g.purpose] || ''}</p></div><div><span>Öncelik</span>${seg('prio', Object.entries(PRIO), g.prio)}<p class="ex">“Ekran kartı güçlü olsun” dersen bütçenin daha büyük kısmı karta gider; yanına yine o karta yakışan anakart, bellek ve güç kaynağı konur.</p></div></div>
    <div style="margin-top:18px">${optsBlock(true, ['rt', 'up', 'fg'])}</div>
    <div class="opts wide" style="margin-top:18px"><div><span>Fiyat gösterimi</span>${seg('showTL', [['1', 'TL olarak göster'], ['0', 'Yalnızca seviye']], g.showTL ? '1' : '0')}<p class="ex">“Yalnızca seviye” seçilince TL yerine ₺ seviyesi ve yüzde farklar görünür.</p></div>
    <div><span>Oyun dışı kullanım</span><div class="seg" data-uses>${Object.entries(USES).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${g.uses.includes(k)}">${v}</button>`).join('')}</div><p class="ex">Özet sayfasında sistemin bu işlere uygunluğu değerlendirilir.</p></div>
    <div><span>Fiyat seviyesine göre hazır sistem</span><div class="seg">${[1, 2, 3, 4, 5].map(t => `<button type="button" data-auto="${t}">${TL(t)} ${['Giriş', 'Uygun', 'Orta', 'Üst', 'En üst'][t - 1]}</button>`).join('')}</div><p class="ex">Seçtiğin çözünürlüğe göre birbiriyle uyumlu bir sistem kurar; mevcut seçimlerinin yerine geçer.</p></div></div></details>`;
  }
  function pline(cat, it, sel) {
    if (!PX(it.id)) return '';
    let t = '';
    if (cat === 'gpu') { const l = it.chip.variants.filter(v => PX(v.id)); if (l.length < 2) return ''; const ch = l.reduce((a, b) => PX(b.id)[0] < PX(a.id)[0] ? b : a); t = ch === it || PX(ch.id)[0] === PX(it.id)[0] ? 'Bu kartın en ucuz modeli' : 'En ucuz modelden ' + pword(pdiff(it.id, ch.id), 'farksız'); }
    else { const cur = cat === 'chip' ? S.sel.gpu && S.sel.gpu.chip : S.sel[cat]; if (cur && !sel && PX(cur.id)) t = pword(pdiff(it.id, cur.id), null) ? 'Seçtiğinden ' + pword(pdiff(it.id, cur.id), '') : 'Seçtiğinle aynı fiyat seviyesinde'; }
    const p = price(it), fp = fpScore(cat, it), c2 = cat === 'chip' ? 'gpu' : cat;
    let over = '';
    if (S.goal.budget && p != null && cat !== 'chip') { const s2 = Object.assign({}, S.sel); s2[c2] = it; if (total(s2).t > S.goal.budget) over = ' <b class="over">bütçeyi aşar</b>'; }
    const tl = S.goal.showTL && p != null, bits = [tl ? `<b>${preal(it) ? '' : '≈ '}${fmtTL(p)}${cat === 'chip' ? '\'den başlar' : ''}</b>` : '', tl ? '' : t, fp != null ? `F/P ${fp}` : ''].filter(Boolean); return bits.length || over ? `<div class="pxl">${bits.join(' · ')}${over}</div>` : '';
  }
  let REC = {};
  function card(cat, it, e, sel, extra) {
    const rc = REC[it.id], inC = (S.cmpSel[cat] || []).includes(it.id);
    extra = extra || ''; const stx = sttText(e, cat === 'chip' ? 'gpu' : cat);
    return `<div role="button" tabindex="0" class="card ${e.st === 'ok' ? '' : e.st} ${sel ? 'sel' : ''} ${rc ? 'rec' : ''}" data-id="${it.id}" data-cat="${cat}"><div class="art">${art(cat === 'chip' ? 'gpu' : cat, cat === 'chip' ? it.variants[0] : it, it.id)}${PRC(it.id) ? `<span class="prt p${PRC(it.id)[0]}">${TL(PRC(it.id)[0])}</span>` : ''}${rc ? `<span class="rcb" role="button" tabindex="0" title="${esc(rc)}">Önerilen<i>${esc(rc)}</i></span>` : ''}<span class="cmpt ${inC ? 'on' : ''}" role="button" tabindex="0" data-cmp="${cat}:${it.id}">${inC ? '✓ Karşılaştırmada' : '+ Karşılaştır'}</span></div><div class="cb"><div class="nm">${esc(cat === 'chip' ? it.full : it.name)}</div>${extra || ''}${pline(cat, it, sel)}${badges(B[cat](it).filter(Boolean).slice(0, 3))}${e.st === 'ok' && (stx === 'Seçtiklerinle uyumlu' || stx === 'Seçilebilir') ? '' : `<div class="stt">${esc(stx)}</div>`}</div></div>`;
  }
  function varCmp(c) {
    const l = c.variants.filter(v => PX(v.id)).slice().sort((a, b) => PX(a.id)[0] - PX(b.id)[0]); if (l.length < 2) return '';
    const ch = l[0], ex = l[l.length - 1], sp = pdiff(ex.id, ch.id), anyEst = l.some(v => !PX(v.id)[1]), anyReal = l.some(v => PX(v.id)[1]);
    const sh = c.variants.reduce((a, b) => b.len < a.len ? b : a), lo = c.variants.reduce((a, b) => b.len > a.len ? b : a);
    return `<div class="vcmp"><h4>Bu modeller arasındaki fark</h4><p>Hepsi aynı çipi kullanır; oyunlardaki FPS farkı %1–3'ü geçmez. Fark soğutucunun büyüklüğünde (sıcaklık ve ses), gövde ölçüsünde (kasaya sığma), fabrika hız ayarında, görünümde ve fiyattadır.</p>
    <ul class="tips">${l.map(v => { const li = lineInfo(v), d = pdiff(v.id, ch.id); return `<li><div><b>${esc(v.name)} · ${li[0]} seri · ${v === ch || !d.d ? 'en ucuz' : 'en ucuzdan ' + pword(d, 'farksız')}</b><span>${v.fans} fan, ${v.approx ? '≈ ' : ''}${v.len} mm, ${v.slots} slot. ${li[1]}</span></div></li>`; }).join('')}</ul>
    <p class="fine">En ucuz ile en pahalı model arasında ${pword(sp, 'fark yok').replace(/ (pahalı|ucuz)$/, '')} fiyat farkı var.${sh !== lo ? ` En kısa gövde ${esc(sh.line)} (${sh.len} mm), en uzun ${esc(lo.line)} (${lo.len} mm).` : ''} ${anyEst ? (anyReal ? '≈ işaretli farklarda modellerden biri satışta bulunamadı; fark seri sınıfına göre tahmindir.' : 'Bu kart mağazalarda artık yeni satılmıyor; fiyat farkları seri sınıfına göre tahmindir, ikinci elde değişir.') : 'Farklar Aralık 2026 fiyatlarından (en ucuz 5 satıcının ortası) hesaplandı; kampanyalarla değişir.'}</p></div>`;
  }
  function viewList(cat) {
    const isG = cat === 'gpu', src = isG ? DB.chip : DB[cat], q = S.q.toLowerCase().split(/\s+/).filter(Boolean), f = S.f[cat] || {};
    let list = src.filter(it => { const n = (isG ? it.full : it.name).toLowerCase(); return q.every(t => n.includes(t)) && FAC[cat].every((fc, i) => !f[i] || String(fc[1](it)) === f[i]); });
    const allN = list.length; if (S.goal.saleOnly) list = list.filter(it => preal(it) || (isG ? S.sel.gpu && S.sel.gpu.chip === it : S.sel[cat] === it)); const offN = allN - list.length;
    const hasReal = cat === 'case' || cat === 'gpu' || cat === 'cool';
    let rowsE = list.map((it, i) => ({ it, i, e: isG ? chipEval(it) : tgt(cat, it, evalItem(cat, it, S.sel)) }));
    const okN = rowsE.filter(r => r.e.st !== 'err').length;
    let weakN = 0;
    if (cat === 'psu') { const all = rowsE.length; rowsE = rowsE.filter(r => !r.e.err.some(i => /yetmez|8-pin ister|güç kablosu ister/.test(i.msg))); weakN = all - rowsE.length; }
    if (S.hide) rowsE = rowsE.filter(r => r.e.st !== 'err');
    if (S.realOnly && hasReal) rowsE = rowsE.filter(r => isG ? r.it.variants.some(v => !v.approx) : !r.it.approx);
    REC = recs(cat); const pv2 = r => (PRC(r.it.id) || [0, 0])[1], fpv = r => fpScore(isG ? 'chip' : cat, r.it) || 0;
    rowsE.sort((a, b) => (a.e.st === 'err') - (b.e.st === 'err') || (S.sort === 'asc' ? pv2(a) - pv2(b) : S.sort === 'desc' ? pv2(b) - pv2(a) : S.sort === 'fp' ? fpv(b) - fpv(a) : (!!REC[b.it.id] - !!REC[a.it.id]) || rank(a.e.st) - rank(b.e.st) || a.i - b.i));
    const shown = rowsE.slice(0, S.limit), cur = S.sel[cat];
    const fac = FAC[cat].map((fc, i) => { const vals = [...new Set(src.map(fc[1]).filter(v => v != null).map(String))].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true })); return `<select data-fac="${i}" id="fac-${cat}-${i}" aria-label="${fc[0]}"><option value="">${fc[0]}: tümü</option>${vals.map(v => `<option ${f[i] === String(v) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`; }).join('');
    let drawer = '';
    if (isG && S.chip) {
      const c = DB.chipBy[S.chip];
      drawer = `<div class="drawer" id="drawer"><h3>${esc(c.full)} · model seç</h3><p class="ex">1440p ortalama ${c.est ? '≈ ' : ''}${Math.round(c.f[1440])} FPS (ultra, ölçekleme kapalı). ${c.variants.some(v => v.approx) ? '≈ işaretli uzunluklar tahminidir; işaretsiz olanlar ürün sayfalarındaki gerçek ölçüdür.' : 'Ölçüler ürün sayfalarındaki gerçek değerlerdir.'} Modellerin birbirinden farkı ve fiyat karşılaştırması listenin altındadır.</p><div class="grid">${c.variants.map(v => card('gpu', v, evalItem('gpu', v, S.sel), cur && cur.id === v.id)).join('')}</div>${varCmp(c)}</div>`;
    }
    const maxF = 167.3;
    return `<div class="head"><h2>${CN[cat]} seç</h2><p>${INTRO[cat]}</p></div>${drawer}
    <div class="tools"><input type="search" id="q" placeholder="${CN[cat]} ara" value="${esc(S.q)}" aria-label="Ara"><select id="sort" aria-label="Sıralama"><option value="">Sıra: önerilen</option><option value="asc" ${S.sort === 'asc' ? 'selected' : ''}>Ucuzdan pahalıya</option><option value="desc" ${S.sort === 'desc' ? 'selected' : ''}>Pahalıdan ucuza</option>${cat === 'gpu' || cat === 'cpu' ? `<option value="fp" ${S.sort === 'fp' ? 'selected' : ''}>Fiyat/performans</option>` : ''}</select></div>
    <details data-ui="flt" class="flt" ${UI.flt ? 'open' : ''}><summary>Süzgeçler${Object.values(f).filter(Boolean).length ? ' · ' + Object.values(f).filter(Boolean).length + ' seçili' : ''}</summary><div class="tools">${fac} <select id="view" aria-label="Görünüm"><option value="grid">Görünüm: kartlar</option><option value="list" ${S.goal.view === 'list' ? 'selected' : ''}>Görünüm: liste</option></select><label class="chk"><input type="checkbox" id="saleall" ${S.goal.saleOnly ? '' : 'checked'}> Satışta olmayanları da göster${S.goal.saleOnly && offN ? ' (' + offN + ')' : ''}</label><label class="chk"><input type="checkbox" id="hide" ${S.hide ? 'checked' : ''}> Uyumsuzları gizle</label>${hasReal ? `<label class="chk"><input type="checkbox" id="realonly" ${S.realOnly ? 'checked' : ''}> Yalnızca ölçüsü doğrulanmış</label>` : ''}</div></details>
    <p class="count">${list.length} ${isG ? 'model' : 'parça'} · ${okN} uyumlu${isG ? ` · toplam ${DB.gpu.length} kart, ${DB.gpu.filter(v => preal(v)).length} tanesi satışta (modele dokununca kartları açılır)` : ''}${weakN ? ` · zayıf kalan ${weakN} güç kaynağı gizlendi (en az ${power(S.sel).rec} W)` : ''}<button type="button" class="qm" data-help="lst" aria-label="Açıklama" aria-expanded="${!!UI.help.lst}">?</button></p><p class="ex hx ${UI.help.lst ? 'on' : ''}" style="margin:0 0 12px">₺ sayısı göreli fiyat seviyesidir (₺ en ucuz, ₺₺₺₺₺ en pahalı). “Önerilen” rozeti seçtiklerine göre en mantıklı seçenekleri gösterir; üstüne gelince nedenini yazar. F/P fiyat/performans puanıdır (100 en iyi). Karttaki üç rozet en önemli özelliklerdir; tamamı için karta dokunup ayrıntıya bak.</p>
    <div class="grid ${S.goal.view === 'list' ? 'lst' : ''}">${shown.map(r => isG ? card('chip', r.it, r.e, cur && cur.chip.id === r.it.id, `<div class="sub">1440p ort. ${r.it.est ? '≈ ' : ''}${Math.round(r.it.f[1440])} FPS</div><div class="fbar"><u data-w="${Math.min(100, r.it.f[1440] / maxF * 100)}"></u></div>`) : card(cat, r.it, r.e, cur && cur.id === r.it.id)).join('') || '<p class="count">Bu süzgeçlerle parça bulunamadı.</p>'}</div>
    ${rowsE.length > S.limit ? `<button type="button" class="btn sec more" id="more">Daha fazla göster (${rowsE.length - S.limit})</button>` : ''}`;
  }
  const LIM = { gpu: 'Ekran kartı sınırlıyor', cpu: 'İşlemci sınırlıyor', cap: 'Oyunun FPS sınırı' };
  function fpsRows(ids, compact) {
    const res = ids.map(id => ({ g: DB.gameBy[id], r: fps(S.sel, S.goal, DB.gameBy[id]) }));
    const mx = Math.max(60, ...res.map(x => x.r.fps || 0));
    return res.map(({ g, r }) => r.na ? `<div class="fps na"><div><div class="gn">${esc(g.name)}</div></div><div class="num">${esc(r.na)}</div></div>` :
      `<div class="fps"><div><div class="gn">${esc(g.name)}</div><div class="tag">${LIM[r.limiter]}${g.meas ? ' · ölçüme göre' : ''}${r.rtOn ? ' · RT açık' : ''}${r.upOn ? ' · ölçekleme' : ''}${r.fgOn ? ' · kare üretimi (temel ≈ ' + Math.round(r.base) + ')' : ''}</div></div><div class="num">≈ ${Math.round(r.fps)}<small>${Math.round(r.lo)}–${Math.round(r.hi)} FPS · %1 düşük ≈ ${Math.round(r.low)}</small></div><div class="fbar"><u data-w="${Math.min(100, r.fps / mx * 100)}"></u></div>${compact ? '' : r.notes.map(n => `<div class="nt">${esc(n)}</div>`).join('')}</div>`).join('');
  }
  function bnBlock(full) {
    const b = bottleneck(S.sel, S.goal);
    if (!b) return `<span class="pill na">İşlemci ve ekran kartı seç</span>`;
    return `<span class="pill l${b.lvl}">${b.name}</span><div class="gauge"><i style="left:calc(${Math.min(97, b.loss / .5 * 100)}% - 2px)"></i></div>${full ? `<p>${esc(b.why)}</p>${b.extra.map(x => `<p>${esc(x)}</p>`).join('')}` : `<p>${b.loss ? 'Kartın yaklaşık %' + Math.round(b.loss * 100) + ' kadarı boşta kalır.' : 'İşlemci ekran kartını rahat besliyor.'}</p>`}`;
  }
  function adviceBlock(is) {
    const ad = advise(S.sel, S.goal), errs = is.filter(i => i.lvl === 'err');
    if (!ad) { const bl = betterList(); return `<div class="blk adv"><h3>Öneriler</h3><p class="fine">İşlemci ve ekran kartını seçince en zayıf halka ve yükseltme önerileri burada görünür.</p>${bl.length ? `<h4>Aynı paraya daha iyisi</h4><ul class="tips">${bl.map(x => `<li><div><b>${CN[x.cat]}: ${esc(x.alt.name)}</b><span>${esc(x.cur.name)} ile aynı ya da daha düşük fiyat seviyesinde, ${x.label} daha yüksek.</span></div><em>+%${Math.round(x.gain * 100)}</em></li>`).join('')}</ul>` : ''}</div>`; }
    const pc = g => `<em>+%${Math.round(g * 100)}</em>`;
    const li = t => `<li><div><b>${esc(t.t)}</b><span>${esc(t.d)}${t.ex ? ' ' + esc(t.ex) + '.' : ''}</span></div>${pc(t.gain)}</li>`;
    return `<div class="blk adv"><h3>Öneriler</h3>
    ${errs.length ? `<p class="first"><b>Önce bunu düzelt:</b> ${esc(errs[0].msg)}${errs.length > 1 ? ` (ve ${errs.length - 1} uyumsuzluk daha, aşağıda)` : ''}</p>` : ''}
    <div class="weak"><small>Sistemin en zayıf halkası</small><b>${esc(ad.weak.t)}</b><p>${esc(ad.weak.d)}</p></div>
    ${ad.tips.length ? `<h4>Parça değiştirerek</h4><ul class="tips">${ad.tips.map(li).join('')}</ul>` : '<p class="fine">Seçtiğin oyunlarda parça değiştirerek kayda değer kazanç görünmüyor; sistem dengeli.</p>'}
    ${(() => { const bl = betterList(); return bl.length ? `<h4>Aynı paraya daha iyisi</h4><ul class="tips">${bl.map(x => `<li><div><b>${CN[x.cat]}: ${esc(x.alt.name)}</b><span>${esc(x.cur.name)} ile aynı ya da daha düşük fiyat seviyesinde (${TL(PRC(x.alt.id)[0])}), ${x.label} daha yüksek. Seçtiklerinle uyumlu.</span></div><em>+%${Math.round(x.gain * 100)}</em></li>`).join('')}</ul>` : ''; })()}
    ${ad.set.length ? `<h4>Para harcamadan, ayarla</h4><ul class="tips">${ad.set.map(li).join('')}</ul>` : ''}
    <p class="fine">Yüzdeler, seçtiğin ${ad.n} oyunun ortalama FPS değişimidir (şu anki ortalama ≈ ${Math.round(ad.gm)} FPS).</p></div>`;
  }
  const USES = { yayin: 'Canlı yayın', kurgu: 'Video kurgu', render: '3B ve render', ai: 'Yapay zekâ (yerel model)', ofis: 'Ofis ve günlük' };
  function betterList() {
    const out = [], res = S.goal.res, rk = it => PRC(it.id) ? PRC(it.id)[1] : null;
    const chk = (cat, score, label) => {
      const cur = S.sel[cat]; if (!cur || rk(cur) == null) return; const r0 = rk(cur), s0 = score(cur); if (!s0) return;
      const c = DB[cat].filter(x => x.id !== cur.id && rk(x) != null && rk(x) <= r0 && score(x) >= s0 * 1.08 && evalItem(cat, x, S.sel).st !== 'err').sort((a, b) => score(b) - score(a) || rk(a) - rk(b))[0];
      if (c) out.push({ cat, cur, alt: c, gain: score(c) / s0 - 1, label });
    };
    const R = { Standard: .85, White: .88, Silver: .96, Bronze: .92, Gold: 1, Platinum: 1.05, Titanium: 1.1 }, s = S.sel;
    chk('gpu', v => v.chip.f[res], 'ortalama FPS'); chk('cpu', c => c.idx, 'oyun performansı');
    if (s.ram) chk('ram', r => r.type === s.ram.type && r.n === s.ram.n && r.total >= s.ram.total ? (r.total / s.ram.total) * Math.pow(r.speed / s.ram.speed, .5) : 0, 'kapasite ve hız');
    if (s.psu) chk('psu', p => p.form === s.psu.form && p.watt >= s.psu.watt && p.watt <= s.psu.watt * 1.25 && (p === s.psu || (p.real && p.rating !== 'Standard')) ? R[p.rating] * (p.atx >= 3 ? 1.05 : 1) : 0, 'verim sınıfı');
    return out;
  }
  function useBlock() {
    const { cpu, gpu, ram, sto } = S.sel; if (!cpu) return '<p class="fine">İşlemci seçince değerlendirilir.</p>';
    const c = gpu && gpu.chip, vr = c ? c.vram : 0, gb = ram ? ram.total : 0, th = cpu.threads, nv = c && c.v === 'N' && /RTX/.test(c.name), N = ['İdeal', 'Yeterli', 'Zayıf'];
    const R = {
      yayin: () => { const enc = c && c.year >= 2019; const l = enc && cpu.cores >= 6 && gb >= 32 ? 0 : cpu.cores >= 6 && gb >= 16 ? 1 : 2; return [l, `${enc ? (nv ? 'NVENC' : c.v === 'A' ? 'AMD AMF' : 'Intel AV1') + ' donanım kodlayıcısı yayını ekran kartına yaptırır, oyun FPS\'i az etkilenir.' : 'Güncel bir ekran kartı kodlayıcısı yok; yayın işlemciye biner.'} ${gb < 32 ? 'Oyun ve yayın yazılımı birlikte 32 GB bellekle rahat eder.' : ''}`]; },
      kurgu: () => { const l = th >= 16 && gb >= 32 && vr >= 12 ? 0 : th >= 12 && gb >= 16 && (vr >= 6 || cpu.igpu) ? 1 : 2; return [l, `${th} iş parçacığı${th < 16 ? ' 4K kurguda dışa aktarmayı uzatır' : ' dışa aktarmada hızlıdır'}; ${gb || '?'} GB bellek${gb < 32 ? ' uzun zaman çizelgelerinde yetmez' : ' yeterli'}. ${cpu.brand === 'Intel' && cpu.igpu ? 'Intel Quick Sync önizlemeyi hızlandırır. ' : ''}${sto && !sto.nvme ? 'Ham video için NVMe SSD önerilir.' : ''}`]; },
      render: () => { const l = th >= 24 && gb >= 32 && nv && vr >= 12 ? 0 : th >= 12 && gb >= 16 ? 1 : 2; return [l, `İşlemciyle render süresi çekirdek sayısıyla kısalır (${cpu.cores} çekirdek). ${nv ? `RTX kart OptiX ile ekran kartı renderını hızlandırır; ${vr} GB VRAM ${vr >= 12 ? 'büyük sahnelere yeter' : 'büyük sahnelerde dolar'}.` : c ? 'Blender ve benzerlerinde NVIDIA kartlar belirgin hızlıdır.' : 'Ekran kartı seçilmedi.'}`]; },
      ai: () => { let l = vr >= 24 ? 0 : vr >= 12 ? 1 : 2; if (c && c.v !== 'N' && l < 2) l++; return [l, `${c ? `Yerel modelde belirleyici olan VRAM: ${vr} GB ${vr >= 24 ? 'büyük modelleri' : vr >= 16 ? 'orta boy modelleri' : vr >= 12 ? 'küçük ve sıkıştırılmış modelleri' : 'yalnızca çok küçük modelleri'} çalıştırır.` : 'Ekran kartı seçilmedi.'} ${c && c.v !== 'N' ? 'Araçların çoğu NVIDIA CUDA üzerine kurulu; AMD ve Intel kartlarda kurulum zahmetli, hız düşük olabilir. ' : ''}${gb < 32 ? '32 GB ve üzeri bellek önerilir.' : ''}`]; },
      ofis: () => { const l = gb >= 16 && !(sto && sto.type === 'H') ? 0 : 1; return [l, `Bu işler için her güncel işlemci yeter. ${sto && sto.type === 'H' ? 'Sistem diski HDD olduğu için açılışlar yavaş olur. ' : ''}${gpu && c.tdp > 200 ? 'Bu ekran kartı ofis kullanımı için gereğinden güçlü; yalnızca bu amaçla alınmaz.' : ''}`]; }
    };
    const keys = S.goal.uses.length ? S.goal.uses : Object.keys(USES);
    return `<ul class="iss">${keys.map(k => { const [l, why] = R[k](); return `<li class="${['ok', 'warn', 'err'][l]}"><b>${USES[k]} · ${N[l]}</b>${esc(why.trim())}</li>`; }).join('')}</ul>${S.goal.uses.length ? '' : '<p class="fine" style="margin-top:8px">Hedef adımında kullanım amacı seçersen yalnızca onlar gösterilir.</p>'}`;
  }
  function tiles() {
    const gs = S.goal.games.map(id => fps(S.sel, S.goal, DB.gameBy[id])).filter(r => !r.na), pw = power(S.sel), b = bottleneck(S.sel, S.goal);
    const avg = gs.length ? Math.round(Math.exp(gs.reduce((a, r) => a + Math.log(Math.max(1, r.fps)), 0) / gs.length)) : null;
    const pr = CATS.map(c => S.sel[c] && PRC(S.sel[c].id) ? PRC(S.sel[c].id)[0] : null).filter(x => x), at = pr.length ? Math.round(pr.reduce((a, x) => a + x, 0) / pr.length) : 0;
    const T = (k, v, s, cls) => `<div class="tile ${cls || ''}"><small>${k}</small><b>${v}</b><span>${s}</span></div>`;
    return `<div class="tiles">${T('Ortalama FPS', avg == null ? '—' : '≈ ' + avg, gs.length ? `${gs.length} oyun · ${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[S.goal.res]} ${PRESET[S.goal.preset].n}` : 'ekran kartı ve oyun seç')}${T('Güç', pw.has ? pw.load + ' W' : '—', pw.has ? `önerilen en az ${pw.rec} W` : 'parça seçince hesaplanır')}${T('Darboğaz', b ? ['Yok', 'Hafif', 'Orta', 'Ciddi'][b.lvl] : '—', b ? (b.loss ? `kartın %${Math.round(b.loss * 100)} kadarı boşta` : 'işlemci kartı besliyor') : 'işlemci ve kart seç', b ? 'l' + b.lvl : '')}${(() => { const tt = total(S.sel), B = S.goal.budget; return S.goal.showTL || B ? T('Toplam tutar', totTxt(S.sel), tt.n ? (B ? (tt.t > B ? `bütçeyi ${fmtTL(tt.t - B)} aşıyor` : `bütçeden ${fmtTL(B - tt.t)} artıyor`) : `${tt.n} parça · Aralık 2026 fiyatları`) : 'parça seçince hesaplanır', B && tt.t > B ? 'l3' : '') : T('Fiyat seviyesi', at ? TL(at) : '—', at ? `${pr.length} parçanın ortalaması` : 'parça seçince hesaplanır'); })()}</div>`;
  }
  const thumb = (cat, it) => { const m = SPR.map[it.id]; if (!m) return ART[cat](it); const s = Math.floor(m[0] / SPR.per), i = m[0] % SPR.per; return `<span class="spt" style="background-image:url(spr/s${s}.jpg);background-position:${(i % SPR.cols) / (SPR.cols - 1) * 100}% ${Math.floor(i / SPR.cols) / (SPR.rows - 1) * 100}%"></span>`; };
  function autoBuild(tier) {
    const T = [0, 220, 430, 640, 820, 970][tier], res = S.goal.res, rk = id => (PRC(id) || [3, 500])[1], sel = {};
    const gp = DB.gpu.filter(v => v.chip.year >= 2024 && PRC(v.id) && rk(v.id) <= T);
    if (!gp.length) return false;
    const U = S.goal.uses, ai = U.includes('ai'), heavy = U.includes('render') || U.includes('kurgu');
    sel.gpu = gp.sort((a, b) => (ai ? (b.chip.v === 'N') - (a.chip.v === 'N') || b.chip.vram - a.chip.vram : 0) || b.chip.f[res] - a.chip.f[res] || a.approx - b.approx || rk(a.id) - rk(b.id))[0];
    const need = Math.max(sel.gpu.chip.f[res] * 1.15, [0, 85, 110, 135, 155, 185][tier]), cp = DB.cpu.filter(c => c.year >= 2022 && c.cores >= (heavy ? (tier >= 4 ? 12 : tier >= 2 ? 8 : 6) : U.includes('yayin') && tier >= 3 ? 8 : tier > 1 ? 6 : 4) && PRC(c.id) && rk(c.id) <= Math.min(1000, T + 150)).sort((a, b) => rk(a.id) - rk(b.id));
    sel.cpu = cp.find(c => 217 * c.idx / 100 >= need) || cp.slice().sort((a, b) => b.idx - a.idx)[0];
    const by = (cat, f) => { const l = DB[cat].filter(x => PRC(x.id) && f(x)).map(x => [x, evalItem(cat, x, sel).st]), ok = l.filter(p => p[1] === 'ok'); return (ok.length ? ok : l.filter(p => p[1] === 'warn')).map(p => p[0]).sort((a, b) => rk(a.id) - rk(b.id)); }, at = (l, fr) => l[Math.min(l.length - 1, Math.floor(l.length * fr))];
    const ddr = sel.cpu.ramTypes.includes('DDR5') ? 'DDR5' : 'DDR4', fr = [0, .05, .2, .4, .6, .8][tier];
    { const l = by('mobo', m => m.ramType === ddr && m.form !== 'I' && m.form !== 'E'), tg = T * 0.62; sel.mobo = l.sort((a, b) => Math.abs(rk(a.id) - tg) - Math.abs(rk(b.id) - tg))[0]; }
    const tot = tier === 1 ? 16 : tier >= 5 ? 64 : 32;
    sel.ram = at(by('ram', r => r.n === 2 && r.total === tot && r.speed >= (ddr === 'DDR5' ? 6000 : 3200)), .15) || by('ram', r => r.n === 2 && r.total >= 16)[0];
    sel.sto = at(by('sto', s => s.type === 'N4' && s.gb === (tier >= 4 ? 2000 : 1000)), tier >= 3 ? .5 : .2);
    sel.psu = at(by('psu', p => p.form === 'A' && (tier < 3 || /Gold|Platinum|Titanium/.test(p.rating))), .15);
    sel.cool = sel.cpu.box && sel.cpu.maxW <= 95 && tier <= 2 ? DB.cool[0] : at(by('cool', c => !c.box && c.cap >= sel.cpu.maxW * 1.1 && (tier >= 5 ? !c.air && c.rad >= 360 : tier === 4 ? !c.air && c.rad >= 240 : c.air)), .15) || at(by('cool', c => !c.box && c.cap >= sel.cpu.maxW), .1);
    sel.case = at(by('case', c => c.type !== 'I' && !c.approx && !/PSU dahil/.test(c.name)), [0, .1, .25, .45, .65, .85][tier]);
    for (const k of Object.keys(sel)) if (!sel[k]) delete sel[k];
    S.sel = sel; S.chip = null; return true;
  }
  function thermal() {
    const { cpu, cool, gpu } = S.sel, cs = S.sel.case; if (!cpu || !cool) return '<p class="fine">İşlemci ve soğutucu seçince hesaplanır.</p>';
    const r = cool.cap / cpu.maxW, l = r >= 1.4 ? 0 : r >= 1.05 ? 1 : 2, heat = cpu.maxW + (gpu ? gpu.chip.tdp : 0);
    let out = `<p><span class="pill ${l ? 'l' + (l + 1) : ''}">İşlemci: ${['Serin ve sessiz', 'Ilık', 'Sıcak, kısılabilir'][l]}</span></p><p>${esc(cool.box ? 'Kutu soğutucusu' : cool.name)} yaklaşık ${cool.cap} W taşır; ${esc(cpu.name)} tam yükte ${cpu.maxW} W'a çıkar. ${['Bol pay var; fan düşük devirde döner.', 'Yük altında fan sesi duyulur ama sıcaklık güvenli kalır.', 'Uzun yükte işlemci hızını düşürür; daha güçlü soğutucu seç.'][l]}</p>`;
    if (cs) { const air = cs.fans * 45 + (cs.look === 'm' ? 70 : 0) + (cool.air ? 0 : 60), k = air / Math.max(1, heat), c = k >= 0.6 ? 0 : k >= 0.35 ? 1 : 2; out += `<p><span class="pill ${c ? 'l' + (c + 1) : ''}">Kasa hava akışı: ${['İyi', 'Yeterli', 'Zayıf'][c]}</span></p><p>Kasaya yaklaşık ${heat} W ısı veriliyor; ${cs.fans} fan${cs.look === 'm' ? ' ve mesh ön panel' : ''} var.${c === 2 ? ' Ek kasa fanı ekle ya da mesh panelli kasa seç.' : ''}</p>`; }
    return out + '<p class="fine">Kaba bir tahmindir; oda sıcaklığı ve fan ayarları sonucu değiştirir.</p>';
  }
  function cmpBlock() {
    const b = S.saved[S.cmp], o = fromIds(b.sel), games = S.goal.games.map(id => DB.gameBy[id]).filter(g => !g.noPc);
    const tl = it => it && PRC(it.id) ? ` <span class="b pr p${PRC(it.id)[0]}">${TL(PRC(it.id)[0])}</span>` : '';
    const avgT = s => { const v = CATS.map(c => s[c] && PRC(s[c].id) ? PRC(s[c].id)[1] : null).filter(x => x != null); return v.length ? Math.round(v.reduce((a, x) => a + x, 0) / v.length / 10) : null; };
    const row = (h, x, y, cls) => `<tr><td>${h}</td><td class="${cls && cls[0] || ''}">${x}</td><td class="${cls && cls[1] || ''}">${y}</td></tr>`;
    const f = (s, g) => { const r = fps(s, S.goal, g); return r.na ? null : r.fps; };
    const pa = power(S.sel), pb = power(o), ba = bottleneck(S.sel, S.goal), bb = bottleneck(o, S.goal), ta = avgT(S.sel), tb = avgT(o);
    return `<div class="blk"><h3>Karşılaştırma</h3><div style="overflow-x:auto"><table class="parts cmp"><tr><td></td><td><b>Şu anki sistem</b></td><td><b>${esc(b.name)}</b></td></tr>
    ${CATS.map(c => row(CN[c], S.sel[c] ? esc(S.sel[c].name) + tl(S.sel[c]) : '—', o[c] ? esc(o[c].name) + tl(o[c]) : '—')).join('')}
    ${row('Fiyat sırası', ta == null ? '—' : `ortalama %${ta}`, tb == null ? '—' : `ortalama %${tb}`, ta != null && tb != null ? (ta < tb ? ['win', ''] : tb < ta ? ['', 'win'] : null) : null)}
    ${row('Güç', pa.has ? pa.load + ' W' : '—', pb.has ? pb.load + ' W' : '—')}${row('Darboğaz', ba ? ba.name : '—', bb ? bb.name : '—')}
    ${games.map(g => { const x = f(S.sel, g), y = f(o, g); return row(esc(g.name), x == null ? '—' : '≈ ' + Math.round(x) + ' FPS', y == null ? '—' : '≈ ' + Math.round(y) + ' FPS', x != null && y != null ? (x > y * 1.03 ? ['win', ''] : y > x * 1.03 ? ['', 'win'] : null) : null); }).join('')}</table></div>
    <p class="fine" style="margin-top:10px">Fiyat sırası: parçaların kendi kategorilerindeki ortalama yeri (%0 en ucuz, %100 en pahalı). Yeşil hücre o satırda öndeki sistemi gösterir.</p></div>`;
  }
  function detail() {
    const d = S.detail; if (!d) return '';
    const it = DB[d.cat + 'By'][d.id]; if (!it) return '';
    const s2 = Object.assign({}, S.sel); s2[d.cat] = it;
    const is = issues(s2).filter(i => i.a === d.cat || i.b === d.cat), LV = { err: 'Uyumsuz', warn: 'Uyarı', note: 'Not' };
    const perf = ['cpu', 'gpu', 'ram', 'mobo'].includes(d.cat) && s2.gpu;
    const save = S.sel; let rows = ''; if (perf) { S.sel = s2; rows = fpsRows(S.goal.games.slice(0, 6), true); S.sel = save; }
    return `<div class="ovbg" data-close="1"><div class="ov" role="dialog" aria-label="Parça ayrıntısı"><div class="ovart">${art(d.cat, it, it.id)}</div><h3>${esc(it.name)}</h3>${badges(B[d.cat](it).concat(PRC(it.id) ? [[TL(PRC(it.id)[0]) + ' fiyat seviyesi', 'pr p' + PRC(it.id)[0]]] : []))}
    ${d.cat === 'gpu' ? `<p class="fine">${esc(it.chip.full)} · 1080p ${Math.round(it.chip.f[1080])} / 1440p ${Math.round(it.chip.f[1440])} / 4K ${Math.round(it.chip.f[2160])} FPS ortalama (ultra) · önerilen güç kaynağı ${it.chip.psu} W · ${it.chip.up}${it.chip.fg.length ? ', ' + it.chip.fgName : ''}</p>` : ''}
    ${d.cat === 'gpu' ? epBlock(it) : ''}
    ${specBlock(d.cat, it)}
    ${d.cat === 'cpu' ? `<p class="fine">${esc(it.genName)} · azami güç ${it.maxW} W · bellek ${it.ramTypes.join(' / ')} · ortalama oyunda işlemci tavanı ≈ ${Math.round(217 * it.idx / 100)} FPS</p>` : ''}
    <h4>Seçtiklerinle uyumu</h4><ul class="iss">${is.length ? is.map(i => `<li class="${i.lvl}"><b>${LV[i.lvl]}</b>${esc(i.msg)}</li>`).join('') : '<li class="ok"><b>Sorun yok</b>Seçili parçalarla uyumlu.</li>'}</ul>
    ${perf ? `<h4>Bu parçayla tahmini FPS</h4>${rows}` : ''}
    <div class="navrow"><button type="button" class="btn sec" data-close="1">Kapat</button><button type="button" class="btn" data-pick="${d.cat}:${it.id}">Bu parçayı seç</button></div></div></div>`;
  }
  const specLine = (cat, it) => B[cat](it).filter(Boolean).map(b => b[0]).join(' · ');
  function viewSum() {
    const is = issues(S.sel), miss = CATS.filter(c => !S.sel[c]), pw = power(S.sel), psu = S.sel.psu;
    const LV = { err: 'Uyumsuz', warn: 'Uyarı', note: 'Not' };
    const il = ['err', 'warn', 'note'].flatMap(l => is.filter(i => i.lvl === l)).map(i => `<li class="${i.lvl}"><b>${LV[i.lvl]} · ${CN[i.a]}${i.b !== i.a ? ' + ' + CN[i.b] : ''}</b>${esc(i.msg)}</li>`).join('');
    const games = S.allGames ? DB.game.map(g => g.id) : S.goal.games;
    const nb = is.filter(x => x.lvl === 'err' || x.lvl === 'warn').length;
    const TABS = [['genel', 'Genel'], ['oneri', 'Öneriler'], ['fps', 'FPS'], ['3b', '3B görünüm'], ['uyum', 'Uyumluluk' + (nb ? ` <i class="nb">${nb}</i>` : '')], ['pc', 'Benim PC\'m'], ['ark', 'Arkadaşlar'], ['market', 'Market'], ['kayit', 'Kaydet · Paylaş']], tab = TABS.some(x => x[0] === UI.tab) ? UI.tab : 'genel';
    const P = {
      genel: () => `${S.smart ? `<div class="blk adv"><h3>Akıllı kasa · ${esc(S.smart.purpose)}</h3><p><b>${esc(S.smart.msg)}</b></p>${altBlock()}<p>${S.smart.game ? `Seçtiğin oyunlarda (${esc(S.smart.names)}) ortalama ≈ <b>${Math.round(S.smart.a)} FPS</b>, en ağır oyunda${S.smart.hard ? ' (' + esc(S.smart.hard) + ')' : ''} ≈ <b>${Math.round(S.smart.f)} FPS</b>. ` : ''}Toplam <b>${S.smart.t}</b>.</p><p class="ex">${S.smart.nogpu ? 'Bu amaç için ayrı ekran kartı gerekmediğinden işlemcinin dahili grafiği kullanıldı; istersen Ekran kartı adımından ekleyebilirsin.' : ['Giriş sınıfı bir kart olduğu için yanındaki parçalar da en uygun fiyatlılardan seçildi.', 'Orta sınıf karta uygun, PCIe 4.0 destekli anakart ve yeterli bellek seçildi.', 'Güçlü karta yakışır biçimde B/X/Z sınıfı anakart, DDR5 bellek, 80+ Gold güç kaynağı ve paylı soğutucu seçildi.', 'En üst sınıf kart için güçlü VRM\'li anakart, DDR5 bellek, 80+ Gold ATX 3 güç kaynağı ve 3 fanlı mesh kasa seçildi.'][S.smart.cls]} Beğenmediğin parçayı adımlardan değiştirebilirsin.</p></div>` : ''}
    ${pcQuick()}${tiles()}
    <div class="blk"><h3>Parçalar</h3><table class="parts pimg">${CATS.map(c => `<tr><td>${CN[c]}</td><td class="pth">${S.sel[c] ? thumb(c, S.sel[c]) : ''}</td><td>${S.sel[c] ? `<b>${esc(S.sel[c].name)}</b><br><span class="fine">${esc(specLine(c, S.sel[c]))}</span>${PRC(S.sel[c].id) ? ` <span class="b pr p${PRC(S.sel[c].id)[0]}">${TL(PRC(S.sel[c].id)[0])}</span>` : ''}${S.goal.showTL && price(S.sel[c]) != null && !isBox(S.sel[c]) ? ` <span class="b">${preal(S.sel[c]) ? '' : '≈ '}${fmtTL(price(S.sel[c]))}</span>` : ''}${isBox(S.sel[c]) ? '' : UI.pov === S.sel[c].id ? ` <input type="text" inputmode="numeric" class="povin" data-pov="${S.sel[c].id}" value="${fmtN(price(S.sel[c]) || 0)}" placeholder="TL" aria-label="Fiyat"> <button type="button" class="lnk" data-povok="1">Tamam</button>` : `${S.goal.showTL ? ` <span class="fine">${psrc(S.sel[c])}</span>` : ''} <button type="button" class="lnk" data-povedit="${S.sel[c].id}">Fiyatı düzelt</button>`}<br>${akLink(S.sel[c])}` : '<span class="fine">Seçilmedi</span>'}</td></tr>`).join('')}${S.goal.showTL ? `<tr><td>Toplam</td><td></td><td><b>${totTxt(S.sel)}</b>${S.goal.budget ? ` <span class="fine">· bütçe ${fmtTL(S.goal.budget)}</span>` : ''}</td></tr>` : ''}</table><p class="fine" style="margin:10px 0 0">Fiyatlar ${SPR.pxd || '17 Aralık 2026'} tarihinde Akakçe'den alındı: güvenilir mağazaların (büyük mağazalar ve pazaryerlerinin kendi satışı) en ucuz üçünün ortası; güvenilir mağaza ilanı yoksa pazaryeri satıcılarının fiyatı. Kendi baktığın fiyat farklıysa “Fiyatı düzelt” ile gir; toplam ona göre hesaplanır. ₺ işaretleri kategori içindeki göreli seviyedir.</p><p class="fine" style="margin:8px 0 0">“Akakçe'de güncel fiyat” bağlantısı o ürünün fiyat sayfasını yeni sekmede açar; eşleşen sayfası olmayan parçalarda arama sonucunu açar. ≈ işaretli tutarlar tahmindir.</p></div>
`,
      oneri: () => `${adviceBlock(is)}
    ${upBlock()}`,
      fps: () => `<div class="blk"><h3>Tahmini FPS</h3><details data-ui="set" ${UI.set ? 'open' : ''}><summary>Ayarlar: ${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[S.goal.res]} · ${PRESET[S.goal.preset].n}${S.goal.rt ? ' · RT' : ''}${S.goal.up !== 'off' ? ' · ölçekleme' : ''}${S.goal.fg ? ' · ' + S.goal.fg + 'X kare üretimi' : ''}</summary>${optsBlock(false)}</details><div style="margin-top:10px">${games.length ? fpsRows(games) : '<p class="fine">Hedef adımından oyun seç ya da tüm oyunları göster.</p>'}</div>
    <p style="margin:14px 0 0"><button type="button" class="btn sec" id="allg">${S.allGames ? 'Yalnızca seçtiğim oyunlar' : 'Tüm oyunları göster (' + DB.game.length + ')'}</button></p>
    <p class="fine" style="margin-top:14px">FPS değerleri ölçüm değil tahmindir. Ekran kartı tabanı Tom's Hardware 2026 hiyerarşisinden (11 oyun, ultra, ölçekleme kapalı), işlemci tavanı aynı kaynağın 1080p oyun endeksinden gelir; 33 oyunun katsayısı ve ayar kademeleri Notebookcheck'in masaüstü kart ölçümlerine göre ayarlandı (1.400 ölçümle karşılaştırmada ortanca sapma %8); bu oyunlar “ölçüme göre” etiketi taşır, diğer oyunların katsayısı yaklaşıktır. ≈ işaretli parçaların verisi orana göre yerleştirilmiştir. Sürücü ve yama güncellemeleri sonucu değiştirir.</p></div>
    <div class="two"><div class="blk"><h3>Darboğaz</h3>${bnBlock(true)}</div><div class="blk"><h3>Kullanım amacına uygunluk</h3>${useBlock()}</div></div>`,
      '3b': () => k3dBlock(),
      pc: () => pcBlock(),
      uyum: () => `<div class="blk"><h3>Uyumluluk</h3><ul class="iss">${il || (miss.length === CATS.length ? '' : '<li class="ok"><b>Sorun yok</b>Seçilen parçalar birbiriyle uyumlu.</li>')}${miss.length ? `<li><b>Eksik</b>${miss.map(c => CN[c]).join(', ')} seçilmedi.</li>` : ''}</ul></div>
    <div class="two"><div class="blk"><h3>Güç</h3>${pw.has ? `<div class="meter" style="margin:0"><div class="top"><b>Tam yükte tahmini çekiş</b><em>${pw.load} W</em></div><div class="fbar" style="margin-top:6px"><u data-w="${Math.min(100, pw.load / (psu ? psu.watt : pw.rec) * 100)}"></u></div><p>İşlemci ${pw.cpuW} W + ekran kartı ${pw.gpuW} W + diğer 75 W. Önerilen güç kaynağı en az <b>${pw.rec} W</b>${psu ? `; seçilen ${psu.watt} W.` : '.'}</p></div>` : '<p class="fine">İşlemci veya ekran kartı seçince hesaplanır.</p>'}</div><div class="blk"><h3>Soğutma tahmini</h3>${thermal()}</div></div>`,
      ark: () => friendsBlock(),
      market: () => marketBlock(),
      kayit: () => `<div class="blk"><h3>Kayıtlı sistemlerim</h3><div class="tools" style="margin-bottom:10px"><input type="search" id="sname" placeholder="Sistem adı (ör. Bütçe sistemim)" aria-label="Sistem adı"><button type="button" class="btn sec" id="ssave">Kaydet</button></div>${S.saved.length ? `<ul class="iss">${S.saved.map((b, i) => `<li><b>${esc(b.name)}</b>${CATS.filter(c => b.sel[c]).length}/8 parça<div class="seg" style="margin-top:6px"><button type="button" data-sload="${i}">Yükle</button><button type="button" data-scmp="${i}" aria-pressed="${S.cmp === i}">Karşılaştır</button><button type="button" data-sdel="${i}">Sil</button></div></li>`).join('')}</ul>` : '<p class="fine">Henüz kayıtlı sistem yok. Bu sistemi kaydedip başka bir sistemle yan yana karşılaştırabilirsin.</p>'}</div>
    ${S.cmp != null && S.saved[S.cmp] ? cmpBlock() : ''}
    ${shareBlock()}`
    };
    return `<div class="head"><h2>Özet</h2></div><div class="tabs" role="tablist">${TABS.map(x => `<button type="button" role="tab" data-tab="${x[0]}" aria-selected="${x[0] === tab}">${x[1]}</button>`).join('')}</div>${(() => { if (!lapActive()) return P[tab]() + (tab === 'fps' && S.sel.gpu && S.sel.cpu ? settingsBlock(S.sel, !!UI.pcNote) : ''); if (tab === 'fps') { const sv = S.sel; try { S.sel = pcSel(PCS[PI]); return P.fps() + settingsBlock(S.sel, true); } catch (x) { console.warn('fps:', x); return pcDiag(PCS[PI]).diag; } finally { S.sel = sv; } } return lapTab(tab) || P[tab](); })()}`;
  }

  /* ---------- panel ---------- */
  function renderPanel() {
    const is = issues(S.sel), bad = {}, wrn = {};
    is.forEach(i => { if (i.lvl === 'err') bad[i.a] = bad[i.b] = 1; if (i.lvl === 'warn') wrn[i.a] = wrn[i.b] = 1; });
    const pw = power(S.sel), psu = S.sel.psu, nE = is.filter(i => i.lvl === 'err').length, nW = is.filter(i => i.lvl === 'warn').length, n = CATS.filter(c => S.sel[c]).length;
    $('#panel').innerHTML = `<h2>Sistemin</h2>${CATS.map(c => { const it = S.sel[c]; return `<button type="button" class="slot ${it ? '' : 'empty'} ${bad[c] ? 'bad' : wrn[c] ? 'wrn' : ''}" data-go="${c}" id="slot-${c}">${it ? thumb(c, it) : '<svg viewBox="0 0 34 26" aria-hidden="true"><rect x="5" y="3" width="24" height="20" rx="4" fill="none" stroke="#2b3547" stroke-dasharray="3 3"/></svg>'}<div><small>${CN[c]}${bad[c] ? ' · uyumsuz' : wrn[c] ? ' · uyarı' : ''}</small><span>${it ? esc(it.name) : 'Seçilmedi'}</span></div></button>`; }).join('')}
    ${n && STEPS[S.step][0] !== 'sum' ? `<div class="meter"><div class="top"><b>Kasa taslağı</b><span class="fine">${S.sel.case ? 'sürükleyerek çevir' : 'örnek kasa'}</span></div><div id="k3dm" class="k3dm"></div>${(() => { const nt = window.KS3D ? KS3D.scene(S.sel).notes.sort((a, b) => a[0] - b[0])[0] : null; return `<p id="k3dnote" class="${nt && nt[0] < 0 ? 'bad' : ''}">${nt ? esc(nt[1]) : ''}</p>`; })()}</div>` : ''}
    ${scoreMeter(S.sel)}<div class="meter"><div class="top"><b>Uyumluluk</b><span class="pill ${nE ? 'bad' : nW ? 'l1' : n ? '' : 'na'}">${nE ? nE + ' uyumsuzluk' : nW ? nW + ' uyarı' : n ? 'Uyumlu' : 'Parça seç'}</span></div></div>
    <div class="meter"><div class="top"><b>Güç</b><em>${pw.has ? pw.load + ' W' : '—'}</em></div><div class="fbar" style="margin-top:6px"><u data-w="${pw.has ? Math.min(100, pw.load / (psu ? psu.watt : pw.rec) * 100) : 0}"></u></div><p>${pw.has ? `Önerilen en az ${pw.rec} W${psu ? ' · seçilen ' + psu.watt + ' W' : ''}` : 'İşlemci veya ekran kartı seçince hesaplanır.'}</p></div>
    <div class="meter"><div class="top"><b>Darboğaz</b></div><div style="margin-top:6px">${bnBlock(false)}</div></div>
    <div class="meter"><div class="top"><b>Tahmini FPS</b><span class="fine">${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[S.goal.res]} · ${PRESET[S.goal.preset].n}</span></div>${S.goal.games.length ? fpsRows(S.goal.games.slice(0, 6), true) : '<p>Hedef adımından oyun seç.</p>'}</div>`;
    { const LP = lapPanel(); if (LP) $('#panel').innerHTML = LP; let ov = $('#lapov'); if (!ov) { ov = document.createElement('div'); ov.id = 'lapov'; document.body.appendChild(ov); } ov.innerHTML = lapInfoHtml() + cardHtml() + sohOv(); cardDraw(); sohHeader(); { const sn = document.getElementById('soname'); if (sn && document.activeElement !== sn) sn.focus(); const sb = document.getElementById('somsgs'); if (sb) sb.scrollTop = sb.scrollHeight; } }
    const b = bottleneck(S.sel, S.goal);
    const tt = total(S.sel), ovb = S.goal.budget && tt.t > S.goal.budget;
    $('#hstat').innerHTML = `<span><b>${n}</b>/8 parça</span>${(S.goal.showTL || S.goal.budget) && tt.n ? `<span class="${ovb ? 'bad' : ''}"><b>${totTxt(S.sel)}</b>${S.goal.budget ? ' / ' + fmtTL(S.goal.budget) : ''}</span>` : ''}${pw.has ? `<span><b>${pw.load}</b> W</span>` : ''}<span class="${nE ? 'bad' : nW ? 'wrn' : n ? 'ok' : ''}">${nE ? nE + ' uyumsuzluk' : nW ? nW + ' uyarı' : n ? 'Uyumlu' : 'Başla'}</span>`;
    $('#barst').innerHTML = `<b>${n}/8 parça${pw.has ? ' · ' + pw.load + ' W' : ''}</b>${nE ? nE + ' uyumsuzluk' : nW ? nW + ' uyarı' : n ? 'Uyumlu' : 'Parça seçmeye başla'}${b ? ' · ' + b.name : ''}`;
    $('#steps').innerHTML = STEPS.map((s, i) => { const k = s[0], it = S.sel[k]; return `<button type="button" class="step ${i === S.step ? 'on' : ''} ${it ? (bad[k] ? 'bad' : wrn[k] ? 'wrn' : 'done') : ''}" data-step="${i}" ${i === S.step ? 'aria-current="step"' : ''}><i>${i + 1}</i><b>${s[1]}</b></button>`; }).join('');
    const on = $('#steps .on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  let K3 = null, K3M = null, GL = null, GLtried = false;
  const glStage = () => { if (!GLtried) { GLtried = true; try { GL = window.KSGL && window.THREE ? KSGL.stage(spec3d(S.sel), { low: S.goal.q3 === 'low' }) : null; } catch (e) { GL = null; console.warn('3B:', e); } } return GL; };
  function k3dBlock() {
    const n = CATS.filter(c => S.sel[c]).length;
    if (!n) return '<div class="blk"><h3>3B kasa görünümü</h3><p class="fine">Parça seçince kasanın içi burada üç boyutlu görünür.</p></div>';
    return `<div class="blk"><h3>3B kasa görünümü</h3><p class="ex" style="margin:0 0 10px">Sürükleyerek çevir, tekerlekle ya da iki parmakla yakınlaş. Modeller seçtiğin ürünlerin ölçüsüne, rengine, fan sayısına, serisine ve RGB özelliğine göre kurulur.</p>
    <div class="k3dw big" id="k3dw"></div>
    <div class="seg" data-k3d style="margin-top:10px">${[['capraz', 'Çapraz'], ['yan', 'Yan'], ['ic', 'İç yakın'], ['kart', 'Kart alttan'], ['on', 'Ön'], ['ust', 'Üst'], ['arka', 'Arka'], ['play', 'Montajı oynat'], ['heat', 'Isı haritası'], ['desk', 'Masada göster'], ['q', S.goal.q3 === 'low' ? 'Kalite: düşük' : 'Kalite: yüksek']].map(b => `<button type="button" data-v="${b[0]}" ${b[0] === 'heat' || b[0] === 'desk' ? `aria-pressed="${!!UI[b[0]]}"` : ''}>${b[1]}</button>`).join('')}</div>
    ${UI.heat ? `<div class="hleg"><span>Serin</span><i></i><span>Çok sıcak</span></div><p class="fine keep">${heatSpec(S.sel).length ? 'Renkler tam yükteki tahmini ısınmayı gösterir; ölçüm değildir.' : 'Isı haritası için işlemci ya da ekran kartı seç.'}</p>` : ''}<ul class="iss" id="k3dwarn" style="margin-top:10px"></ul>
    <p class="fine" style="margin-top:8px">${S.sel.case ? (caseDim(SP[S.sel.case.id]) ? 'Kasanın dış ölçüsü ve iç payları ürünün gerçek değerleridir.' : 'Kasanın iç payları (kart uzunluğu, soğutucu yüksekliği) gerçek değerlerdir; dış ölçüsü veride olmadığından kasa tipine göre çizilir.') : 'Kasa seçmediğin için örnek bir orta kule içinde gösteriliyor.'} Modeller markasızdır: ürünün ölçüsünü, rengini ve sınıfını yansıtır, logosunu ve kendine özgü kalıbını taşımaz. Eski cihazlarda “Kalite: düşük” daha akıcı çalışır.</p></div>`;
  }
  function heatSpec(sel) {
    const { cpu, cool, gpu, psu, mobo, sto } = sel, cs = sel.case, L = [], cl = v => Math.max(.2, Math.min(1, v)), W = v => v < .45 ? 'serin' : v < .7 ? 'ılık' : v < .88 ? 'sıcak' : 'çok sıcak';
    const heatW = (cpu ? cpu.maxW : 0) + (gpu ? gpu.chip.tdp : 0), air = cs ? cs.fans * 45 + (cs.look === 'm' ? 70 : 0) + (cool && !cool.air ? 60 : 0) : 150, pen = heatW ? (air / heatW >= .6 ? 0 : air / heatW >= .35 ? .05 : .15) : 0;
    if (cpu) { const v = cl((cool ? 1.55 - .86 * cool.cap / cpu.maxW : .8) + pen); L.push({ k: cool ? 'cool' : 'cpu', v, t: 'İşlemci · ' + W(v) }); }
    if (gpu) { const v = cl(gpu.chip.tdp / (gpu.fans * 190) + pen); L.push({ k: 'gpu', v, t: 'Ekran kartı · ' + W(v) }); }
    if (mobo && cpu) { const v = cl(cpu.maxW / [0, 130, 210, 320][mobo.vrm] * .8); L.push({ k: 'mobo', v, t: 'VRM · ' + W(v) }); }
    if (psu && heatW) { const v = cl(power(sel).load / psu.watt * .85); L.push({ k: 'psu', v, t: 'Güç kaynağı · ' + W(v) }); }
    return L;
  }
  function mount3d() {
    K3 = K3M = null; const big = $('#k3dw'), mini = $('#k3dm'), host = big || mini; if (!host) return;
    const st = glStage();
    if (st) { const w = st.set(spec3d(S.sel)); st.attach(host); K3 = st; st.desk(!!big && UI.desk); st.heat(big && UI.heat ? heatSpec(S.sel) : null); const ul = $('#k3dwarn'), s2 = window.KS3D ? KS3D.scene(S.sel).notes : []; if (ul) ul.innerHTML = w.map(x => `<li class="err"><b>Sığmıyor</b>${esc(x)}</li>`).concat(s2.map(x => `<li class="${x[0] < 0 ? 'err' : x[0] < 10 ? 'warn' : 'ok'}">${esc(x[1])}</li>`)).join(''); const pm = $('#k3dnote'); if (pm && w.length) { pm.textContent = w[0]; pm.className = 'bad'; } return; }
    if (!window.KS3D) return; host.innerHTML = '<canvas style="display:block;width:100%;height:100%"></canvas>'; K3 = KS3D.mount(host.firstChild, S.sel, big ? {} : { fixed: true, zoom: 1.12 });
  }
  function bars() { requestAnimationFrame(() => document.querySelectorAll('u[data-w]').forEach(u => { u.style.width = u.dataset.w + '%'; })); }
  let busy = false;
  function render(keepScroll) {
    if (busy) return; busy = true; try { render0(keepScroll); } finally { busy = false; }
  }
  function render0(keepScroll) {
    const k = STEPS[S.step][0], st = $('#stage'), top = st.scrollTop;
    const body = k === 'goal' ? viewGoal() : k === 'sum' ? viewSum() : viewList(k);
    st.innerHTML = `<div class="${keepScroll ? '' : 'view'}">${body}<div class="navrow">${S.step ? `<button type="button" class="btn sec" data-step="${S.step - 1}">Geri</button>` : '<span></span>'}${S.step < STEPS.length - 1 ? `<button type="button" class="btn" data-step="${S.step + 1}">${k !== 'goal' && !S.sel[k] ? 'Atla' : 'Devam'}</button>` : ''}</div></div>`;
    st.scrollTop = keepScroll ? top : 0;
    $('#ovroot').innerHTML = detail() + cmpOverlay() + altOverlay();
    tidy(st); tidy($('#ovroot')); renderPanel(); cmpDock(); bars(); save(); mount3d(); altShots();
    $('#barbtn').textContent = S.step === STEPS.length - 1 ? 'Parçalar' : 'Özet';
  }
  function cmpDock() {
    let d = $('#cmpdock'); if (!d) { d = document.createElement('div'); d.id = 'cmpdock'; document.body.appendChild(d); }
    const l = Object.entries(S.cmpSel).filter(x => x[1] && x[1].length);
    d.className = l.length && !S.cmpOpen ? 'on' : ''; document.body.classList.toggle('hasdock', !!l.length && !S.cmpOpen);
    d.innerHTML = l.length ? `<b class="dt">Karşılaştırmaya eklenenler</b>${l.map(([c, ids]) => `<div class="dr"><span class="dn">${CMPN[c] || CN[c]} · ${ids.length}/3</span><span class="dc">${ids.map(i => { const it = (c === 'chip' ? DB.chipBy : DB[c + 'By'])[i]; return it ? `<button type="button" class="chip" data-cmp="${c}:${i}" title="Listeden çıkar">${esc(it.name)} ×</button>` : ''; }).join('')}</span><span class="da"><button type="button" class="btn" data-cmpopen="${c}" ${ids.length < 2 ? 'disabled' : ''}>${ids.length < 2 ? 'Bir tane daha ekle' : 'Karşılaştır'}</button><button type="button" class="btn sec" data-cmpclear="${c}">Temizle</button></span></div>`).join('')}` : '';
  }
  const fmtN = v => v ? Number(v).toLocaleString('tr-TR') : '', numV = t => Math.max(0, +String(t.value).replace(/\D/g, '') || 0);
  function tidy(root) {
    root.querySelectorAll('.head p').forEach(p => p.remove());
    root.querySelectorAll('.blk, .opts > div, .ov, #drawer').forEach(b => {
      const kids = [...b.children], ps = kids.filter(x => x.tagName === 'P' && !x.id && !x.classList.contains('keep') && (x.classList.contains('ex') || x.classList.contains('fine')));
      const hd = kids.find(x => /^(H3|SPAN|SUMMARY)$/.test(x.tagName)); if (!ps.length || !hd || kids.length - ps.length < 2) return;
      const key = hd.textContent.trim().replace(/\d+/g, '').slice(0, 40), q = document.createElement('button'); q.type = 'button'; q.className = 'qm'; q.textContent = '?'; q.dataset.help = key; q.setAttribute('aria-label', 'Açıklama'); q.setAttribute('aria-expanded', !!UI.help[key]); hd.appendChild(q);
      ps.forEach(p => { p.classList.add('hx'); if (UI.help[key]) p.classList.add('on'); });
    });
  }
  document.addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.ui; if (k) UI[k] = e.target.open; }, true);
  function go(i) { S.step = Math.max(0, Math.min(STEPS.length - 1, i)); S.q = ''; S.limit = 48; if (STEPS[S.step][0] === 'gpu') S.chip = S.sel.gpu ? S.sel.gpu.chip.id : null; render(); }
  let timer;
  function pick(cat, it) {
    clearTimeout(timer);
    if (S.sel[cat] && S.sel[cat].id === it.id) { delete S.sel[cat]; render(true); return; }
    S.smart = null; ALT = null; S.sel[cat] = it; render(true);
    const sl = $('#slot-' + cat); if (sl) sl.classList.add('flash');
    timer = setTimeout(() => { if (STEPS[S.step][0] === cat) go(S.step + 1); }, 520);
  }

  /* PLUS-BEGIN — fiyat/bütçe, akıllı kasa, önerilen, karşılaştırma, F/P, paylaşma, yükseltme */
  const AK = id => { const a = SPR.ak && SPR.ak[id]; return a ? `https://www.akakce.com/${SPR.akc[a[0]]}/en-ucuz-x-fiyati,${a[1]}.html` : null; };
  const akHref = it => AK(it.id) || 'https://www.akakce.com/arama/?q=' + encodeURIComponent(it.name.replace(/\(.*?\)/g, ''));
  const isBox = it => !!(it && it.cat === 'cool' && it.box);
  const akLink = it => isBox(it) ? '' : `<a class="aklink" href="${akHref(it)}" target="_blank" rel="noopener">${AK(it.id) ? 'Akakçe\'de güncel fiyat' : 'Akakçe\'de ara'} ↗</a>`;
  const fmtTL = n => Math.round(n / 10) * 10 >= 1000 ? (Math.round(n / 10) * 10).toLocaleString('tr-TR') + ' TL' : Math.round(n) + ' TL';
  const pov = it => it && S.goal.pov && S.goal.pov[it.id] ? S.goal.pov[it.id] : 0;
  const price = it => !it ? null : isBox(it) ? 0 : pov(it) ? pov(it) : PX(it.id) ? PX(it.id)[0] * 10 : null;
  const psrc = it => !it || isBox(it) ? '' : pov(it) ? 'senin girdiğin fiyat' : !PX(it.id) || !PX(it.id)[1] ? 'tahmin' : PX(it.id)[3] === 1 ? 'güvenilir mağaza fiyatı' : PX(it.id)[3] === 0 ? 'pazaryeri satıcısı fiyatı' : 'ilan fiyatı';
  const preal = it => !!(it && (isBox(it) || pov(it) || (PX(it.id) && PX(it.id)[1])));
  const total = sel => { let t = 0, est = false, n = 0, miss = 0; for (const c of CATS) if (sel[c]) { const p = price(sel[c]); if (p == null) { miss++; continue; } t += p; n++; if (!preal(sel[c])) est = true; } return { t, est, n, miss }; };
  const totTxt = sel => { const x = total(sel); return x.n ? (x.est ? '≈ ' : '') + fmtTL(x.t) : '—'; };
  const gmean = a => a.length ? Math.exp(a.reduce((s, x) => s + Math.log(Math.max(1, x)), 0) / a.length) : 0;
  const selGames = () => { const l = S.goal.games.map(id => DB.gameBy[id]).filter(g => g && !g.noPc); return l.length ? l : [DB.gameBy.cp2077]; };
  const avgFps = sel => gmean(selGames().map(g => fps(sel, S.goal, g)).filter(r => !r.na).map(r => r.fps));
  const minFps = (sel, T) => { let m = Infinity; for (const g of selGames()) { if (g.cap && T && g.cap < T) continue; const r = fps(sel, S.goal, g); if (r.na) return 0; m = Math.min(m, r.fps); } return m === Infinity ? 0 : m; };
  const cheapest = l => l.reduce((a, b) => !a || price(b) < price(a) ? b : a, null);
  const onSale = it => preal(it);
  const TRUST = { psu: /^(Corsair|Seasonic|be quiet|MSI|ASUS|Cooler Master|Thermaltake|FSP|DeepCool|XPG|Gigabyte|NZXT|Lian Li|Antec|Enermax|Montech|SilverStone|Sharkoon|Fractal|EVGA|Super Flower|Zalman|Endorfy|Chieftec|Razer|Phanteks|Aerocool|High Power)/i, cool: /^(Thermalright|DeepCool|Arctic|Noctua|be quiet|Cooler Master|ID-Cooling|Corsair|NZXT|MSI|ASUS|Lian Li|Thermaltake|Scythe|Gamdias|Zalman|Montech|Endorfy|Xigmatek|Aerocool|Gigabyte|XPG|Jonsbo|Valkyrie|Phanteks|Fractal|Alpenföhn|SilverStone|Antec)/i, ram: /^(Kingston|Corsair|G\.?Skill|Crucial|Team|XPG|Adata|Patriot|Lexar|Samsung|PNY|Klevv|Gigabyte|Thermaltake|Silicon Power|Hiksemi|Netac|Biwin|Acer|HP|Micron|SK hynix)/i, mobo: /^(ASUS|MSI|Gigabyte|ASRock|Biostar|NZXT)/i, sto: /^(Samsung|WD|Western Digital|Kingston|Crucial|Kioxia|SK hynix|Lexar|Adata|XPG|Corsair|Seagate|Sabrent|Patriot|Team|Solidigm|MSI|Gigabyte|PNY|Sandisk|Toshiba|Transcend|Hiksemi|Netac|Biwin|Acer|HP)/i };
  const trusted = (cat, it) => !TRUST[cat] || TRUST[cat].test(it.name);
  const pickC = (cat, f) => cheapest(DB[cat].filter(x => trusted(cat, x) && f(x))) || cheapest(DB[cat].filter(f));

  /* ---- fiyat/performans ---- */
  let FPC = null;
  function fpScore(cat, it) {
    if (!FPC || FPC.res !== S.goal.res) { FPC = { res: S.goal.res, chip: 0, cpu: 0 }; DB.chip.forEach(c => { if (onSale(c) && c.year >= 2022) FPC.chip = Math.max(FPC.chip, c.f[S.goal.res] / price(c)); }); DB.cpu.forEach(c => { if (onSale(c) && c.year >= 2021) FPC.cpu = Math.max(FPC.cpu, c.idx / price(c)); }); }
    const p = price(it); if (!p) return null;
    if (cat === 'chip') return Math.min(100, Math.round(it.f[S.goal.res] / p / FPC.chip * 100));
    if (cat === 'gpu') return Math.min(100, Math.round(it.chip.f[S.goal.res] / p / FPC.chip * 100));
    if (cat === 'cpu') return Math.min(100, Math.round(it.idx / p / FPC.cpu * 100));
    return null;
  }

  /* ---- her adımda önerilenler ---- */
  const ramRule = (sk, cpu) => sk === 'AM5' ? { t: 'DDR5', lo: 6000, hi: 6400, cl: 32, tot: 32, why: 'AM5 için en verimli aralık: DDR5-6000/6400, CL30–32, 2 modül' } : sk === 'LGA1851' ? { t: 'DDR5', lo: 6000, hi: cpu && /Plus/.test(cpu.name) ? 7200 : 6800, cl: 36, tot: 32, why: 'Core Ultra için dengeli aralık: DDR5-6000–' + (cpu && /Plus/.test(cpu.name) ? '7200' : '6800') + ', 2 modül' } : sk === 'LGA1700' ? { t: null, lo: 5600, hi: 6400, cl: 36, tot: 32, why: 'LGA1700 için dengeli aralık: DDR5-5600–6400 ya da DDR4-3200–3600' } : { t: 'DDR4', lo: 3200, hi: 3600, cl: 18, tot: 16, why: 'Bu platform için en verimli aralık: DDR4-3200/3600, CL16–18, 2 modül' };
  function recs(cat) {
    const out = {}, s = S.sel, ok = (c, it) => evalItem(c, it, s).st === 'ok', top = (l, why, n) => l.sort((a, b) => price(a) - price(b)).slice(0, n || 3).forEach((it, i) => { out[it.id] = typeof why === 'function' ? why(it, i) : why; });
    const g = pgame('res'), T = S.goal.target || Math.min(S.goal.hz, 144);
    if (cat === 'gpu') {
      const cpu = s.cpu || REF.cpu, l = DB.chip.filter(c => onSale(c) && c.year >= 2022 && c.variants.some(v => evalItem('gpu', v, s).st !== 'err')).map(c => { const r = fps(Object.assign({}, s, { cpu, gpu: c.variants[0] }), S.goal, g); return { c, f: r.na ? 0 : r.gpu }; });
      const hit = l.filter(x => x.f >= T).map(x => x.c);
      if (hit.length) top(hit, (it, i) => `${g.name} oyununda ${T} FPS hedefini karşılayan ${i ? (i + 1) + '. ' : ''}en ucuz kart`);
      else l.sort((a, b) => b.f / price(b.c) - a.f / price(a.c)).slice(0, 3).forEach(x => { out[x.c.id] = 'Hedefe ulaşan kart yok; fiyat/performansı en iyi olanlardan'; });
    }
    if (cat === 'cpu') {
      const l = DB.cpu.filter(c => onSale(c) && c.year >= 2020 && evalItem('cpu', c, s).st !== 'err');
      if (s.gpu) { const need = Math.max(T, fps(Object.assign({}, s, { cpu: DB.cpuBy['ryzen-7-9850x3d'] || REF.cpu }), S.goal, g).gpu * 1.05); const hit = l.filter(c => fps(Object.assign({}, s, { cpu: c }), S.goal, g).cpu >= need); if (hit.length) top(hit, 'Seçtiğin ekran kartını darboğaza sokmayan en ucuz işlemcilerden'); else l.sort((a, b) => b.idx - a.idx).slice(0, 2).forEach(c => { out[c.id] = 'Bu ekran kartı için en hızlı uyumlu işlemcilerden'; }); }
      else l.filter(c => c.year >= 2022 && c.cores >= 6).sort((a, b) => b.idx / price(b) - a.idx / price(a)).slice(0, 3).forEach(c => { out[c.id] = 'Oyun performansı / fiyat oranı en iyi işlemcilerden'; });
    }
    if (cat === 'mobo' && s.cpu) top(DB.mobo.filter(m => onSale(m) && ok('mobo', m) && m.dimm >= 2 && (s.cpu.maxW > 150 ? m.vrm >= 2 : true) && (s.cpu.maxW > 240 ? m.vrm >= 3 : true) && (!s.cpu.ramTypes.includes('DDR5') || m.ramType === 'DDR5')), m => `${s.cpu.name} ile sorunsuz çalışan, güç tasarımı yeterli en ucuz anakartlardan`);
    if (cat === 'ram') {
      const sk = s.cpu ? s.cpu.socket : s.mobo ? s.mobo.socket : null; if (sk) { const R = ramRule(sk, s.cpu), ty = s.mobo ? s.mobo.ramType : R.t || (s.cpu && s.cpu.ramTypes.includes('DDR5') ? 'DDR5' : 'DDR4'), d4 = ty === 'DDR4';
        top(DB.ram.filter(r => onSale(r) && r.type === ty && r.n === 2 && r.total === (d4 ? 16 : R.tot) && r.speed >= (d4 ? 3200 : R.lo) && r.speed <= (d4 ? 3600 : R.hi) && r.cl <= (d4 ? 18 : R.cl) && ok('ram', r)), d4 && R.t !== 'DDR4' ? 'DDR4 anakart için en verimli aralık: 3200–3600 MHz, CL16–18, 2 modül' : R.why); }
    }
    if (cat === 'cool' && s.cpu) { if (s.cpu.box && s.cpu.maxW <= 95) out[DB.cool[0].id] = 'Bu işlemcinin kutu soğutucusu yeterli; ek masraf gerekmez'; top(DB.cool.filter(c => onSale(c) && !c.box && c.cap >= s.cpu.maxW * 1.2 && ok('cool', c)), c => `${s.cpu.maxW} W'lık işlemciyi payla taşıyan en ucuz soğutuculardan`, s.cpu.box && s.cpu.maxW <= 95 ? 2 : 3); }
    if (cat === 'sto') DB.sto.filter(x => onSale(x) && trusted('sto', x) && x.type === 'N4' && x.gb >= 1000 && x.gb <= 2000 && ok('sto', x)).sort((a, b) => price(a) / a.gb - price(b) / b.gb).slice(0, 3).forEach(x => { out[x.id] = 'Gen4 NVMe, GB başına en ucuzlardan; oyun için hızı fazlasıyla yeter'; });
    if (cat === 'psu') { const pw = power(s); if (pw.has) top(DB.psu.filter(p => onSale(p) && trusted('psu', p) && p.watt >= pw.rec && p.watt <= pw.rec * 1.4 && /Gold|Platinum|Titanium/.test(p.rating) && (!s.gpu || s.gpu.chip.conn !== '12V' || p.atx >= 3) && ok('psu', p)), `Önerilen ${pw.rec} W'ı karşılayan, 80+ Gold ve üstü en ucuz güç kaynaklarından`); }
    if (cat === 'case') top(DB.case.filter(c => onSale(c) && !c.approx && c.look === 'm' && c.fans >= 2 && !/PSU dahil/i.test(c.name) && ok('case', c)), 'Mesh ön panelli, fanlı ve seçtiğin parçaların hepsinin sığdığı en ucuz kasalardan');
    return out;
  }

  /* ---- amaca, bütçe aralığına ve hedef FPS'ye göre akıllı kasa ---- */
  const PURP = { oyun: 'Oyun', yayin: 'Oyun + canlı yayın', yazilim: 'Yazılım ve kodlama', render: '3B modelleme ve render', kurgu: 'Video kurgu', ai: 'Yapay zekâ (yerel model)', ofis: 'Ofis ve günlük' };
  const PRIO = { denge: 'Dengeli', gpu: 'Ekran kartı güçlü olsun', cpu: 'İşlemci güçlü olsun' };
  const gpuCls = c => { const f = c.f[1440]; return f >= 140 ? 3 : f >= 100 ? 2 : f >= 60 ? 1 : 0; };
  const moboTier = m => /^[XZ]\d/.test(m.chipset) ? 2 : /^B\d|^H[3-7]70/.test(m.chipset) ? 1 : 0;
  const heavy = () => ['render', 'kurgu', 'ai'].includes(S.goal.purpose);
  const PLC = {};
  /* cls: ekran kartının sınıfı (0 giriş … 3 en üst). Sınıf yükseldikçe anakart, bellek ve soğutucu tabanı da yükselir */
  function platformOf(cpu, cls) {
    cls = Math.max(cls || 0, cpu.threads >= 24 || cpu.maxW > 200 ? 2 : cpu.threads >= 16 ? 1 : 0); const key = cpu.id + ':' + cls + ':' + (S.goal.purpose || '') ; if (key in PLC) return PLC[key];
    const s = { cpu }, d5 = cpu.ramTypes.includes('DDR5'), okM = m => onSale(m) && m.form !== 'I' && m.form !== 'E' && (!d5 || m.ramType === 'DDR5') && evalItem('mobo', m, s).st === 'ok';
    const floors = [m => cls >= 3 && (moboTier(m) >= 2 || (moboTier(m) >= 1 && m.vrm >= 3)) && m.pcie >= 4, m => cls >= 2 && moboTier(m) >= 1 && m.vrm >= 2 && m.pcie >= 4, m => cls >= 1 && m.pcie >= 4 && (cpu.maxW > 150 ? m.vrm >= 2 : true), m => cpu.maxW > 150 ? m.vrm >= 2 : true, m => true];
    let mobo = null; for (const f of floors) { mobo = pickC('mobo', m => okM(m) && f(m)); if (mobo) break; }
    if (!mobo) return PLC[key] = null; s.mobo = mobo;
    const R = ramRule(cpu.socket, cpu), d4 = mobo.ramType === 'DDR4', want = heavy() && cls >= 1 ? 64 : d4 && cls === 0 && (S.goal.purpose || 'oyun') === 'oyun' ? 16 : 32;
    const rf = (tot, strict) => pickC('ram', r => onSale(r) && r.type === mobo.ramType && r.n === 2 && r.total === tot && (!strict || (r.speed >= (d4 ? 3200 : R.lo) && r.speed <= (d4 ? 3600 : R.hi) && r.cl <= (d4 ? 18 : R.cl + 4))) && evalItem('ram', r, s).st === 'ok');
    const ram = rf(want, true) || rf(32, true) || rf(32, false) || rf(16, true) || rf(16, false);
    if (!ram) return PLC[key] = null;
    const k = cls >= 2 ? 1.3 : 1.12, cf = (m, strict) => pickC('cool', c => onSale(c) && !c.box && c.air && price(c) >= 450 && !/fanl[ıi]$|kasa fan/i.test(c.name) && (!strict || !c.approx) && c.cap >= cpu.maxW * m && evalItem('cool', c, s).st === 'ok');
    const cool = cpu.box && cpu.maxW <= 95 && cls <= 1 ? DB.cool[0] : cf(k, true) || cf(1.12, true) || cf(1.1, false) || cheapest(DB.cool.filter(c => onSale(c) && !c.box && c.cap >= cpu.maxW && evalItem('cool', c, s).st !== 'err'));
    return PLC[key] = cool ? { mobo, ram, cool, cost: price(mobo) + price(ram) + price(cool) } : null;
  }
  function finish(gpu, cpu, pl) {
    const s = { cpu, mobo: pl.mobo, ram: pl.ram }, cls = gpu ? gpuCls(gpu.chip) : 0; if (gpu) s.gpu = gpu;
    const cf = f => cheapest(DB.case.filter(c => onSale(c) && !c.approx && c.type !== 'I' && !/PSU dahil/i.test(c.name) && f(c) && evalItem('case', c, s).st === 'ok'));
    s.case = cf(c => c.look === 'm' && c.fans >= (cls >= 2 ? 3 : 2)) || cf(c => c.look === 'm' && c.fans >= 2) || cf(c => true);
    s.cool = evalItem('cool', pl.cool, s).st !== 'err' ? pl.cool : cheapest(DB.cool.filter(c => onSale(c) && !c.box && c.cap >= cpu.maxW * 1.1 && evalItem('cool', c, s).st === 'ok'));
    const sf = (g, n4) => cheapest(DB.sto.filter(x => onSale(x) && trusted('sto', x) && x.nvme && x.type !== 'N5' && (!n4 || x.type === 'N4') && x.gb >= g && x.gb < g * 2));
    s.sto = (heavy() && cls >= 1 ? sf(2000, true) : null) || sf(1000, cls >= 1) || sf(1000, false);
    const pw = power(s), pf = rx => cheapest(DB.psu.filter(p => onSale(p) && trusted('psu', p) && p.watt >= pw.rec && rx.test(p.rating) && (!gpu || gpu.chip.conn !== '12V' || cls < 2 || p.atx >= 3) && evalItem('psu', p, s).st === 'ok'));
    s.psu = (cls >= 2 ? pf(/Gold|Platinum|Titanium/) : null) || pf(/Bronze|Silver|Gold|Platinum|Titanium/) || pf(/./);
    for (const k of ['case', 'cool', 'sto', 'psu']) if (!s[k]) return null;
    return issues(s).some(i => i.lvl === 'err') ? null : s;
  }
  function purpScore(gpu, cpu, s) {
    const P = S.goal.purpose || 'oyun', c = gpu && gpu.chip, nv = c && c.v === 'N' && /RTX/.test(c.name);
    const G = c ? c.f[S.goal.res] / 167.3 : 0.03, C = cpu.idx / 100, M = Math.min(cpu.threads, 32) / 32, V = c ? Math.min(c.vram, 24) / 24 : 0;
    const w = { yayin: [.55, .25, .2, 0], yazilim: [.1, .25, .65, 0], render: [.3, .1, .45, .15], kurgu: [.3, .2, .35, .15], ai: [.25, 0, .15, .6], ofis: [.05, .55, .4, 0] }[P];
    if (!w) { const a = avgFps(s) / 200, pr = S.goal.prio; return pr === 'gpu' ? a * .6 + G * .4 : pr === 'cpu' ? a * .6 + (C * .7 + M * .3) * .4 : a; }
    const k = w.slice(); if (S.goal.prio === 'gpu') { k[0] *= 1.6; k[3] *= 1.3; } if (S.goal.prio === 'cpu') { k[1] *= 1.5; k[2] *= 1.5; }
    const t = k[0] + k[1] + k[2] + k[3], pen = nv || !c ? 1 : P === 'ai' ? .55 : P === 'render' ? .6 : P === 'kurgu' ? .9 : 1;   /* CUDA / OptiX gerektiren işlerde NVIDIA dışı kart cezası */
    return (k[0] * G * pen + k[1] * C + k[2] * M + k[3] * V * pen) / t;
  }
  function smartBuild() {
    const P = S.goal.purpose || 'oyun', game = P === 'oyun' || P === 'yayin', T = game ? S.goal.target || 0 : 0, B = S.goal.budget || 0, Bmin = Math.min(S.goal.bmin || 0, B || Infinity);
    for (const k of Object.keys(PLC)) delete PLC[k];
    const chips = DB.chip.filter(c => c.year >= 2020).map(c => cheapest(c.variants.filter(v => onSale(v)))).filter(Boolean);
    const cpus = DB.cpu.filter(c => onSale(c) && c.year >= 2019 && c.cores >= 4);
    const combos = [];
    for (const gpu of chips) { const cls = gpuCls(gpu.chip); for (const cpu of cpus) {
      if (cls >= 2 && !(cpu.year >= 2022 && cpu.cores >= 6 && cpu.ramTypes.includes('DDR5'))) continue; if (cls >= 3 && cpu.idx < 75) continue; if (cls >= 1 && cpu.cores < 6) continue;
      if (!game && P !== 'ofis' && cpu.cores < 6) continue; if (P === 'yayin' && cpu.cores < 8 && cls >= 1) continue;
      const pl = platformOf(cpu, cls); if (!pl) continue; const s = { gpu, cpu, mobo: pl.mobo, ram: pl.ram }, f = game ? minFps(s, T) : 1; if (f <= 0) continue;
      const bn = game ? bottleneck(s, S.goal) : null; if (game && bn && bn.lvl > 1) continue;
      combos.push({ gpu, cpu, pl, f, sc: purpScore(gpu, cpu, s), c: price(gpu) + price(cpu) + pl.cost });
    } }
    if (P === 'ofis' || P === 'yazilim') for (const cpu of cpus) { if (!cpu.igpu || (P === 'yazilim' && cpu.cores < 6)) continue; const pl = platformOf(cpu, 0); if (!pl) continue; combos.push({ gpu: null, cpu, pl, f: 1, sc: purpScore(null, cpu, { cpu }), c: price(cpu) + pl.cost }); }
    if (!combos.length) return { ok: false, msg: 'Satışta fiyatı bilinen, birbirine uyan parça bulunamadı.' };
    const fit = s => { const t = total(s).t; return !B || t <= B; };
    const tryList = (l, n) => { for (const x of l.slice(0, n || 60)) { const s = finish(x.gpu, x.cpu, x.pl); if (s && fit(s)) return { s, x }; } return null; };
    let res = null, msg = ''; ALT = null; S.altOpen = false;
    if (T) {
      const hit = combos.filter(x => x.f >= T).sort((a, b) => a.c - b.c);
      if (B) { const inB = hit.filter(x => x.c <= B); res = tryList(inB.filter(x => x.c >= Bmin * 0.75).sort((a, b) => b.sc - a.sc)) || tryList(inB); }
      else res = tryList(hit);
      if (!res) { const any = hit.length ? (() => { for (const x of hit.slice(0, 20)) { const s = finish(x.gpu, x.cpu, x.pl); if (s) return s; } return null; })() : null; if (any) ALT = { sel: any, la: `${fmtTL(B)} bütçeli kasa`, lb: `${T} FPS veren kasa`, cur: 0 }; msg = any ? `Her oyunda ${T} FPS veren en ucuz dengeli kasa ${totTxt(any)} tutuyor; bütçen ${fmtTL(B)}. Bütçe içindeki en iyi kasa toplandı.` : `Seçtiğin oyun ve ayarlarda her oyunda ${T} FPS veren sistem yok; en iyisi toplandı. En ağır oyunu listeden çıkarmayı ya da ölçeklemeyi açmayı dene.`; }
    }
    if (!res) {
      const l = combos.filter(x => !B || x.c <= B).sort((a, b) => b.sc - a.sc);
      if (l.length) { const best = l[0].sc; for (let k = 1; !res && k > 0.15; k -= 0.03) res = tryList(l.filter(x => x.sc <= best * k && x.sc > best * (k - 0.03)).sort((a, b) => b.sc - a.sc || a.c - b.c), 25); }
    }
    if (!res) { let ch = null; for (const x of combos.slice().sort((a, b) => a.c - b.c).slice(0, 40)) { const s = finish(x.gpu, x.cpu, x.pl); if (s) { ch = s; break; } } return { ok: false, msg: B ? `${fmtTL(B)} bütçeyle tam bir kasa çıkmıyor.${ch ? ' Güncel fiyatlarla en ucuz tam kasa ' + totTxt(ch) + ' tutuyor.' : ''}` : 'Uyumlu tam kasa çıkmadı.' }; }
    S.sel = res.s; S.chip = null;
    const names = selGames().map(g => g.name).join(', '); let hard = null; if (game) selGames().forEach(g => { const r = fps(res.s, S.goal, g); if (!r.na && !(g.cap && T && g.cap < T) && (!hard || r.fps < hard.f)) hard = { n: g.name, f: r.fps }; });
    const tt = total(res.s).t;
    S.smart = { game, purpose: PURP[P], msg: msg || (T ? `Seçtiğin her oyunda en az ${T} FPS veren${B ? ', bütçene uyan' : ' en ucuz'} dengeli kasa toplandı.` : B ? `${Bmin ? fmtTL(Bmin) + ' – ' : ''}${fmtTL(B)} bütçeyle “${PURP[P]}” için en iyi dengeli kasa toplandı.` : `“${PURP[P]}” için en güçlü dengeli kasa toplandı.`) + (B && Bmin && tt < Bmin ? ` Tutar alt sınırın (${fmtTL(Bmin)}) altında kaldı; daha pahalısı bu amaçta kayda değer fark yaratmıyor.` : ''), f: game ? minFps(res.s, T) : 0, a: game ? avgFps(res.s) : 0, names, hard: hard && selGames().length > 1 ? hard.n : '', t: totTxt(res.s), cls: res.s.gpu ? gpuCls(res.s.gpu.chip) : 0, nogpu: !res.s.gpu };
    return { ok: true };
  }

  /* ---- iki kasayı karşılaştırma (bütçedeki ↔ hedefi tutan) ---- */
  let ALT = null;
  const altBlock = () => ALT ? `<div class="navrow" style="margin:10px 0 4px;justify-content:flex-start"><button type="button" class="btn" id="altcmp">İki kasayı karşılaştır</button><button type="button" class="btn sec" id="altswap">${esc(ALT.cur ? ALT.la : ALT.lb)}ya geç (${totTxt(ALT.sel)})</button></div><p class="fine keep">Şu an: <b>${esc(ALT.cur ? ALT.lb : ALT.la)}</b></p>` : '';
  const altSwap = () => { const o = S.sel; S.sel = ALT.sel; ALT.sel = o; ALT.cur = 1 - ALT.cur; S.chip = null; if (S.smart) { S.smart.a = S.smart.game ? avgFps(S.sel) : 0; S.smart.f = S.smart.game ? minFps(S.sel, S.goal.target) : 0; S.smart.t = totTxt(S.sel); } };
  function altOverlay() {
    if (!ALT || !S.altOpen) return '';
    const A = ALT.cur ? ALT.sel : S.sel, Bb = ALT.cur ? S.sel : ALT.sel, cols = [A, Bb], nm = [ALT.la, ALT.lb], tot = cols.map(x => total(x).t), gs = selGames();
    const w = (v, i, hi) => v[0] !== v[1] && v[i] === (hi ? Math.max(...v) : Math.min(...v)) ? 'win' : '';
    const partRows = CATS.map(c => { const a = A[c], b = Bb[c], same = (a && a.id) === (b && b.id); return `<tr class="${same ? 'same' : ''}"><td>${CN[c]}</td>${cols.map(x => { const it = x[c]; return `<td${same ? '' : ' style="background:rgba(255,157,60,.07)"'}>${it ? `<b>${esc(it.name)}</b><br><span class="fine">${isBox(it) ? 'işlemciyle gelir' : price(it) != null ? (preal(it) ? '' : '≈ ') + fmtTL(price(it)) : ''}</span>` : '<span class="fine">yok</span>'}</td>`; }).join('')}</tr>`; }).join('');
    const fr = gs.map(g => { const r = cols.map(x => fps(x, S.goal, g)), v = r.map(q => q.na ? 0 : Math.round(q.fps)); return `<tr><td>${esc(g.name)}</td>${v.map((q, i) => `<td class="${w(v, i, 1)}">${q ? '≈ ' + q + ' FPS' : 'çalışmaz'}</td>`).join('')}</tr>`; }).join('');
    const av = cols.map(x => Math.round(avgFps(x))), sp = (x, k) => x.gpu ? x.gpu.chip[k] : '—';
    const row = (n, v, cls) => `<tr><td>${n}</td>${v.map((q, i) => `<td class="${cls ? cls[i] : ''}">${q}</td>`).join('')}</tr>`;
    return `<div class="ovbg" data-altclose="1"><div class="ov wide" role="dialog" aria-label="İki kasa karşılaştırması"><h3>İki kasa karşılaştırması</h3>
    <p class="lead">Fark: <b>${fmtTL(Math.abs(tot[1] - tot[0]))}</b>${av[0] && av[1] ? `, ortalama FPS farkı <b>%${Math.round(Math.abs(av[1] / av[0] - 1) * 100)}</b>` : ''}.</p>
    <div style="overflow-x:auto"><table class="parts cmp big ${UI.all ? '' : 'diffonly'}">
    <tr><td></td>${nm.map((n, i) => `<td><div class="altshot" id="altshot${i}"></div><b>${esc(n)}</b><br><span class="fine">${i === ALT.cur ? 'şu an seçili' : ''}</span></td>`).join('')}</tr>
    ${row('Toplam tutar', cols.map(totTxt).map(x => `<b>${x}</b>`), [w(tot, 0), w(tot, 1)])}
    ${gs.length ? row('Ortalama FPS', av.map(x => '≈ ' + x), [w(av, 0, 1), w(av, 1, 1)]) + fr : ''}
    ${row('Ekran belleği', cols.map(x => x.gpu ? x.gpu.chip.vram + ' GB' : '—'))}
    ${row('Güç kaynağı', cols.map(x => x.psu ? x.psu.watt + ' W · ' + x.psu.rating : '—'))}
    ${partRows}</table></div>
    <div class="navrow"><button type="button" class="btn" id="altswap">${esc(ALT.cur ? ALT.la : ALT.lb)}ya geç</button><button type="button" class="btn sec" data-cmpall="1">${UI.all ? 'Yalnızca farklar' : 'Tüm satırlar'}</button><button type="button" class="btn sec" data-altclose="1">Kapat</button></div></div></div>`;
  }
  function altShots() { const K3 = glStage(); if (!ALT || !S.altOpen || !K3 || !K3.snap) return; const A = ALT.cur ? ALT.sel : S.sel, Bb = ALT.cur ? S.sel : ALT.sel; [A, Bb].forEach((x, i) => { const el = $('#altshot' + i); if (el) { const u = K3.snap(spec3d(x), 640, 420); el.innerHTML = u ? `<img alt="" src="${u}">` : ''; } }); K3.set(spec3d(S.sel)); }

  /* ---- yükseltme önerileri ---- */
  function upgrades(B, s0) {
    const s = s0 || S.sel; if (!s.cpu || !s.gpu) return null;
    const f0 = avgFps(s), out = [], add = (t, d, s2, cost, parts) => { const g = avgFps(s2) / f0 - 1; if (g >= 0.05 && (!B || cost <= B) && !issues(s2).some(i => i.lvl === 'err')) out.push({ t, d, s2, cost, g, parts, v: g / cost }); };
    const needPsu = s2 => { if (!s.psu) return null; const e = evalItem('psu', s.psu, Object.assign({}, s2, { psu: undefined })); const pw = power(s2); return e.st === 'err' || s.psu.watt < pw.rec ? cheapest(DB.psu.filter(p => onSale(p) && trusted('psu', p) && p.watt >= pw.rec && /Gold|Platinum|Titanium/.test(p.rating) && evalItem('psu', p, s2).st === 'ok')) : null; };
    for (const c of DB.chip) { if (c.f[S.goal.res] <= s.gpu.chip.f[S.goal.res] * 1.1) continue; const v = cheapest(c.variants.filter(v => onSale(v) && evalItem('gpu', v, s).st !== 'err')); if (!v) continue; const s2 = Object.assign({}, s, { gpu: v }), p = needPsu(s2); if (p) s2.psu = p; add(`Ekran kartı: ${c.name}`, `${s.gpu.chip.name} yerine ${v.name}${p ? `; güç kaynağı da ${p.name} ile değişmeli` : '; başka parça değişmez'}.`, s2, price(v) + (p ? price(p) : 0), p ? 2 : 1); }
    if (s.mobo) for (const c of DB.cpu) { if (!onSale(c) || c.idx <= s.cpu.idx * 1.08 || c.socket !== s.mobo.socket) continue; if (evalItem('cpu', c, s).st === 'err') continue; const s2 = Object.assign({}, s, { cpu: c }); let extra = 0, note = ''; if (s.cool && (evalItem('cool', s.cool, s2).st === 'err' || s.cool.cap < c.maxW)) { const k = cheapest(DB.cool.filter(k => onSale(k) && !k.box && k.cap >= c.maxW * 1.1 && evalItem('cool', k, s2).st === 'ok')); if (!k) continue; s2.cool = k; extra = price(k); note = `; soğutucu da ${k.name} ile değişmeli`; } add(`İşlemci: ${c.name}`, `Aynı anakarta takılır${evalItem('cpu', c, s).st === 'warn' ? ' (BIOS güncellemesi gerekebilir)' : ''}${note || '; başka parça değişmez'}.`, s2, price(c) + extra, extra ? 2 : 1); }
    const seen = {}; for (const c of DB.cpu.filter(c => onSale(c) && c.year >= 2022 && c.idx > s.cpu.idx * 1.15 && (!s.mobo || c.socket !== s.mobo.socket)).sort((a, b) => price(a) - price(b))) { if (seen[c.socket] >= 3) continue; const pl = platformOf(c, gpuCls(s.gpu.chip)); if (!pl) continue; seen[c.socket] = (seen[c.socket] || 0) + 1; const keepRam = s.ram && s.ram.type === pl.mobo.ramType && s.ram.n <= pl.mobo.dimm, s2 = Object.assign({}, s, { cpu: c, mobo: pl.mobo, ram: keepRam ? s.ram : pl.ram, cool: s.cool && evalItem('cool', s.cool, { cpu: c, mobo: pl.mobo, case: s.case }).st === 'ok' && s.cool.cap >= c.maxW ? s.cool : pl.cool }); add(`Platform: ${c.name} + ${pl.mobo.chipset}`, `İşlemci, anakart (${pl.mobo.name})${keepRam ? '' : ' ve bellek (' + pl.ram.name + ')'}${s2.cool !== s.cool ? ', soğutucu (' + s2.cool.name + ')' : ''} birlikte değişir.`, s2, price(c) + price(pl.mobo) + (keepRam ? 0 : price(pl.ram)) + (s2.cool !== s.cool ? price(s2.cool) : 0), 3); }
    if (s.ram && (s.ram.n === 1 || s.ram.total < 16)) { const r = cheapest(DB.ram.filter(r => onSale(r) && r.type === s.ram.type && r.n === 2 && r.total >= 16 && evalItem('ram', r, s).st === 'ok')); if (r) add(`Bellek: ${r.name}`, 'Çift kanal ve yeterli kapasite; işlemciye bağlı oyunlarda takılmayı azaltır.', Object.assign({}, s, { ram: r }), price(r), 1); }
    const best = {}; out.sort((a, b) => b.v - a.v); const res = [];
    for (const u of out) { const k = u.t.split(':')[0]; best[k] = (best[k] || 0) + 1; if (best[k] <= 3) res.push(u); }
    return { f0, list: res.slice(0, 8), n: out.length };
  }
  function upBlock() {
    const B = S.goal.upb || 0, u = upgrades(B), cur = total(S.sel);
    return `<div class="blk"><h3>Yükseltme modu</h3><p class="ex" style="margin:0 0 10px">Elindeki bilgisayarı parça parça seç, sonra bu listeye bak: harcadığın paraya en çok FPS kazandıran değişiklikler başta gelir. Gerekiyorsa yanında değişmesi gereken parça da hesaba katılır.</p>
    <div class="tools" style="margin-bottom:10px"><label class="chk" for="upb">Yükseltme bütçesi (TL)</label><input type="number" id="upb" min="0" step="500" inputmode="numeric" placeholder="sınırsız" value="${B || ''}" style="max-width:160px"></div>
    ${!u ? '<p class="fine">İşlemci ve ekran kartını seçince öneriler burada görünür.</p>' : u.list.length ? `<ul class="tips">${u.list.map((x, i) => `<li><div><b>${esc(x.t)} · ≈ ${fmtTL(x.cost)}</b><span>${esc(x.d)} Ortalama ≈ ${Math.round(u.f0)} → ${Math.round(u.f0 * (1 + x.g))} FPS. Harcanan her 10.000 TL için %${(x.v * 1e6).toFixed(1)} kazanç.</span><span class="seg" style="margin-top:6px"><button type="button" data-upapply="${i}">Bu değişikliği uygula</button></span></div><em>+%${Math.round(x.g * 100)}</em></li>`).join('')}</ul>` : `<p class="fine">${B ? fmtTL(B) + ' bütçeyle' : 'Bu sistemde'} seçtiğin oyunlarda %5'ten fazla kazandıran bir değişiklik yok${B ? '; bütçeyi artırmayı dene' : ''}.</p>`}
    <p class="fine" style="margin-top:8px">Kazanç, seçtiğin ${selGames().length} oyunun ${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[S.goal.res]} ${PRESET[S.goal.preset].n} ayarındaki ortalama FPS değişimidir. Fiyatlar Aralık 2026'da en ucuz 5 satıcının ortasıdır; eski parçanı satarsan net maliyet düşer.</p></div>`;
  }

  /* ---- ek ayrıntılar (özellik tabloları) ---- */
  const SP = window.D_SPEC || {};
  const SPL = {
    case: [['dim', 'Dış ölçü (Y × D × G)'], ['col', 'Renk'], ['led', 'Aydınlatma'], ['side', 'Yan panel'], ['mat', 'Gövde malzemesi'], ['fs', 'Fan yuvası', ' adet', 'hi'], ['dk', 'Disk yuvası', ' adet', 'hi'], ['ex', 'Genişleme yuvası', '', 'hi'], ['usb', 'Ön USB', ' adet', 'hi'], ['wt', 'Ağırlık', ' kg'], ['pp', 'Güç kaynağı yeri']],
    cool: [['led', 'Aydınlatma'], ['fz', 'Fan boyutu'], ['rpm', 'Fan hızı', ' dev/dk'], ['db', 'Gürültü', ' dB', 'lo'], ['cfm', 'Hava akışı', ' CFM', 'hi'], ['pr', 'Pompa hızı', ' dev/dk'], ['con', 'Fan bağlantısı'], ['wt', 'Ağırlık', ' g']],
    psu: [['mod', 'Kablo tipi'], ['fz', 'Fan', ' mm'], ['ef', 'Verim', '%', 'hi'], ['dim', 'Gövde ölçüsü']],
    mobo: [['sata', 'SATA yuvası', ' adet', 'hi'], ['usb', 'Arka USB', ' adet', 'hi'], ['u4', 'USB4', ' adet', 'hi'], ['bt', 'Bluetooth'], ['mr', 'En çok RAM', ' GB', 'hi']],
    gpu: [['led', 'Aydınlatma'], ['pw', 'Güç', ' W'], ['bs', 'Artırılmış hız', ' MHz', 'hi']],
    cpu: [['ca', 'Önbellek', ' MB', 'hi'], ['hz', 'Temel hız', ' GHz', 'hi'], ['tb', 'Turbo hız', ' GHz', 'hi'], ['tm', 'En yüksek sıcaklık', ' °C'], ['rs', 'Desteklenen RAM hızı', ' MHz', 'hi'], ['mr', 'En çok RAM', ' GB', 'hi']],
    ram: [['v', 'Voltaj', ' V'], ['h', 'Modül yüksekliği', ' mm', 'lo']],
    sto: [['rd', 'Okuma hızı', ' MB/sn', 'hi'], ['wr', 'Yazma hızı', ' MB/sn', 'hi'], ['ct', 'Önbellek tipi'], ['rp', 'Dönüş hızı', ' dev/dk'], ['if', 'Arabirim']]
  };
  const caseDim = o => { if (!o || !(o.eh && o.ed && o.ew)) return null; const a = [o.eh, o.ed, o.ew], W = Math.min(...a), r = a.filter((x, i) => i !== a.indexOf(W)), H = o.eh !== W ? o.eh : Math.max(...r), D = r[0] === H ? r[1] : r[0]; return W >= 150 && W <= 340 && H >= 250 && H <= 720 && D >= 220 && D <= 720 ? { H, D, W } : null; };
  function specRows(cat, it) {
    const o = SP[it.id] || {}, d = cat === 'case' ? caseDim(o) : null;
    return (SPL[cat] || []).map(f => { let v = f[0] === 'dim' && cat === 'case' ? (d ? `${d.H} × ${d.D} × ${d.W} mm` : null) : o[f[0]]; return [f[1], v == null ? null : v + (typeof v === 'number' ? f[2] || '' : ''), typeof v === 'number' ? v : undefined, f[3]]; });
  }
  const specBlock = (cat, it) => { const r = specRows(cat, it).filter(x => x[1] != null); return r.length ? `<h4>Ek özellikler</h4><table class="parts">${r.map(x => `<tr><td>${x[0]}</td><td>${esc(String(x[1]))}</td></tr>`).join('')}</table><p class="fine">Kaynak: Akakçe ürün sayfasındaki özellik tablosu.</p>` : ''; };

  /* ---- yan yana karşılaştırma ---- */
  const CMPN = { chip: 'Ekran kartı modeli', gpu: 'Ekran kartı' };
  const yn = b => b ? 'Var' : 'Yok';
  function cmpFields(cat, it) {
    const p = price(it), F = [], add = (k, v, n, dir) => F.push([k, v, n, dir]);
    add('Fiyat', p == null ? 'veri yok' : (preal(it) ? '' : '≈ ') + (S.goal.showTL ? fmtTL(p) : 'fiyat endeksi ' + Math.round(p / 100)), p, 'lo');
    add('Fiyat kaynağı', p == null ? '—' : preal(it) ? (pov(it) ? 'Senin girdiğin fiyat' : PX(it.id) && PX(it.id)[3] === 1 ? (SPR.pxd || '17 Aralık 2026') + ', Akakçe\'deki güvenilir mağazaların en ucuz üçünün ortası' : (SPR.pxd || '17 Aralık 2026') + ', Akakçe\'deki pazaryeri satıcıları (güvenilir mağaza ilanı yok)') : 'tahmin (satışta ilan yok)');
    add('Fiyat seviyesi', PRC(it.id) ? TL(PRC(it.id)[0]) + ` · kategoride %${Math.round(PRC(it.id)[1] / 10)}` : '—');
    const chipF = c => { add('Bellek (VRAM)', `${c.vram} GB ${c.vtype}`, c.vram, 'hi'); add('1080p ortalama', Math.round(c.f[1080]) + ' FPS', c.f[1080], 'hi'); add('1440p ortalama', Math.round(c.f[1440]) + ' FPS', c.f[1440], 'hi'); add('4K ortalama', Math.round(c.f[2160]) + ' FPS', c.f[2160], 'hi'); add('Işın izleme (1440p)', c.rtHw ? Math.round(c.rt) + ' FPS' : 'yok', c.rtHw ? c.rt : 0, 'hi'); add('Güç tüketimi', c.tdp + ' W', c.tdp, 'lo'); add('Önerilen güç kaynağı', c.psu + ' W', c.psu, 'lo'); add('Güç bağlantısı', c.conn === '12V' ? '12V-2x6' : c.conn === 'none' ? 'ek güç yok' : c.conn.replace('x', '×') + '-pin'); add('Arayüz', `PCIe ${c.gen}.0 x${c.lanes}`); add('Ölçekleme', c.up); add('Kare üretimi', c.fg.length ? c.fgName : 'yok', c.fg.length ? Math.max(...c.fg) : 0, 'hi'); add('Çıkış yılı', String(c.year), c.year, 'hi'); };
    if (cat === 'chip') { chipF(it); add('Üretici modeli sayısı', String(it.variants.length)); add('Gövde uzunluğu', `${Math.min(...it.variants.map(v => v.len))}–${Math.max(...it.variants.map(v => v.len))} mm`); }
    if (cat === 'gpu') { const li = lineInfo(it); add('Seri sınıfı', li[0]); add('Seri özelliği', li[1]); add('Fan', String(it.fans), it.fans, 'hi'); add('Uzunluk', (it.approx ? '≈ ' : '') + it.len + ' mm', it.len, 'lo'); add('Kalınlık', it.slots + ' slot', it.slots, 'lo'); add('Ölçü', it.approx ? 'tahmini' : 'ürün sayfasından'); const e = it.ep || {}, d = v => v == null || v === '' ? '—' : v, kn = k => k in e; add('Yükseklik', e.h ? e.h + ' mm' : '—', e.h, 'lo'); add('Kalınlık (mm)', e.w ? e.w + ' mm' : '—', e.w, 'lo'); add('Arka plaka', kn('bp') ? yn(e.bp) : '—'); add('Çift yönlü fan', kn('bi') ? yn(e.bi) : '—'); add('Aydınlatma', kn('led') ? e.led || 'Yok' : '—'); add('Renk', d(e.col)); add('Görüntü çıkışları', e.dp ? `${e.dp} DisplayPort, ${e.hdmi || '?'} HDMI` : '—'); add('Güç girişi', d(e.pwr)); add('Fabrika hız ayarı', e.boost ? e.boost + ' MHz' : '—', e.boost, 'hi'); add('Model kodu', d(e.code)); add('Donanım teknolojileri', d(e.tech)); add('Ayrıntı kaynağı', !it.ep ? 'bu model için ayrıntı henüz alınmadı' : e.src === 'E' ? 'Epey ürün sayfası' : 'Alternate ürün sayfası (fan ve arka plaka bilgisi yok)'); chipF(it.chip); }
    if (cat === 'chip' || cat === 'gpu') { const fp = fpScore(cat, it); add('Fiyat/performans', fp == null ? '—' : fp + ' / 100', fp, 'hi'); const cpu = S.sel.cpu || REF.cpu; selGames().slice(0, 6).forEach(g => { const r = fps(Object.assign({}, S.sel, { cpu, gpu: cat === 'chip' ? it.variants[0] : it }), S.goal, g); add(g.name, r.na ? 'çalışmaz' : `≈ ${Math.round(r.fps)} FPS (%1 düşük ${Math.round(r.low)})`, r.na ? 0 : r.fps, 'hi'); }); }
    if (cat === 'cpu') { add('Soket', it.socket); add('Nesil', it.genName); add('Çekirdek / iş parçacığı', `${it.cores} / ${it.threads}`, it.threads, 'hi'); add('Oyun endeksi', (it.est ? '≈ ' : '') + it.idx, it.idx, 'hi'); add('Ortalama oyunda işlemci tavanı', '≈ ' + Math.round(217 * it.idx / 100) + ' FPS', it.idx, 'hi'); add('TDP', it.tdp + ' W', it.tdp, 'lo'); add('Azami güç', it.maxW + ' W', it.maxW, 'lo'); add('3D V-Cache', yn(it.x3d)); add('Dahili grafik', yn(it.igpu)); add('Kutu soğutucu', yn(it.box)); add('Bellek', it.ramTypes.join(' / ')); add('Çıkış yılı', String(it.year), it.year, 'hi'); const fp = fpScore('cpu', it); add('Fiyat/performans', fp == null ? '—' : fp + ' / 100', fp, 'hi'); const gpu = S.sel.gpu || REF.gpu; selGames().slice(0, 6).forEach(g => { const r = fps(Object.assign({}, S.sel, { cpu: it, gpu }), S.goal, g); add(g.name, r.na ? 'çalışmaz' : `≈ ${Math.round(r.fps)} FPS (tavan ${Math.round(r.cpu)})`, r.na ? 0 : r.fps, 'hi'); }); }
    if (cat === 'mobo') { add('Soket', it.socket); add('Yonga seti', it.chipset); add('Boyut', it.formName); add('Bellek türü', it.ramType); add('RAM yuvası', String(it.dimm), it.dimm, 'hi'); add('En fazla bellek', it.maxRam + ' GB', it.maxRam, 'hi'); add('M.2 yuvası', String(it.m2), it.m2, 'hi'); add('Güç tasarımı (VRM)', ['', 'Giriş', 'Orta', 'Güçlü'][it.vrm], it.vrm, 'hi'); add('Ekran kartı yuvası', 'PCIe ' + it.pcie + '.0', it.pcie, 'hi'); add('Wi-Fi', yn(it.wifi)); add('Hız aşırtma', yn(it.oc)); }
    if (cat === 'ram') { add('Kapasite', it.total + ' GB', it.total, 'hi'); add('Modül', `${it.n} × ${it.gb} GB`); add('Tür', it.type); add('Hız', it.speed + ' MHz', it.speed, 'hi'); add('Gecikme', 'CL' + it.cl, it.cl, 'lo'); add('Gerçek gecikme', (it.cl * 2000 / it.speed).toFixed(1) + ' ns', it.cl / it.speed, 'lo'); add('Profil', it.prof === 'XE' ? 'XMP + EXPO' : it.prof === 'E' ? 'EXPO' : 'XMP'); add('RGB', yn(it.rgb)); if (p) add('GB başına', S.goal.showTL ? fmtTL(p / it.total) : 'endeks ' + Math.round(p / it.total / 10), p / it.total, 'lo'); }
    if (cat === 'sto') { add('Kapasite', gb(it.gb), it.gb, 'hi'); add('Tür', it.typeName); add('Okuma hızı', it.read + ' MB/sn', it.read, 'hi'); if (p) add('GB başına', S.goal.showTL ? (p / it.gb).toFixed(1) + ' TL' : 'endeks ' + Math.round(p / it.gb * 10), p / it.gb, 'lo'); }
    if (cat === 'psu') { add('Güç', it.watt + ' W', it.watt, 'hi'); add('Verim sertifikası', it.rating === 'Standard' ? 'belirtilmemiş' : '80+ ' + it.rating, ['Standard', 'White', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Titanium'].indexOf(it.rating), 'hi'); add('Boyut', it.formName); add('Standart', it.atx >= 3 ? 'ATX ' + it.atx.toFixed(1) : 'ATX 2.x', it.atx, 'hi'); add('12V-2x6 kablo', yn(it.native)); add('PCIe 6+2 pin', (it.approx ? '≈ ' : '') + it.pcie8, it.pcie8, 'hi'); if (p) add('Watt başına', S.goal.showTL ? (p / it.watt).toFixed(1) + ' TL' : 'endeks ' + Math.round(p / it.watt * 10), p / it.watt, 'lo'); }
    if (cat === 'cool') { add('Tür', it.box ? 'Kutu' : it.air ? 'Hava' : 'Sıvı'); if (it.air) add('Yükseklik', (it.approx ? '≈ ' : '') + it.height + ' mm', it.height, 'lo'); else add('Radyatör', it.rad + ' mm', it.rad, 'hi'); add('Taşıdığı güç', '≈ ' + it.cap + ' W', it.cap, 'hi'); add('Fan', String(it.fans), it.fans, 'hi'); add('RGB', yn(it.rgb)); add('Soketler', it.sockets.join(', ')); }
    if (cat === 'case') { add('Tip', it.typeName); add('En büyük anakart', { E: 'E-ATX', A: 'ATX', M: 'mATX', I: 'Mini-ITX' }[it.fits[0]]); add('Ekran kartı payı', (it.approx ? '≈ ' : '') + it.gpuMax + ' mm', it.gpuMax, 'hi'); add('Soğutucu payı', (it.approx ? '≈ ' : '') + it.coolMax + ' mm', it.coolMax, 'hi'); add('Radyatör', it.rads.length ? it.rads.join(', ') + ' mm' : 'yok', it.rads.length ? Math.max(...it.rads) : 0, 'hi'); add('Dahili fan', String(it.fans), it.fans, 'hi'); add('Ön panel', { m: 'Mesh (hava akışı iyi)', g: 'Cam', w: 'Ahşap / kapalı' }[it.look] || '—'); add('Güç kaynağı', it.psu.map(x => x === 'S' ? 'SFX' : 'ATX').join(', ')); }
    const c2 = cat === 'chip' ? 'gpu' : cat, e = cat === 'chip' ? chipEval(it) : evalItem(cat, it, S.sel);
    add('Sisteminle uyumu', e.st === 'ok' ? 'Uyumlu' : (e.st === 'err' ? 'Uyumsuz: ' : 'Uyarı: ') + (e.err[0] || e.warn[0]).msg);
    if (cat !== 'chip') specRows(cat, it).forEach(r => add(r[0], r[1], r[2], r[3]));
    return F;
  }
  function cmpOverlay() {
    const C = S.cmpOpen, ids = C && S.cmpSel[C]; if (!C || !ids || ids.length < 2) return '';
    const by = C === 'chip' ? DB.chipBy : DB[C + 'By'], its = ids.map(i => by[i]).filter(Boolean), cols = its.map(it => cmpFields(C, it)), wins = its.map(() => []);
    const rows = cols[0].map((f, r) => { const vals = cols.map(c => c[r] || []), nums = vals.map(v => v[2]), dir = f[3]; let best = null; if (dir && nums.every(n => typeof n === 'number') && new Set(nums).size > 1) best = dir === 'hi' ? Math.max(...nums) : Math.min(...nums); vals.forEach((v, i) => { if (best != null && v[2] === best) wins[i].push(f[0]); }); return `<tr class="${new Set(vals.map(v => String(v[1]))).size === 1 ? 'same' : ''}"><td>${esc(f[0])}</td>${vals.map(v => `<td class="${best != null && v[2] === best ? 'win' : ''}">${esc(v[1] == null ? '—' : v[1])}</td>`).join('')}</tr>`; }).join('');
    const ch = its.reduce((a, b) => price(b) != null && (a == null || price(b) < price(a)) ? b : a, null);
    return `<div class="ovbg" data-cmpclose="1"><div class="ov wide" role="dialog" aria-label="Karşılaştırma"><h3>${CMPN[C] || CN[C]} karşılaştırması</h3>
    <div style="overflow-x:auto"><table class="parts cmp big ${UI.all ? '' : 'diffonly'}"><tr><td></td>${its.map(it => `<td><div class="cart">${art(C === 'chip' ? 'gpu' : C, C === 'chip' ? it.variants[0] : it, it.id)}</div><b>${esc(C === 'chip' ? it.full : it.name)}</b>${ch && price(it) != null && it !== ch ? `<br><span class="fine">en ucuzundan ${pword(pdiff(it.id, ch.id), 'farksız')}${S.goal.showTL ? ' (' + fmtTL(price(it) - price(ch)) + ' fark)' : ''}</span>` : ch === it ? '<br><span class="fine">en ucuzu</span>' : ''}<br>${C === 'chip' ? '' : akLink(it)}</td>`).join('')}</tr>${rows}
    <tr><td>Öne çıktığı yerler</td>${wins.map(w => `<td class="fine">${w.length ? esc(w.join(', ')) : '—'}</td>`).join('')}</tr>
    <tr><td></td>${its.map(it => `<td>${C === 'chip' ? `<button type="button" class="btn sec" data-cmpchip="${it.id}">Modellerine bak</button>` : `<button type="button" class="btn" data-pick="${C}:${it.id}">Bunu seç</button>`}</td>`).join('')}</tr></table></div>
    <p class="fine" style="margin-top:10px">Yeşil hücre o satırda öndeki parçadır. FPS satırları şu anki ayarlarına ve ${C === 'cpu' ? (S.sel.gpu ? 'seçtiğin ekran kartına' : 'örnek karta (RTX 5070)') : C === 'chip' || C === 'gpu' ? (S.sel.cpu ? 'seçtiğin işlemciye' : 'örnek işlemciye (Ryzen 7 7800X3D)') : 'sistemine'} göre hesaplanır. Arka plaka malzemesi, VRM faz sayısı, kondansatör markası gibi yapım ayrıntıları veride olmadığı için tabloda yok; bunlar için “Akakçe'de güncel fiyat” bağlantısındaki ürün sayfasına bak.</p>
    <div class="navrow"><button type="button" class="btn sec" data-cmpall="1">${UI.all ? 'Yalnızca farklar' : 'Tüm satırlar'}</button><button type="button" class="btn sec" data-cmpclear="${C}">Listeyi temizle</button><button type="button" class="btn sec" data-cmpclose="1">Kapat</button></div></div></div>`;
  }
  const cmpBar = cat => { const k = cat === 'gpu' && !(S.cmpSel.gpu || []).length ? 'chip' : null, l = [cat === 'gpu' ? 'chip' : cat].concat(cat === 'gpu' ? ['gpu'] : []).map(c => [c, S.cmpSel[c] || []]).filter(x => x[1].length); return l.map(([c, ids]) => `<div class="cmpbar"><b>${CMPN[c] || CN[c]} karşılaştırma listesi: ${ids.length}/3</b><span>${ids.map(i => esc(((c === 'chip' ? DB.chipBy : DB[c + 'By'])[i] || {}).name || '')).join(' · ')}</span><span class="seg"><button type="button" data-cmpopen="${c}" ${ids.length < 2 ? 'disabled' : ''}>${ids.length < 2 ? 'Bir parça daha ekle' : 'Yan yana karşılaştır'}</button><button type="button" data-cmpclear="${c}">Temizle</button></span></div>`).join(''); };

  const epBlock = it => { const e = it.ep; if (!e) return '<p class="fine">Bu modelin ölçü, çıkış ve arka plaka gibi ayrıntıları henüz alınmadı.</p>'; const R = [['Ölçü', `${e.len}${e.h ? ' × ' + e.h : ''}${e.w ? ' × ' + e.w : ''} mm (uzunluk${e.h ? ' × yükseklik' : ''}${e.w ? ' × kalınlık' : ''})`]]; if ('bp' in e) R.push(['Soğutma', `${e.fans} fan${e.bi ? ', çift yönlü' : ''}${e.bp ? ', arka plaka var' : ', arka plaka yok'}`]); else if (e.fans) R.push(['Soğutma', `${e.fans} fan`]); if ('led' in e) R.push(['Aydınlatma', e.led || 'Yok']); if (e.col) R.push(['Renk', e.col]); if (e.dp) R.push(['Çıkışlar', `${e.dp} DisplayPort, ${e.hdmi || '?'} HDMI`]); if (e.pwr) R.push(['Güç girişi', e.pwr]); if (e.boost) R.push(['Fabrika hız ayarı', e.boost + ' MHz']); if (e.code) R.push(['Model kodu', e.code]); if (e.tech) R.push(['Teknolojiler', e.tech]); return `<h4>Kart ayrıntıları</h4><table class="parts">${R.map(r => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table><p class="fine">${e.src === 'S' ? `Ölçüler aynı serinin “${esc(e.sib)}” modelinden alındı; soğutucu gövdesi aynıdır. ` : ''}<a class="aklink" href="${e.url}" target="_blank" rel="noopener">${{ E: 'Epey\'de', A: 'Alternate\'te', M: 'Üreticinin sayfasında', S: 'Kaynak sayfada' }[e.src]} tüm özellikler ↗</a>${e.src === 'A' ? ' · Fan sayısı ve arka plaka bilgisi bu kaynakta yok.' : ''}</p>`; };
  /* ---- 3B sahne: seçilen ürünlerden model tarifi ---- */
  const WH = /white|beyaz|snow|\bice\b|pearl|arctic|\bw$|-w\b/i;
  const MBACC = [[/rog|strix|crosshair|maximus/i, 0xc8102e], [/tuf/i, 0xe8b020], [/aorus/i, 0xf07020], [/mpg|meg|mag|tomahawk|mortar/i, 0xd0202a], [/steel legend|prime|aero|pro\b|ice/i, 0xc9cdd4], [/taichi|phantom/i, 0x1fa58a], [/gaming x|eagle|ds3h|s2h|k v2/i, 0x2a6fb8]];
  const LK = (it, bit) => !!(it && ((window.D_LOOK || {})[it.id] & bit));
  function spec3d(sel) {
    const cs = sel.case, mb = sel.mobo, gpu = sel.gpu, co = sel.cool, psu = sel.psu, ram = sel.ram, sto = sel.sto, cpu = sel.cpu;
    const type = cs ? cs.type : 'M', form = mb ? mb.form : cs ? (cs.fits.includes('A') ? 'A' : cs.fits[cs.fits.length - 1]) : 'A', MBD = { E: [305, 277], A: [305, 244], M: [244, 244], I: [170, 170] }[form], shroud = type === 'I' ? 0 : 100;
    const o = { form, mbH: MBD[0], mbD: MBD[1], shroud, slots: { E: 7, A: 7, M: 4, I: 1 }[form], gSlot: 0 };
    o.D = Math.max({ F: 500, M: 450, U: 400, I: 360 }[type], (cs ? cs.gpuMax : gpu ? gpu.len : 330) + 62, MBD[1] + 120);
    o.H = Math.max({ F: 520, M: 465, U: 390, I: 300 }[type], MBD[0] + shroud + 45);
    o.W = Math.max({ F: 235, M: 220, U: 210, I: 185 }[type], (cs ? cs.coolMax : co && co.air && !co.box ? co.height : 160) + 52);
    { const so = cs ? SP[cs.id] : null, cd = caseDim(so); if (cd) { o.D = Math.max(cd.D, (cs.gpuMax || 300) + 40, MBD[1] + 90); o.H = Math.max(cd.H, MBD[0] + shroud + 30); o.W = Math.max(cd.W, (cs.coolMax || 150) + 40); o.realDim = cd; } if (so && so.col) o._col = so.col; if (so && so.led) o._led = so.led; }
    o.white = !!cs && (o._col ? /beyaz|white/i.test(o._col) : WH.test(cs.name) || LK(cs, 1)); o.look = cs ? (/panoram|o11|vision|vista|view|aqua|dual chamber|fish/i.test(cs.name) ? 'g' : cs.look) : 'm';
    o.frontFans = cs ? Math.min(3, Math.max(0, cs.fans - 1)) : 0; o.rearFan = !!cs && cs.fans >= 1; o.fanRgb = !!cs && (o._led ? /rgb|led/i.test(o._led) : /rgb/i.test(cs.name) || LK(cs, 2));
    o.noMobo = !mb; o.ghostMobo = !mb && !!(cpu || ram || gpu || co); o.dimm = mb ? mb.dimm : 4; o.vrm = mb ? mb.vrm : 2; o.m2 = mb ? mb.m2 : 1; o.wifi = !!mb && mb.wifi; o.chipset = mb ? mb.chipset : ''; o.mbText = mb ? `${mb.socket}  ·  ${mb.formName}` : ''; o.mbWhite = !!mb && (/white|beyaz|\bice\b|steel legend|aero/i.test(mb.name) || LK(mb, 1));
    o.accent = mb ? ((MBACC.find(x => x[0].test(mb.name)) || [0, mb.socket[0] === 'A' ? 0xb5482f : 0x2a6fb8])[1]) : 0x2a6fb8;
    o.cpu = cpu ? cpu.name.replace(/^Core /, '').split(' ').slice(0, 2).join(' ') : '';
    o.ramN = ram ? Math.min(4, ram.n, o.dimm) : 0; o.ramRgb = !!ram && (ram.rgb || LK(ram, 2)); o.ramWhite = !!ram && (WH.test(ram.name) || LK(ram, 1));
    if (gpu) { const e = gpu.ep || {}, tier = lineInfo(gpu)[0], style = tier === 'Üst' || tier === 'En üst' ? 2 : tier === 'Orta' ? 1 : 0, c = gpu.chip; o.gpu = { len: gpu.len, th: e.w || Math.max(20, gpu.slots * 20.3), eh: e.h || (gpu.fans >= 3 ? 130 : 118), fans: gpu.fans, style, white: /beyaz|white/i.test(e.col || '') || WH.test(gpu.name) || LK(gpu, 1), rgb: gpu.ep ? !!e.led : style >= 2, bp: 'bp' in e ? e.bp : c.year >= 2018, accent: c.v === 'N' ? 0x76e03a : c.v === 'A' ? 0xe0563f : 0x3f8cff, label: c.name }; }
    if (co) o.cool = co.box ? { type: 'box' } : co.air ? { type: 'air', h: co.height, towers: co.fans >= 2 && co.cap >= 230 ? 2 : 1, fans: Math.min(2, co.fans), black: /black|siyah|noir|dark/i.test(co.name), white: WH.test(co.name) || LK(co, 1), rgb: co.rgb || LK(co, 2) || /rgb/i.test((SP[co.id] || {}).led || '') } : { type: 'aio', rad: co.rad, fans: co.fans, rgb: co.rgb || LK(co, 2) || /rgb/i.test((SP[co.id] || {}).led || ''), white: WH.test(co.name) || LK(co, 1) };
    if (psu) o.psu = { watt: psu.watt, rating: psu.rating === 'Standard' ? '' : '80+ ' + psu.rating, sfx: psu.form === 'S', white: WH.test(psu.name) || LK(psu, 1), note: (psu.atx >= 3 ? 'ATX ' + psu.atx.toFixed(1) : 'ATX') + (psu.native ? ' · 12V-2x6' : '') };
    o.sata = !!sto && sto.type === 'S'; o.hdd = !!sto && sto.type === 'H';
    o.rgb = o.fanRgb || o.ramRgb || !!(co && co.rgb) || !!(o.gpu && o.gpu.rgb && o.gpu.style >= 2);
    return o;
  }

  /* ---- şu anki bilgisayarımla karşılaştır ---- */
  const LG = window.D_LGPU || [], LC = window.D_LCPU || [], PCKEY = 'kasa-pcs-v1';
  let PCS = [], PI = 0;
  try { const o = JSON.parse(localStorage.getItem(PCKEY) || 'null'); if (o && Array.isArray(o.l)) { PCS = o.l; PI = Math.min(o.i || 0, Math.max(0, PCS.length - 1)); } else { const one = JSON.parse(localStorage.getItem('kasa-pc-v1') || 'null'); if (one) PCS = [one]; } } catch (e) { }
  const pcSave = () => { try { localStorage.setItem(PCKEY, JSON.stringify({ l: PCS, i: PI })); } catch (e) { } };
  const pcName = (pc, i) => pc.label || pc.name || 'Bilgisayar ' + (i + 1);
  const serOf = n => /RTX 50/.test(n) ? 'RTX 50' : /RTX 40/.test(n) ? 'RTX 40' : /RTX 30/.test(n) ? 'RTX 30' : /RTX 20/.test(n) ? 'RTX 20' : /GTX/.test(n) ? 'GTX 16' : /RX 7/.test(n) ? 'RX 7000' : /RX 6/.test(n) ? 'RX 6000' : /Arc/.test(n) ? 'Arc A' : 'RX 500 / Vega';
  function pcGpu(id) {
    if (!id) return null;
    if (id[0] !== 'L') { const c = DB.chipBy[id]; return c ? { name: c.name, chip: c } : null; }
    const r = LG[+id.slice(2)]; if (!r) return null; const ser = serOf(r[0]);
    return { name: r[0], laptop: true, chip: { name: r[0], f: { 1080: r[1], 1440: r[2], 2160: r[3] }, vram: Math.max(8, r[4] || 8), vramReal: r[4], rt: r[6] ? r[2] * 0.6 : 0, rtHw: !!r[6], v: r[5], series: ser, fg: ser === 'RTX 50' ? [2, 3, 4] : r[2] >= 20 ? [2] : [], est: true, lanes: 16, gen: 4, tdp: 100 } };
  }
  function pcCpu(id) { if (!id) return null; if (id[0] !== 'L') return DB.cpuBy[id] || null; const r = LC[+id.slice(2)]; return r ? { name: r[0], idx: r[2], threads: r[1], est: true, x3d: /X3D/.test(r[0]), socket: 'dizüstü', laptop: true } : null; }
  const pcSel = pc => pc ? { gpu: pcGpu(pc.g), cpu: pcCpu(pc.c), ram: { total: pc.r || 16, n: pc.n || 2, type: pc.y || 'DDR4', speed: pc.s || (pc.y === 'DDR5' ? 5600 : 3200) } } : null;
  const gcore = s => String(s).toLowerCase().replace(/\(r\)|\(tm\)|nvidia|geforce|amd|intel|graphics|laptop|mobile|gpu|max-q|\(dahili\)|\(\d+ gb\)|\b\d+ ?gb\b|direct3d.*|angle|\(0x[0-9a-f]+\)/g, ' ').replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ').trim();
  function matchGpu(str, gbHint) {
    const s = ' ' + gcore(str) + ' ', lap = /laptop|mobile|max-q/i.test(str), mg = String(str).match(/(\d+)\s?GB/i), gb = mg ? +mg[1] : (gbHint || 0);
    const best = (list) => { if (!list.length) return null; const L = Math.max(...list.map(x => x[1])), top = list.filter(x => x[1] === L); return (gb && top.find(x => x[2] === gb)) || top[top.length - 1]; };
    const cl = [], cd = [];
    LG.forEach((r, i) => { const k = gcore(r[0]); if (k && s.includes(' ' + k + ' ')) cl.push(['L:' + i, k.length, r[4]]); });
    DB.chip.forEach(c => { const k = gcore(c.name); if (k && s.includes(' ' + k + ' ')) cd.push([c.id, k.length, c.vram]); });
    let bl = best(cl), bd = best(cd.sort((a, b) => b[2] - a[2]));
    if (/arc.*graphics/i.test(str) && !/\d{3}/.test(gcore(str)) && !bl && !bd) { const i = LG.findIndex(r => /Arc 8-Core/.test(r[0])); if (i >= 0) bl = ['L:' + i, 1]; }
    if (/iris.*xe/i.test(str) && !bl) { const i = LG.findIndex(r => /Iris Xe.*96/.test(r[0])); if (i >= 0) bl = ['L:' + i, 1]; }
    return lap ? (bl || bd || [null])[0] : bd && bl ? (bd[1] >= bl[1] ? bd[0] : bl[0]) : (bd || bl || [null])[0];
  }
  function matchCpu(str) {
    const s = String(str).toLowerCase().replace(/\(r\)|\(tm\)|cpu|processor|\d+th gen|with radeon.*|@.*/g, ' ').replace(/\s+/g, ' '); let b = null;
    const t = (n, id) => { const k = n.toLowerCase().replace(/^core /, ''), re = new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])'); if (re.test(s) && (!b || k.length > b[1])) b = [id, k.length]; };
    DB.cpu.forEach(c => t(c.name, c.id)); LC.forEach((r, i) => t(r[0], 'L:' + i)); return b ? b[0] : null;
  }
  function detectGpu() { try { const cv = document.createElement('canvas'), gl = cv.getContext('webgl') || cv.getContext('experimental-webgl'); if (!gl) return ''; const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL) || '') : ''; } catch (e) { return ''; } }
  const PSRAW = "$c=Get-CimInstance Win32_Processor|select -f 1;$m=Get-CimInstance Win32_PhysicalMemory;$b=Get-CimInstance Win32_BaseBoard;$s=Get-CimInstance Win32_ComputerSystem;$v=((Get-ItemProperty 'HKLM:\\SYSTEM\\ControlSet001\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0*' -ErrorAction SilentlyContinue|%{$_.DriverDesc+'='+[math]::Round($_.'HardwareInformation.qwMemorySize'/1GB)}) -join ';');$o=@{c=$c.Name;t=$c.NumberOfLogicalProcessors;g=((Get-CimInstance Win32_VideoController).Name -join ';');v=$v;r=[math]::Round(($m|measure Capacity -Sum).Sum/1GB);n=@($m).Count;s=($m|select -f 1).Speed;y=($m|select -f 1).SMBIOSMemoryType;b=($b.Manufacturer+' '+$b.Product);p=($s.Manufacturer+' '+$s.Model);d=((Get-CimInstance Win32_DiskDrive|%{$_.Model+' '+[math]::Round($_.Size/1GB)+' GB'}) -join ';')}|ConvertTo-Json -Compress;('KSPC:'+[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($o)))|Set-Clipboard;'Kopyalandi. Uygulamadaki kutuya yapistir.'";
  const PSCMD = 'powershell -NoProfile -EncodedCommand ' + btoa(Array.from(PSRAW, ch => String.fromCharCode(ch.charCodeAt(0) & 255, ch.charCodeAt(0) >> 8)).join(''));
  function readPcCode(t) {
    try { const m = String(t).match(/KSPC:([A-Za-z0-9+/=]+)/); if (!m) return null; const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))), vm = {};
      String(o.v || '').split(';').forEach(x => { const k = x.lastIndexOf('='); if (k > 0) vm[x.slice(0, k).trim().toLowerCase()] = +x.slice(k + 1) || 0; });
      const gs = String(o.g || '').split(';').map(x => [x, matchGpu(x, vm[x.trim().toLowerCase()])]).filter(x => x[1]).map(x => [x[0], x[1], (pcGpu(x[1]).chip.f[1080])]).sort((a, b) => b[2] - a[2]);
      return { g: gs[0] ? gs[0][1] : null, c: matchCpu(o.c), r: +o.r || 16, n: +o.n || 2, s: +o.s || 0, y: +o.y === 34 ? 'DDR5' : 'DDR4', name: String(o.p || '').trim().slice(0, 60), board: String(o.b || '').trim().slice(0, 60), disk: String(o.d || '').slice(0, 120), raw: { c: String(o.c || '').trim().slice(0, 80), g: String(o.g || '').slice(0, 160) }, auto: 1 };
    } catch (e) { return null; }
  }
  function pcForm(cur, isNew) {
    const det = detectGpu(), dg = det ? matchGpu(det) : null; cur = cur || { g: dg, c: null, r: 16, n: 2, y: 'DDR4' };
    const gopt = `<option value="">Seç…</option><optgroup label="Dizüstü ekran kartları">${LG.map((r, i) => `<option value="L:${i}" ${cur.g === 'L:' + i ? 'selected' : ''}>${esc(r[0])}</option>`).join('')}</optgroup><optgroup label="Masaüstü ekran kartları">${DB.chip.map(c => `<option value="${c.id}" ${cur.g === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`;
    const thr = navigator.hardwareConcurrency || 0, lcs = LC.map((r, i) => [r, i]).sort((a, b) => (b[0][1] === thr) - (a[0][1] === thr));
    const copt = `<option value="">Seç…</option><optgroup label="Dizüstü işlemcileri${thr ? ' (' + thr + ' iş parçacıklılar üstte)' : ''}">${lcs.map(([r, i]) => `<option value="L:${i}" ${cur.c === 'L:' + i ? 'selected' : ''}>${esc(r[0])} · ${r[1]} iş parçacığı</option>`).join('')}</optgroup><optgroup label="Masaüstü işlemcileri">${DB.cpu.map(c => `<option value="${c.id}" ${cur.c === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`;
    return `<div class="blk"><h3>${isNew ? 'Bilgisayar ekle' : 'Bilgisayarı düzenle'}</h3>
    <p class="ex">Tarayıcı güvenlik nedeniyle Aygıt Yöneticisi'ni okuyamaz; yalnızca ekran kartının adını görebilir. Dizüstülerde tarayıcı çoğu zaman dahili ekran kartını gösterir; harici kartın varsa listeden onu seç. Tam otomatik için aşağıdaki Windows komutunu kullan.</p>
    ${det && isNew ? `<p class="fine keep">Tarayıcının gördüğü ekran kartı: <b>${esc(det.replace(/^ANGLE \(|, D3D11\)$|Direct3D11.*$/g, '').slice(0, 80))}</b>${dg ? '' : ' (listede eşleşmedi)'}</p>` : ''}
    <div class="opts wide" style="margin-top:10px"><div><span>Ad</span><input type="text" id="pclabel" maxlength="30" placeholder="ör. Victus'um, Ali'nin PC'si" value="${esc(cur.label || cur.name || '')}" style="width:100%"></div><div><span>Ekran kartı</span><select id="pcg">${gopt}</select></div><div><span>İşlemci</span><select id="pcc">${copt}</select></div>
    <div><span>Bellek</span><div class="tools" style="margin:0"><select id="pcr">${[4, 8, 12, 16, 24, 32, 48, 64].map(v => `<option ${cur.r === v ? 'selected' : ''} value="${v}">${v} GB</option>`).join('')}</select><select id="pcn"><option value="2" ${cur.n !== 1 ? 'selected' : ''}>2 çubuk (çift kanal)</option><option value="1" ${cur.n === 1 ? 'selected' : ''}>tek çubuk</option></select><select id="pcy"><option ${cur.y !== 'DDR5' ? 'selected' : ''}>DDR4</option><option ${cur.y === 'DDR5' ? 'selected' : ''}>DDR5</option></select></div></div></div>
    <div class="navrow" style="margin-top:14px;justify-content:flex-start"><button type="button" class="btn" id="pcsave">Kaydet</button>${PCS.length ? '<button type="button" class="btn sec" id="pccancel">Vazgeç</button>' : ''}</div><p class="fine keep" id="pcmsg"></p>
    ${window.KS_HW ? '<div class="navrow" style="justify-content:flex-start;margin:14px 0 4px"><button type="button" class="btn" id="pcscan">Bu bilgisayarı tara</button></div><p class="fine keep">Tek tıkla: işlemci, ekran kartı, bellek, anakart, disk ve monitör Windows\'tan okunur. Bilgiler yalnızca bu bilgisayarda kalır.</p>' : '<p class="fine keep" style="margin-top:12px">Masaüstü programında (Kasa Sihirbazi.exe) bu adım tek tıkla yapılır; burada elle seçebilir ya da aşağıdaki komutu kullanabilirsin.</p>'}
    <details data-ui="pcw" ${UI.pcw && !window.KS_HW ? 'open' : ''}><summary>Windows'tan otomatik al (işlemci, tüm ekran kartları ve bellekleri, RAM, anakart, disk)</summary>
    <ol class="fine" style="margin:6px 0 8px 18px;padding:0"><li>“Komutu kopyala”ya bas.</li><li>Başlat'a sağ tıkla → “Terminal”i aç (PowerShell ya da Komut İstemi, ikisi de olur), yapıştır, Enter'a bas.</li><li>Komut bilgileri panoya kopyalar; aşağıdaki kutuya yapıştırıp “Yükle”ye bas.</li></ol>
    <p class="fine">Komut yalnızca donanım adlarını okur; hiçbir şeyi değiştirmez ve internete bir şey göndermez.</p>
    <div class="tools"><button type="button" class="btn sec" id="pscopy">Komutu kopyala</button><input type="search" id="pccode" placeholder="KSPC: ile başlayan kodu buraya yapıştır" aria-label="Bilgisayar kodu" style="flex:1;min-width:200px"><button type="button" class="btn sec" id="pcload">Yükle</button></div><textarea readonly rows="3" style="width:100%;font:12px monospace;background:var(--panel2);color:var(--mute);border:1px solid var(--line);border-radius:8px;padding:8px" aria-label="Komutun açık hali">${esc(PSRAW)}</textarea><p class="fine">Kopyalanan komut, yukarıdaki açık halin paketlenmiş biçimidir; böylece hem PowerShell'de hem Komut İstemi'nde çalışır.</p></details></div>`;
  }
  // kayıtlı masaüstünü katalog parçalarıyla eşle: kasa gibi açmak ve yükseltme hesabı için
  const nrm = x => String(x || '').toLowerCase().replace(/asustek computer inc\.?|micro-star international co\.,? ?ltd\.?|gigabyte technology co\.,? ?ltd\.?/g, m => m.slice(0, m[0] === 'm' ? 0 : 4)).replace(/[^a-z0-9]+/g, ' ').trim();
  function pcToSel(pc) {
    const A = pcSel(pc), o = { sel: {}, exact: [], guess: [], miss: ['Güç kaynağı', 'Kasa', 'Soğutucu'] };
    if (!A || !A.gpu || !A.cpu || A.gpu.laptop || A.cpu.laptop) return null;
    o.sel.cpu = A.cpu; o.exact.push('İşlemci');
    const vs = A.gpu.chip.variants || []; o.sel.gpu = cheapest(vs.filter(onSale)) || vs[0];
    if (!o.sel.gpu) return null; o.guess.push('Ekran kartı (çip doğru; marka/model Windows\'tan okunamadı)');
    const bn = nrm(pc.board).replace(/ /g, ''), mb = bn ? DB.mobo.filter(m => { const k = nrm(m.name).split(' ').slice(1).join(''), br = m.brand.toLowerCase(), raw = String(pc.board).toLowerCase(); return k.length >= 5 && bn.includes(k) && (raw.includes(br) || (br === 'msi' && raw.includes('micro-star'))); }).sort((a, b) => b.name.length - a.name.length)[0] : null;
    if (mb && mb.socket === A.cpu.socket) { o.sel.mobo = mb; o.exact.push('Anakart'); }
    else { const c = DB.mobo.filter(m => m.socket === A.cpu.socket && evalItem('mobo', m, { cpu: A.cpu }).st !== 'err'); o.sel.mobo = cheapest(c.filter(m => m.ramType === A.ram.type)) || cheapest(c); if (o.sel.mobo) o.guess.push('Anakart (aynı soketli benzer bir model)'); else o.miss.unshift('Anakart'); }
    const rt = o.sel.mobo ? o.sel.mobo.ramType : A.ram.type, rc = DB.ram.filter(r => r.type === rt && r.total === A.ram.total), rn = rc.filter(r => r.n === A.ram.n);
    const rr = (rn.length ? rn : rc).sort((a, b) => Math.abs(a.speed - A.ram.speed) - Math.abs(b.speed - A.ram.speed))[0];
    if (rr) { o.sel.ram = rr; o.guess.push('Bellek (aynı kapasite ve hız; marka farklı olabilir)'); } else o.miss.unshift('Bellek');
    const ds = String(pc.disk || '').split(';').map(nrm).filter(Boolean);
    for (const d of ds) { const T = d.split(' '), TB = T.concat(T.map(t => /^\d+$/.test(t) && +t >= 900 ? Math.round(+t / 931) + 'tb' : t)); const m = DB.sto.filter(x => nrm(x.name).split(' ').every(t => TB.includes(t))).sort((a, b) => b.name.length - a.name.length)[0]; if (m) { o.sel.sto = m; o.exact.push('Disk'); break; } }
    if (!o.sel.sto && ds.length) { const mg = ds[0].match(/(\d+) gb$/), gb = mg ? +mg[1] * 1.074 : 0, hdd = /^(st\d|wdc? wd\d|toshiba (dt|hd))/.test(ds[0]) && !/ssd|nvme/.test(ds[0]);
      const c = gb ? DB.sto.filter(x => onSale(x) && (x.type === 'H') === hdd && Math.abs(x.gb - gb) / gb < 0.12) : []; const m = cheapest(c); if (m) { o.sel.sto = m; o.guess.push('Disk (aynı kapasitede benzer bir model)'); } }
    if (!o.sel.sto) o.miss.unshift('Disk');
    return o;
  }
  function pcOpen() { const o = PCS[PI] && pcToSel(PCS[PI]); if (!o) return false; UI.prevSel = S.sel; UI.pcNote = { nm: pcName(PCS[PI], PI), exact: o.exact, guess: o.guess, miss: o.miss }; S.sel = o.sel; S.smart = null; return true; }
  function pcBack() { if (UI.prevSel) { S.sel = UI.prevSel; S.smart = null; } UI.prevSel = null; UI.pcNote = null; }
  const pcNoteBlock = () => { const n = UI.pcNote; if (!n) return ''; return `<div class="blk adv"><h3>${esc(n.nm)} kasa olarak açıldı</h3><p>Artık tüm sekmeler (FPS, uyumluluk, 3B, öneriler) bu bilgisayarı gösteriyor. Parçaları adımlardan düzeltebilirsin.</p><table class="parts">${n.exact.length ? `<tr><td>Birebir bulundu</td><td>${esc(n.exact.join(', '))}</td></tr>` : ''}${n.guess.length ? `<tr><td>Benzeri seçildi</td><td>${esc(n.guess.join(' · '))}</td></tr>` : ''}<tr><td>Sen seç</td><td>${esc(n.miss.join(', '))} <span class="fine">Windows bunları bildirmez.</span></td></tr></table><div class="navrow" style="justify-content:flex-start;margin-top:10px"><button type="button" class="btn sec" id="pcback">${UI.prevSel && Object.keys(UI.prevSel).length ? 'Önceki kasaya dön' : 'Kasayı boşalt'}</button></div></div>`; };

  /* ================= v1.5: basamaklar, ayar önerisi, arkadaşlar, kart, market ================= */
  const R3x = { 1080: '1080p', 1440: '1440p', 2160: '4K' };
  // ---- yükseltme basamakları ----
  function ladder(sel, cat) {
    const base = avgFps(sel), out = [], res = S.goal.res;
    if (cat === 'gpu') { for (const c of DB.chip) { if (c.f[res] <= sel.gpu.chip.f[res] * 1.08) continue; const v = cheapest(c.variants.filter(v => onSale(v) && price(v))); if (!v) continue; const s2 = Object.assign({}, sel, { gpu: v }); out.push({ it: v, nm: c.name, full: v.name, cost: price(v), f: avgFps(s2), s2 }); } }
    else { for (const c of DB.cpu) { if (!onSale(c) || !price(c) || c.idx <= sel.cpu.idx * 1.05) continue; if (sel.mobo ? evalItem('cpu', c, sel).st === 'err' : c.socket !== sel.cpu.socket) continue; const s2 = Object.assign({}, sel, { cpu: c }); out.push({ it: c, nm: c.name, full: c.name, cost: price(c), f: avgFps(s2), s2 }); } }
    out.sort((a, b) => a.cost - b.cost); const list = []; let best = base * 1.03;
    for (const o of out) if (o.f > best * 1.02) { list.push(o); best = o.f; }
    return { base, list };
  }
  function ladderBlock(sel, cat, title) {
    const L = ladder(sel, cat); if (!L.list.length) return `<details data-ui="ld${cat}"><summary>${title}</summary><p class="fine keep">${cat === 'cpu' ? 'Bu anakarta takılabilen, satışta olan daha hızlı işlemci yok ya da kazancı %3\'ün altında.' : 'Bu ayarda anlamlı kazanç sağlayan kart yok.'}</p></details>`;
    const gs = selGames(), vmax = Math.max(...L.list.map(o => (o.f - L.base) / o.cost));
    return `<details data-ui="ld${cat}" ${UI['ld' + cat] ? 'open' : ''}><summary>${title} · ${L.list.length} basamak</summary><div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>${cat === 'gpu' ? 'Kart' : 'İşlemci'}</b></td><td><b>Fiyat</b></td><td><b>Bir alttakinden</b></td><td><b>Ortalama FPS</b></td><td><b>Kazanç</b></td><td><b>1.000 TL başına</b></td></tr>
    ${L.list.map((o, i) => { const lim = gs.map(g => fps(o.s2, S.goal, g)).filter(r => !r.na), nc = lim.filter(r => r.limiter === 'cpu').length, bv = (o.f - L.base) / o.cost === vmax; return `<tr><td><b>${esc(o.nm)}</b>${bv ? ' <span class="b pr p1">en kârlı</span>' : ''}<br><span class="fine">${esc(o.full)}${cat === 'gpu' ? ` · güç kaynağı en az ${power(o.s2).rec} W` : ''}${cat === 'gpu' && nc * 2 > lim.length ? ' · işlemcin bu kartı tutar' : ''}</span></td><td>≈ ${fmtTL(o.cost)}</td><td>${i ? '+' + fmtTL(o.cost - L.list[i - 1].cost) : '—'}</td><td>≈ ${Math.round(L.base)} → <b>${Math.round(o.f)}</b></td><td><b style="color:var(--ok)">+${Math.round(o.f - L.base)} FPS</b> <span class="fine">+%${Math.round((o.f / L.base - 1) * 100)}</span></td><td>+${((o.f - L.base) / o.cost * 1000).toFixed(1)} FPS</td></tr>`; }).join('')}</table></div><p class="fine">Her satır bir üst basamaktır: daha pahalı ama daha yavaş ya da aynı hızdaki modeller listeden çıkarıldı. Fiyat, o kartın satıştaki en uygun modelinindir.</p></details>`;
  }
  // ---- bu oyunu hangi ayarda oynarım ----
  const SETORD = [['ultra', 'off'], ['ultra', 'quality'], ['high', 'off'], ['high', 'quality'], ['medium', 'off'], ['high', 'balanced'], ['medium', 'quality'], ['low', 'off'], ['medium', 'balanced'], ['low', 'quality'], ['low', 'balanced'], ['low', 'performance']];
  const UPN = { off: '', quality: ' + ölçekleme (kalite)', balanced: ' + ölçekleme (dengeli)', performance: ' + ölçekleme (performans)' };
  function bestSetting(sel, g, target) {
    let last = null;
    for (const [p, u] of SETORD) { const r = fps(sel, Object.assign({}, S.goal, { preset: p, up: u, rt: false, fg: 0, target: 0 }), g); if (r.na) return { na: r.na }; if (u !== 'off' && !r.upOn) continue; last = { p, u, f: r.fps }; if (r.fps >= target) return last; }
    return last ? Object.assign(last, { miss: 1 }) : { na: '—' };
  }
  function settingsBlock(sel, own) {
    const gs = selGames(), hz = S.goal.hz, T = hz > 60 ? [60, hz] : [60];
    const cell = r => r.na ? `<td>${esc(r.na)}</td>` : `<td>${r.miss ? `<span class="gw">tutmuyor</span> en düşük ayarda ≈ ${Math.round(r.f)} FPS` : `<b>${PRESET[r.p].n}</b>${UPN[r.u]} <span class="fine">≈ ${Math.round(r.f)} FPS</span>`}</td>`;
    return `<div class="blk"><h3>Hangi oyunu hangi ayarda oynarım?</h3><p class="ex">${own ? 'Bu bilgisayarda' : 'Bu kasada'} ${R3x[S.goal.res]} çözünürlükte, hedefi tutturan en yüksek grafik ayarı. Işın izleme ve kare üretimi kapalı sayılır.</p><div style="overflow-x:auto"><table class="parts cmp big pcx"><tr><td><b>Oyun</b></td>${T.map(t => `<td><b>${t} FPS için</b></td>`).join('')}</tr>${gs.map(g => `<tr><td>${esc(g.name)}</td>${T.map(t => cell(bestSetting(sel, g, t))).join('')}</tr>`).join('')}</table></div><p class="fine">Oyun listesini ve monitörünü Hedef adımından değiştirebilirsin.</p></div>`;
  }
  // ---- arkadaşlar ----
  const FRKEY = 'kasa-friends-v1'; let FR = []; try { FR = JSON.parse(localStorage.getItem(FRKEY) || '[]') || []; } catch (e) { FR = []; }
  const frSave = () => { try { localStorage.setItem(FRKEY, JSON.stringify(FR)); } catch (e) { } };
  function codeSel(code) {
    const t = String(code || '').trim();
    if (/KSPC:/.test(t)) { const o = readPcCode(t); if (!o || !o.g || !o.c) return null; const s = pcSel(o); return s && s.gpu && s.cpu ? { kind: 'Bilgisayar', sel: s, sys: o.name || '' } : null; }
    if (/KS1:/.test(t)) { const s = readCode(t); return s && s.gpu && s.cpu ? { kind: 'Kasa', sel: s, sys: '' } : null; }
    return null;
  }
  const onlyCode = t => { const m = String(t || '').match(/(KSPC|KS1):[A-Za-z0-9+/=]+/); return m ? m[0] : ''; };
  function frRows() {
    const rows = [];
    PCS.forEach((pc, i) => { const s = pcSel(pc); if (s && s.gpu && s.cpu) rows.push({ id: 'me' + i, nm: 'Ben · ' + pcName(pc, i), kind: 'Bilgisayar', sel: s, me: 1 }); });
    if (S.sel.gpu && S.sel.cpu && !UI.pcNote) rows.push({ id: 'build', nm: 'Ben · topladığım kasa', kind: 'Kasa', sel: S.sel, me: 1 });
    FR.forEach((f, i) => { const r = codeSel(f.code); if (r) rows.push({ id: 'f' + i, fi: i, nm: f.name, kind: r.kind, sel: r.sel }); });
    rows.forEach(r => { r.sc = (sysScore(r.sel) || {}).v || 0; r.f = avgFps(r.sel); });
    return rows.sort((a, b) => b.sc - a.sc || b.f - a.f);
  }
  function friendsBlock() {
    const rows = frRows(), selIds = (UI.frsel = (UI.frsel || []).filter(id => rows.some(r => r.id === id))), cols = rows.filter(r => selIds.includes(r.id)), gs = selGames();
    const myPc = PCS[PI] ? pcCode(PCS[PI]) : '', myB = S.sel.gpu && S.sel.cpu ? buildCode() : '';
    let cmp = '';
    if (cols.length >= 2) { const F = cols.map(c => gs.map(g => fps(c.sel, S.goal, g))), mx = k => Math.max(...F.map(f => f[k].na ? 0 : Math.round(f[k].fps)));
      const top = (vals, i) => vals[i] === Math.max(...vals) && vals.filter(v => v === vals[i]).length === 1 ? 'bst' : vals[i] < Math.max(...vals) ? 'dim' : '';
      const sc = cols.map(c => c.sc), av = cols.map(c => Math.round(c.f));
      cmp = `<div class="blk"><h3>Karşılaştırma</h3><div style="overflow-x:auto"><table class="parts cmp big pcx"><tr><td></td>${cols.map(c => `<td><b>${esc(c.nm)}</b></td>`).join('')}</tr>
      <tr><td>Ekran kartı</td>${cols.map(c => `<td>${esc(c.sel.gpu.chip.name)}</td>`).join('')}</tr><tr><td>İşlemci</td>${cols.map(c => `<td>${esc(c.sel.cpu.name)}</td>`).join('')}</tr><tr><td>Bellek</td>${cols.map(c => `<td>${c.sel.ram ? c.sel.ram.total + ' GB ' + c.sel.ram.type : '—'}</td>`).join('')}</tr>
      <tr><td>Sistem puanı</td>${cols.map((c, i) => `<td class="${top(sc, i)}">${c.sc} / 100</td>`).join('')}</tr><tr><td>Ortalama FPS</td>${cols.map((c, i) => `<td class="${top(av, i)}">≈ ${av[i]}</td>`).join('')}</tr>
      ${gs.map((g, k) => `<tr><td>${esc(g.name)}</td>${cols.map((c, i) => { const r = F[i][k]; return `<td class="${r.na ? '' : Math.round(r.fps) === mx(k) ? 'bst' : 'dim'}">${r.na ? esc(r.na) : '≈ ' + Math.round(r.fps)}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="fine">${R3x[S.goal.res]} ${PRESET[S.goal.preset].n} ayarında. Parlak yazılan o satırın en iyisidir.</p></div>`; }
    return sohBlock() + `<div class="blk"><h3>Karşılaştırma listesi ve sıralama</h3><p class="ex">Arkadaşının bilgisayar ya da kasa kodunu ekle; sistem puanına göre sıralanır. İki ya da daha fazla satırı işaretlersen oyun oyun karşılaştırılır. Liste yalnızca bu cihazda saklanır.</p>
    ${rows.length ? `<div style="overflow-x:auto"><table class="parts cmp big"><tr><td></td><td><b>#</b></td><td><b>Kim</b></td><td><b>Sistem</b></td><td><b>Puan</b></td><td><b>Ort. FPS</b></td><td></td></tr>${rows.map((r, i) => `<tr><td><input type="checkbox" data-frsel="${r.id}" ${selIds.includes(r.id) ? 'checked' : ''} aria-label="Karşılaştırmaya ekle"></td><td>${i + 1}</td><td><b>${esc(r.nm)}</b><br><span class="fine">${r.kind}</span></td><td>${esc(r.sel.gpu.chip.name)}<br><span class="fine">${esc(r.sel.cpu.name)}</span></td><td><b>${r.sc}</b></td><td>≈ ${Math.round(r.f)}</td><td>${r.me ? '' : `<button type="button" class="lnk" data-frdel="${r.fi}">sil</button>`}</td></tr>`).join('')}</table></div>` : '<p class="fine keep">Henüz kimse yok. Kendi bilgisayarını “Benim PC\'m”den ekle, arkadaşlarının kodunu aşağıya yapıştır.</p>'}
    <div class="opts wide" style="margin-top:14px"><div><span>Arkadaş ekle</span><div class="tools" style="margin:0"><input type="text" id="frname" maxlength="24" placeholder="Adı" style="max-width:150px" aria-label="Arkadaşın adı"><input type="search" id="frcode" placeholder="KSPC: ya da KS1: ile başlayan kod" style="flex:1;min-width:180px" aria-label="Arkadaş kodu"><button type="button" class="btn sec" id="fradd">Ekle</button></div><div class="tools" style="margin:8px 0 0"><label class="btn sec" style="cursor:pointer">Kart resminden ekle<input type="file" id="frfile" accept="image/png" hidden></label><span class="fine keep" id="frmsg"></span></div></div>
    <div><span>Benim kodlarım</span><div class="tools" style="margin:0">${myPc ? `<button type="button" class="btn sec" data-copy="${esc(myPc)}">Bilgisayar kodumu kopyala</button>` : ''}${myB ? `<button type="button" class="btn sec" data-copy="${esc(myB)}">Kasa kodumu kopyala</button>` : ''}${!myPc && !myB ? '<span class="fine">Önce bilgisayarını ekle ya da kasa topla.</span>' : ''}</div><div class="tools" style="margin:8px 0 0">${myPc ? '<button type="button" class="btn sec" data-card="pc">Bilgisayarımın kartı</button>' : ''}${myB ? '<button type="button" class="btn sec" data-card="kasa">Kasamın kartı</button>' : ''}</div></div></div></div>${cmp}`;
  }
  // ---- paylaşım kartı (PNG; kod dosyanın içine de yazılır) ----
  function cardData(kind) {
    const gs = selGames().slice(0, 6); let sel, title, sub, code, parts;
    if (kind === 'pc') { const pc = PCS[PI]; if (!pc) return null; sel = pcSel(pc); if (!sel || !sel.gpu || !sel.cpu) return null; title = pcName(pc, PI); sub = 'Bilgisayarım'; code = pcCode(pc);
      parts = [['Ekran kartı', sel.gpu.name], ['İşlemci', sel.cpu.name], ['Bellek', `${sel.ram.total} GB ${sel.ram.type}`]].concat(pc.board ? [['Anakart', pc.board]] : [], String(pc.disk || '').split(';').filter(Boolean).slice(0, 2).map(d => ['Depolama', d.replace(/ SCSI Disk Device| ATA Device/i, '')])); }
    else { sel = S.sel; if (!sel.gpu || !sel.cpu) return null; title = 'Topladığım kasa'; const t = total(sel); sub = t && t.t ? '≈ ' + fmtTL(t.t) : 'Kasa'; code = buildCode(); parts = CATS.filter(c => sel[c]).map(c => [CN[c], sel[c].name]); }
    const sc = sysScore(sel), F = gs.map(g => [g.name, fps(sel, S.goal, g)]).filter(x => !x[1].na).map(x => [x[0], Math.round(x[1].fps)]);
    return { title, sub, code, parts, sc, F, set: `${R3x[S.goal.res]} · ${PRESET[S.goal.preset].n}` };
  }
  function cardCanvas(d) {
    const W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), FF = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif';
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d121c'); g.addColorStop(1, '#18202f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,138,61,.10)'; x.beginPath(); x.arc(W - 120, 90, 320, 0, 7); x.fill();
    const rr = (a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); };
    const fit = (t, w) => { t = String(t); if (x.measureText(t).width <= w) return t; while (t.length > 3 && x.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
    rr(48, 62, 9, 18, 3, 'rgba(255,138,61,.55)'); rr(62, 40, 9, 40, 3, '#ff8a3d'); rr(76, 53, 9, 27, 3, '#56c7f2');
    x.textBaseline = 'alphabetic'; x.font = '700 24px ' + FF; x.fillStyle = '#e8edf5'; x.fillText('KASA', 100, 78); x.fillStyle = '#ff8a3d'; x.fillText('SİHİRBAZI', 100 + x.measureText('KASA ').width, 78);
    x.font = '700 46px ' + FF; x.fillStyle = '#fff'; x.fillText(fit(d.title, 800), 48, 158); x.font = '400 22px ' + FF; x.fillStyle = '#93a0b8'; x.fillText(d.sub, 48, 192);
    if (d.sc) { x.lineWidth = 12; x.strokeStyle = '#232c3d'; x.beginPath(); x.arc(W - 130, 128, 64, 0, 7); x.stroke(); x.strokeStyle = '#ff8a3d'; x.lineCap = 'round'; x.beginPath(); x.arc(W - 130, 128, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * d.sc.v / 100); x.stroke();
      x.textAlign = 'center'; x.font = '700 44px ' + FF; x.fillStyle = '#fff'; x.fillText(d.sc.v, W - 130, 142); x.font = '400 15px ' + FF; x.fillStyle = '#93a0b8'; x.fillText('sistem puanı', W - 130, 222); x.fillText(d.sc.t, W - 130, 164); x.textAlign = 'left'; }
    rr(48, 236, 620, 340, 18, 'rgba(255,255,255,.04)'); rr(692, 236, 460, 340, 18, 'rgba(255,255,255,.04)');
    x.font = '600 15px ' + FF; x.fillStyle = '#93a0b8'; x.fillText('PARÇALAR', 72, 272); x.fillText('TAHMİNİ FPS · ' + d.set, 716, 272);
    const ps = d.parts.slice(0, 8), ph = Math.min(38, 280 / Math.max(1, ps.length));
    ps.forEach((p, i) => { const y = 306 + i * ph; x.font = '600 14px ' + FF; x.fillStyle = '#7f8ba3'; x.fillText(p[0].toUpperCase(), 72, y); x.font = '500 19px ' + FF; x.fillStyle = '#e8edf5'; x.fillText(fit(p[1], 430), 214, y); });
    const mx = Math.max(60, ...d.F.map(f => f[1])), fh = Math.min(48, 290 / Math.max(1, d.F.length));
    d.F.forEach((f, i) => { const y = 300 + i * fh; x.font = '500 18px ' + FF; x.fillStyle = '#e8edf5'; x.fillText(fit(f[0], 300), 716, y); x.textAlign = 'right'; x.font = '700 22px ' + FF; x.fillStyle = '#fff'; x.fillText('≈ ' + f[1], 1128, y); x.textAlign = 'left'; rr(716, y + 9, 412, 6, 3, '#232c3d'); rr(716, y + 9, Math.max(6, 412 * f[1] / mx), 6, 3, f[1] >= 60 ? '#7bd88f' : f[1] >= 30 ? '#ffc857' : '#ff6b6b'); });
    x.font = '400 15px ' + FF; x.fillStyle = '#93a0b8'; x.fillText('Kod bu resmin içinde: Kasa Sihirbazı → Arkadaşlar → “Kart resminden ekle”. Resim sıkıştırılırsa kodu elle yapıştır:', 48, 612);
    x.font = '400 13px Consolas, "Courier New", monospace'; x.fillStyle = '#6b7890'; const cd = d.code; for (let i = 0, y = 634; i < cd.length && y < H - 8; i += 150, y += 17) x.fillText(cd.slice(i, i + 150), 48, y);
    return c;
  }
  const CRCT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRCT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function pngWithText(u8, key, val) { // IHDR'den hemen sonra tEXt parçası ekler
    const data = new TextEncoder().encode(key + '\0' + val), ch = new Uint8Array(12 + data.length), dv = new DataView(ch.buffer); dv.setUint32(0, data.length); ch.set([116, 69, 88, 116], 4); ch.set(data, 8); dv.setUint32(8 + data.length, crc32(ch.subarray(4, 8 + data.length)));
    const out = new Uint8Array(u8.length + ch.length); out.set(u8.subarray(0, 33)); out.set(ch, 33); out.set(u8.subarray(33), 33 + ch.length); return out;
  }
  function pngText(u8, key) { let p = 8; const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); while (p + 12 <= u8.length) { const n = dv.getUint32(p), t = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]); if (t === 'tEXt') { const s = new TextDecoder().decode(u8.subarray(p + 8, p + 8 + n)), i = s.indexOf('\0'); if (s.slice(0, i) === key) return s.slice(i + 1); } if (t === 'IEND') break; p += 12 + n; } return ''; }
  function cardHtml() {
    if (!UI.card) return ''; const d = cardData(UI.card); if (!d) return '';
    return `<div class="ovbg" data-cardclose="1"><div class="ov wide" role="dialog" aria-label="Paylaşım kartı"><h3>Paylaşım kartı</h3><div id="cardbox" style="border-radius:12px;overflow:hidden;border:1px solid var(--line)"></div><p class="fine keep" style="margin-top:10px">Resmi indirip arkadaşına gönder. Discord gibi resmi bozmadan gönderen yerlerde arkadaşın kartı “Arkadaşlar → Kart resminden ekle” ile açar; WhatsApp resmi sıkıştırdığı için orada kodu ayrıca gönder.</p><div class="navrow"><button type="button" class="btn sec" data-cardclose="1">Kapat</button><button type="button" class="btn sec" data-copy="${esc(d.code)}">Kodu kopyala</button><button type="button" class="btn" id="carddl">Kartı indir (PNG)</button></div></div></div>`;
  }
  function cardDraw() { const b = document.getElementById('cardbox'); if (!b || !UI.card) return; const d = cardData(UI.card); if (!d) return; try { const c = cardCanvas(d); c.style.cssText = 'width:100%;height:auto;display:block'; b.innerHTML = ''; b.appendChild(c); } catch (e) { b.textContent = 'Kart çizilemedi.'; console.warn('kart:', e); } }
  function cardDownload() { const d = cardData(UI.card); if (!d) return; const c = cardCanvas(d); c.toBlob(bl => { if (!bl) return; bl.arrayBuffer().then(ab => { const out = pngWithText(new Uint8Array(ab), 'kasa-kodu', d.code), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'image/png' })); a.download = 'kasa-sihirbazi-kart.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); }, 'image/png'); }
  // ---- market ----
  const MCAT = { gpu: 'Ekran kartı', cpu: 'İşlemci', mobo: 'Anakart', ram: 'Bellek', sto: 'Depolama', psu: 'Güç kaynağı', cool: 'Soğutucu', case: 'Kasa' };
  function marketBlock() {
    const cat = UI.mcat || 'all', PV = SPR.pv || null, res = S.goal.res, mv = [];
    if (PV) for (const c of Object.keys(MCAT)) for (const it of DB[c]) { const now = PX(it.id), old = PV[it.id]; if (!now || !old || !onSale(it)) continue; const d = now[0] / old - 1; if (Math.abs(d) >= 0.02) mv.push({ c, it, now: now[0] * 10, old: old * 10, d }); }
    const mvc = cat === 'all' ? mv : mv.filter(m => m.c === cat), nd = mv.filter(m => m.d < 0).length, nu = mv.length - nd, dn = mvc.filter(m => m.d < 0).sort((a, b) => a.d - b.d).slice(0, 15), up = mvc.filter(m => m.d > 0).sort((a, b) => b.d - a.d).slice(0, 10);
    const mrow = m => `<tr><td><button type="button" class="lnk" data-det="${m.c}:${m.it.id}">${esc(m.it.name)}</button><br><span class="fine">${MCAT[m.c]}</span></td><td>${fmtTL(m.old)}</td><td><b>${fmtTL(m.now)}</b></td><td><b style="color:var(--${m.d < 0 ? 'ok' : 'bad'})">${m.d < 0 ? '−' : '+'}%${Math.abs(Math.round(m.d * 100))}</b> <span class="fine">${m.d < 0 ? '−' : '+'}${fmtTL(Math.abs(m.now - m.old))}</span></td></tr>`;
    const deals = []; for (const ch of DB.chip) { const vs = ch.variants.filter(v => onSale(v) && price(v)).sort((a, b) => price(a) - price(b)); if (vs.length < 3 || price(vs[0]) < 9000) continue; const med = price(vs[Math.floor(vs.length / 2)]), lo = price(vs[0]); if (lo < med * 0.93) deals.push({ ch, v: vs[0], lo, med, d: 1 - lo / med, n: vs.length }); }
    deals.sort((a, b) => b.d - a.d);
    const val = DB.chip.map(ch => { const v = cheapest(ch.variants.filter(v => onSale(v) && price(v))); return v && ch.f[res] ? { ch, v, p: price(v), k: price(v) / ch.f[res] } : null; }).filter(Boolean).sort((a, b) => a.k - b.k).slice(0, 12);
    return `<div class="blk"><h3>Market · fiyat hareketleri</h3><div class="seg" data-mcat style="margin-bottom:12px">${[['all', 'Hepsi']].concat(Object.entries(MCAT)).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${k === cat}">${v}</button>`).join('')}</div>
    ${PV ? `<p><b>${esc(SPR.pvd || 'Önceki fiyat çekimi')} → ${esc(SPR.pxd || 'bugün')}:</b> <b style="color:var(--ok)">${nd} ürünün fiyatı düştü</b>, <b style="color:var(--bad)">${nu} ürünün fiyatı yükseldi</b>.</p><p class="fine keep">%2'nin altındaki oynamalar sayılmaz. Fiyat, güvenilir satıcıların fiyatıdır.</p>${dn.length ? `<h4>Fiyatı düşenler</h4><div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>Ürün</b></td><td><b>Önceki</b></td><td><b>Şimdi</b></td><td><b>Değişim</b></td></tr>${dn.map(mrow).join('')}</table></div>` : '<p class="fine keep">Bu kategoride fiyatı düşen ürün yok.</p>'}${up.length ? `<h4 style="margin-top:14px">Fiyatı yükselenler</h4><div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>Ürün</b></td><td><b>Önceki</b></td><td><b>Şimdi</b></td><td><b>Değişim</b></td></tr>${up.map(mrow).join('')}</table></div>` : ''}` : '<p class="fine keep">Fiyat takibi 17 Aralık 2026\'da başladı. “Geçen haftaya göre düştü / yükseldi” listesi bir sonraki fiyat güncellemesinden sonra burada görünür.</p>'}</div>
    <div class="blk"><h3>Aynı kartın en ucuz modeli</h3><p class="ex">Aynı ekran kartı çipinin satıştaki modelleri arasında, ortanca fiyatın belirgin altında kalanlar. Performans aynıdır; fark soğutma, ses ve markadadır.</p>${deals.length ? `<div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>Model</b></td><td><b>Fiyatı</b></td><td><b>Aynı kartın ortancası</b></td><td><b>Fark</b></td></tr>${deals.slice(0, 15).map(o => `<tr><td><button type="button" class="lnk" data-det="gpu:${o.v.id}">${esc(o.v.name)}</button><br><span class="fine">${o.n} model arasında en ucuzu</span></td><td><b>${fmtTL(o.lo)}</b></td><td>${fmtTL(o.med)}</td><td><b style="color:var(--ok)">−%${Math.round(o.d * 100)}</b></td></tr>`).join('')}</table></div>` : '<p class="fine keep">Şu an belirgin fark yok.</p>'}</div>
    <div class="blk"><h3>FPS başına en ucuz kartlar · ${R3x[res]}</h3><div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>Kart</b></td><td><b>En uygun modeli</b></td><td><b>Ortalama güç</b></td><td><b>1 FPS'in maliyeti</b></td></tr>${val.map(o => `<tr><td><b>${esc(o.ch.name)}</b><br><span class="fine"><button type="button" class="lnk" data-det="gpu:${o.v.id}">${esc(o.v.name)}</button></span></td><td>${fmtTL(o.p)}</td><td>≈ ${Math.round(o.ch.f[res])} FPS</td><td><b>${fmtTL(Math.round(o.k / 10) * 10)}</b></td></tr>`).join('')}</table></div><p class="fine">Ortalama güç, test oyunlarında ${R3x[res]} Ultra ortalamasıdır. Fiyatlar ${esc(SPR.pxd || '17 Aralık 2026')} tarihlidir; her pazartesi kendiliğinden yenilenir.</p></div>`;
  }
  // ---- tıklama / değişim ----
  function plusClick(e) {
    if (sohClick(e)) return true;
    const t = e.target, id = t.id;
    const cp = t.closest('[data-copy]'); if (cp) { const v = cp.dataset.copy, old = cp.textContent; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => { cp.textContent = 'Kopyalandı'; setTimeout(() => { cp.textContent = old; }, 1500); }, () => { window.prompt('Kopyala:', v); }); return true; }
    const cd = t.closest('[data-card]'); if (cd) { UI.card = cd.dataset.card; render(true); return true; }
    const cc = t.closest('[data-cardclose]'); if (cc && t === cc) { UI.card = null; render(true); return true; }
    if (id === 'carddl') { cardDownload(); return true; }
    if (id === 'fradd') { const code = onlyCode(document.getElementById('frcode').value), nm = (document.getElementById('frname').value || '').trim().slice(0, 24), msg = document.getElementById('frmsg'); if (!code || !codeSel(code)) { msg.textContent = 'Kod okunamadı. KSPC: ya da KS1: ile başlayan kodun tamamını yapıştır.'; return true; } if (FR.some(f => f.code === code)) { msg.textContent = 'Bu kod zaten listede.'; return true; } if (FR.length >= 30) FR.shift(); FR.push({ name: nm || 'Arkadaş ' + (FR.length + 1), code }); frSave(); render(true); return true; }
    const fd = t.closest('[data-frdel]'); if (fd) { FR.splice(+fd.dataset.frdel, 1); frSave(); UI.frsel = []; render(true); return true; }
    const mc = t.closest('[data-mcat]'); if (mc && t.dataset.v) { UI.mcat = t.dataset.v; render(true); return true; }
    return false;
  }
  function plusChange(e) {
    const t = e.target;
    if (t.dataset && t.dataset.frsel) { const s = new Set(UI.frsel || []); t.checked ? s.add(t.dataset.frsel) : s.delete(t.dataset.frsel); UI.frsel = [...s].slice(-4); render(true); return true; }
    if (t.id === 'frfile' && t.files && t.files[0]) { const f = t.files[0], msg = document.getElementById('frmsg'); f.arrayBuffer().then(ab => { const code = onlyCode(pngText(new Uint8Array(ab), 'kasa-kodu')); if (!code || !codeSel(code)) { if (msg) msg.textContent = 'Bu resimde kod bulunamadı (resim sıkıştırılmış olabilir). Kodu elle yapıştır.'; return; } if (!FR.some(x => x.code === code)) { FR.push({ name: (document.getElementById('frname').value || '').trim().slice(0, 24) || f.name.replace(/\.png$/i, '').slice(0, 24) || 'Arkadaş', code }); frSave(); } render(true); }); return true; }
    return false;
  }

  /* ================= hesap, arkadaş ekleme, sohbet (sunucu: Vercel) ================= */
  const SOH = { url: '', /* sunucu adresi: Vercel kurulunca yazılacak */ acc: null, me: null, chat: null, msgs: [], err: '', busy: false };
  try { SOH.acc = JSON.parse(localStorage.getItem('kasa-hesap-v1') || 'null'); } catch (e) { }
  if (window.KS_SOHBET_URL) SOH.url = window.KS_SOHBET_URL;
  const sohOn = () => !!SOH.url && (location.protocol === 'file:' || !!window.KS_SOHBET_URL); // yalnızca masaüstü programında
  const accSave = () => { try { SOH.acc ? localStorage.setItem('kasa-hesap-v1', JSON.stringify(SOH.acc)) : localStorage.removeItem('kasa-hesap-v1'); } catch (e) { } };
  async function sapi(a, body) {
    let r; try { r = await fetch(SOH.url + '?a=' + a, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, SOH.acc ? { Authorization: 'Bearer ' + SOH.acc.token } : {}), body: JSON.stringify(body || {}) }); } catch (e) { throw new Error('Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.'); }
    let j = null; try { j = await r.json(); } catch (e) { }
    if (!j || !j.ok) { if (r.status === 401 && SOH.acc && a !== 'register') { SOH.acc = null; SOH.me = null; accSave(); } throw new Error((j && j.error) || 'Sohbet servisi henüz hazır değil.'); }
    return j;
  }
  async function sohRefresh(draw) { if (!SOH.acc) return; try { SOH.me = await sapi('me'); SOH.err = ''; } catch (e) { SOH.err = e.message; } sohHeader(); if (draw && UI.tab === 'ark' && !SOH.chat && !document.activeElement.matches('input,textarea')) render(true); }
  const sohPushPc = () => { if (SOH.acc && PCS[PI]) sapi('setpc', { code: pcCode(PCS[PI]) }).catch(() => { }); };
  function sohHeader() {
    const el = document.getElementById('acct'); if (!el) return; const n = SOH.me ? Object.values(SOH.me.unread || {}).reduce((a, b) => a + +b, 0) + SOH.me.incoming.length : 0;
    el.innerHTML = !sohOn() ? '' : SOH.acc ? `<button type="button" class="ghost" id="soopen">@${esc(SOH.acc.name)}${n ? ` <i class="nb">${n}</i>` : ''}</button><button type="button" class="lnk" id="sodel">Kişisel hesabımı sil</button>` : '<button type="button" class="ghost" id="sogate">Giriş yap</button>';
  }
  const HELP = [['Nasıl kullanılır', `<h4>1 · Hedefini söyle</h4><p>Hedef adımında bütçeni ya da istediğin FPS'i, monitörünü ve oyunlarını seç. “Kasayı topla”ya basınca birbirine uyan parçalar seçilir.</p><h4>2 · Parçaları incele</h4><p>Üstteki adımlardan her parçayı değiştirebilirsin. Uymayan parçalar soluk görünür ve nedeni yazar. “+ Karşılaştır” ile üç parçayı yan yana koyarsın.</p><h4>3 · Özete bak</h4><p>Özet adımında toplam tutar, oyun oyun tahmini FPS, uyumluluk, 3B görünüm ve öneriler vardır. FPS değerleri ölçümlere dayanan tahminlerdir; gerçek değer birkaç kare oynayabilir.</p><h4>Kendi bilgisayarın</h4><p>Program bilgisayarını kendiliğinden tanır. “Benim PC'm” sekmesinde zayıf halkayı, hangi oyunu hangi ayarda oynayacağını ve yükseltirsen kaç FPS kazanacağını görürsün.</p><h4>Fiyatlar</h4><p>Fiyatlar Akakçe'deki güvenilir satıcılardan alınır ve her hafta yenilenir. Yanlış gördüğün fiyatı “Fiyatı düzelt” ile kendin girebilirsin. Sağ üstteki ay simgesi koyu temayı açar.</p>`],
    ['Arkadaşlar ve sohbet', `<h4>Hesap</h4><p>İlk açılışta bir kullanıcı adı seçersin; şifre ve e-posta yoktur. Hesabın bu bilgisayara kaydedilen gizli bir anahtarla tanınır, bu yüzden uygulama seni her açılışta hatırlar. Kullanıcı adları tekildir: alınmış bir adı başkası alamaz.</p><p>Uygulama verisini silersen ya da başka bilgisayara geçersen aynı hesaba giremezsin; yeni bir hesap açman gerekir.</p><h4>Arkadaş ekleme</h4><p>Özet → Arkadaşlar sekmesinde arkadaşının kullanıcı adını yazıp istek gönder. O kabul edince listene girer.</p><h4>Sohbet ve paylaşım</h4><p>Listeden bir arkadaşına tıklayıp yazabilirsin. “Bilgisayarımı gönder” ve “Kasamı gönder” ile sistemini tek tıkla paylaşırsın; arkadaşın onu kendi karşılaştırma listesine ekleyebilir.</p><h4>Hesabı silme</h4><p>Sağ üstteki “Kişisel hesabımı sil” hesabını, mesajlarını ve arkadaş listeni anında ve kalıcı olarak siler. Yönetici panelinde de hiçbir kaydı kalmaz. Geri alınamaz.</p>`],
    ['Kurallar ve gizlilik', `<h4>Mesajlar güvenlik denetimine tabidir</h4><p>Uygulamanın yöneticisi; kullanıcı adlarını, paylaşılan bilgisayar bilgilerini ve kullanıcılar arasındaki mesajları güvenlik denetimi amacıyla görebilir. Sohbeti kullanarak bunu kabul etmiş olursun. Özel kalmasını istediğin bir şeyi buraya yazma.</p><h4>Saklanan bilgiler</h4><p>Kullanıcı adın, arkadaş listen, mesajların ve bilgisayarının donanım bilgisi (işlemci, ekran kartı, bellek, anakart ve disk modeli, monitör çözünürlüğü). Ad, e-posta, şifre, dosya ya da konum bilgisi alınmaz. Her sohbette son 500 mesaj tutulur.</p><h4>Kurallar</h4><p>Hakaret, tehdit, taciz, dolandırıcılık, reklam ve spam yasaktır. Başkasının kişisel bilgisini paylaşma. Kuralları çiğneyen hesaplar yönetici tarafından engellenebilir ya da silinebilir.</p><h4>Şikâyet</h4><p>Sohbet penceresindeki “Şikâyet et” ile bir kullanıcıyı yöneticiye bildirebilirsin.</p><h4>Silme hakkın</h4><p>“Kişisel hesabımı sil” dediğinde sana ait her şey sunucudan kalıcı olarak silinir.</p>`]];
  function sohOv() {
    if (UI.help2 != null) { const p = HELP[UI.help2] || HELP[0]; return `<div class="ovbg" data-soclose="1"><div class="ov wide helpov" role="dialog" aria-label="Kullanım ve kurallar"><h3>Kullanım ve kurallar</h3><div class="tabs">${HELP.map((h, i) => `<button type="button" data-help="${i}" aria-selected="${i === UI.help2}">${h[0]}</button>`).join('')}</div><div class="helpbody">${p[1]}</div><div class="navrow"><span></span><button type="button" class="btn sec" data-soclose="1">Kapat</button></div></div></div>`; }
    if (UI.sodel && SOH.acc) return `<div class="ovbg" data-soclose="1"><div class="ov" role="alertdialog" aria-label="Hesabı sil"><h3>Hesabını silmek üzeresin</h3><p><b>${esc(SOH.acc.name)}</b> adlı hesabın, mesajların ve arkadaşların silinecek. Bu işlem geri alınamaz; yeniden kullanmak için başka bir hesap açman gerekecek.</p><p class="fine keep" id="somsg">${esc(SOH.err)}</p><div class="navrow"><button type="button" class="btn sec" data-soclose="1">Vazgeç</button><button type="button" class="btn" id="sodelok" style="background:var(--bad);color:#fff">Hesabımı sil</button></div></div></div>`;
    if (sohOn() && !SOH.acc && (UI.gate || (!UI.guest && UI.gate !== false))) return `<div class="ovbg"><div class="ov" role="dialog" aria-label="Giriş yap"><h3>Giriş yap</h3><p>Bir kullanıcı adı seç. Arkadaşların seni bu adla bulur; şifre gerekmez, bu bilgisayar seni hatırlar.</p><input type="text" id="soname" maxlength="20" autocomplete="off" placeholder="kullanıcı adı" aria-label="Kullanıcı adı" style="font-size:17px;height:48px"><p class="fine keep" id="somsg" style="color:var(--bad);min-height:1.2em">${esc(SOH.err)}</p><p class="fine keep"><b>Mesajlar güvenlik denetimine tabidir.</b> <button type="button" class="lnk" data-help="2">Kurallar ve gizlilik</button></p><div class="navrow"><button type="button" class="btn sec" id="soguest">Hesapsız devam et</button><button type="button" class="btn" id="sologin">Giriş yap</button></div></div></div>`;
    if (SOH.chat && SOH.me) { const f = SOH.me.friends.find(x => x.id === SOH.chat); if (!f) return ''; return `<div class="ovbg" data-soclose="1"><div class="ov chat" role="dialog" aria-label="Sohbet"><h3>${esc(f.name)}</h3><div id="somsgs" aria-live="polite">${sohMsgs()}</div><div class="tools" style="margin:0"><input type="text" id="sotext" maxlength="1000" autocomplete="off" placeholder="Mesaj yaz" aria-label="Mesaj" style="flex:1;min-width:0"><button type="button" class="btn" id="sosend">Gönder</button></div><div class="tools" style="margin:0">${PCS[PI] ? '<button type="button" class="btn sec" data-sosh="pc">Bilgisayarımı gönder</button>' : ''}${S.sel.gpu && S.sel.cpu ? '<button type="button" class="btn sec" data-sosh="kasa">Kasamı gönder</button>' : ''}<button type="button" class="lnk" id="sorep">Şikâyet et</button><span style="flex:1"></span><button type="button" class="btn sec" data-soclose="1">Kapat</button></div><p class="fine keep" id="somsg">Mesajlar güvenlik denetimine tabidir.</p></div></div>`; }
    return '';
  }
  function sohMsgs() {
    if (!SOH.msgs.length) return '<p class="fine keep">Henüz mesaj yok. İlk mesajı sen yaz.</p>';
    return SOH.msgs.map(m => { const mine = m.f === SOH.acc.id, t = new Date(m.ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); if (m.k === 'code') { const c = codeSel(m.x); return `<div class="bub ${mine ? 'me' : ''}"><b>${c ? c.kind + ': ' + esc(c.sel.gpu.chip.name) + ' · ' + esc(c.sel.cpu.name) : 'Paylaşım'}</b>${c ? `<br><span class="fine">Sistem puanı ${(sysScore(c.sel) || {}).v || '—'} / 100</span><br><button type="button" class="lnk" data-sotake="${esc(m.x)}">Karşılaştırma listeme ekle</button>` : ''}<small>${t}</small></div>`; } return `<div class="bub ${mine ? 'me' : ''}">${esc(m.x)}<small>${t}</small></div>`; }).join('');
  }
  async function sohPoll() { if (!SOH.chat || !SOH.acc) return; try { const last = SOH.msgs.length ? SOH.msgs[SOH.msgs.length - 1].ts : 0, j = await sapi('msgs', { with: SOH.chat, after: last }); if (j.msgs.length) { SOH.msgs = SOH.msgs.concat(j.msgs); const b = document.getElementById('somsgs'); if (b) { b.innerHTML = sohMsgs(); b.scrollTop = b.scrollHeight; } } } catch (e) { } }
  function sohBlock() {
    if (!SOH.url) return '<div class="blk"><h3>Arkadaş ekleme ve sohbet</h3><p class="fine keep">Sohbet sunucusu kurulunca bu bölüm kendiliğinden açılacak. O zamana kadar aşağıdaki kodla karşılaştırmayı kullanabilirsin.</p></div>';
    if (!sohOn()) return '<div class="blk"><h3>Arkadaş ekleme ve sohbet</h3><p class="fine keep">Bu bölüm masaüstü programında (Kasa Sihirbazi.exe) çalışır. Aşağıdaki kodla karşılaştırma burada da kullanılabilir.</p></div>';
    if (!SOH.acc) return '<div class="blk"><h3>Arkadaş ekleme ve sohbet</h3><p>Arkadaş eklemek ve yazışmak için bir kullanıcı adıyla giriş yap.</p><div class="tools" style="margin:0"><button type="button" class="btn" id="sogate">Giriş yap</button></div></div>';
    const me = SOH.me; if (!me) return `<div class="blk"><h3>Arkadaşlarım</h3><p class="fine keep">${esc(SOH.err || 'Yükleniyor…')}</p></div>`;
    return `<div class="blk"><h3>Arkadaşlarım · @${esc(SOH.acc.name)}</h3><div class="tools"><input type="text" id="soadd" maxlength="20" autocomplete="off" placeholder="Arkadaşının kullanıcı adı" aria-label="Arkadaşının kullanıcı adı" style="flex:1;min-width:180px;max-width:320px"><button type="button" class="btn sec" id="soaddb">İstek gönder</button><span class="fine keep" id="soaddm">${esc(UI.soNote || '')}</span></div>
    ${me.incoming.length ? `<h4>Gelen istekler</h4>${me.incoming.map(f => `<div class="frow"><b>${esc(f.name)}</b><span style="flex:1"></span><button type="button" class="btn" data-soacc="${f.id}">Kabul et</button><button type="button" class="btn sec" data-sodec="${f.id}">Reddet</button></div>`).join('')}` : ''}
    ${me.friends.length ? me.friends.map(f => { const c = f.pc ? codeSel(f.pc) : null, n = +(me.unread || {})[f.id] || 0; return `<div class="frow"><button type="button" class="lnk" data-sochat="${f.id}" style="font-size:15px;font-weight:700;text-decoration:none">${esc(f.name)}</button>${n ? `<i class="nb">${n}</i>` : ''}<span class="fine keep" style="flex:1">${c ? esc(c.sel.gpu.chip.name) + ' · ' + esc(c.sel.cpu.name) + ' · puan ' + ((sysScore(c.sel) || {}).v || '—') : 'bilgisayarını paylaşmadı'}</span><button type="button" class="btn sec" data-sochat="${f.id}">Sohbet</button>${c ? `<button type="button" class="btn sec" data-sotake="${esc(f.pc)}" data-soname="${esc(f.name)}">Karşılaştır</button>` : ''}<button type="button" class="lnk" data-sounf="${f.id}">çıkar</button></div>`; }).join('') : '<p class="fine keep">Henüz arkadaşın yok. Yukarıya bir kullanıcı adı yazıp istek gönder.</p>'}
    ${me.outgoing.length ? `<p class="fine keep">Yanıt bekleyen istekler: ${me.outgoing.map(f => esc(f.name)).join(', ')}</p>` : ''}</div>`;
  }
  function sohClick(e) {
    const t = e.target, id = t.id, msg = s => { const m = document.getElementById('somsg') || document.getElementById('soaddm'); if (m) m.textContent = s; };
    const hp = t.closest('[data-help]'); if (hp) { UI.help2 = +hp.dataset.help; render(true); return true; }
    if (id === 'help') { UI.help2 = 0; render(true); return true; }
    const cl = t.closest('[data-soclose]'); if (cl && t === cl) { if (UI.help2 != null) UI.help2 = null; else { UI.sodel = false; SOH.chat = null; SOH.msgs = []; } SOH.err = ''; render(true); return true; }
    if (id === 'sogate') { UI.gate = true; UI.guest = false; SOH.err = ''; render(true); return true; }
    if (id === 'soguest') { UI.gate = false; UI.guest = true; try { sessionStorage.setItem('kasa-misafir', '1'); } catch (x) { } render(true); return true; }
    if (id === 'sologin') { const name = (document.getElementById('soname').value || '').trim(); if (SOH.busy) return true; SOH.busy = true; msg('Giriş yapılıyor…'); sapi('register', { name }).then(j => { SOH.acc = { id: j.id, name: j.name, token: j.token }; accSave(); UI.gate = false; SOH.err = ''; sohPushPc(); return sohRefresh(); }).then(() => render(true)).catch(x => msg(x.message)).finally(() => { SOH.busy = false; }); return true; }
    if (id === 'sodel') { UI.sodel = true; SOH.err = ''; render(true); return true; }
    if (id === 'sodelok') { msg('Siliniyor…'); sapi('delete').then(() => { SOH.acc = null; SOH.me = null; SOH.chat = null; accSave(); UI.sodel = false; UI.gate = true; UI.guest = false; sohHeader(); render(true); }).catch(x => msg(x.message)); return true; }
    if (id === 'soopen') { S.step = STEPS.length - 1; UI.tab = 'ark'; go(S.step); return true; }
    if (id === 'soaddb') { const name = (document.getElementById('soadd').value || '').trim(); if (!name) return true; sapi('addfriend', { name }).then(j => { UI.soNote = j.state === 'friends' ? name + ' artık arkadaşın.' : 'İstek gönderildi: ' + name; return sohRefresh(); }).then(() => render(true)).catch(x => msg(x.message)); return true; }
    const one = (attr, act) => { const b = t.closest('[' + attr + ']'); if (!b) return false; sapi(act, { id: b.getAttribute(attr) }).then(() => sohRefresh()).then(() => render(true)).catch(x => { UI.soNote = x.message; render(true); }); return true; };
    if (one('data-soacc', 'accept') || one('data-sodec', 'decline')) return true;
    const un = t.closest('[data-sounf]'); if (un) { if (un.dataset.sure) one('data-sounf', 'unfriend'); else { un.dataset.sure = 1; un.textContent = 'emin misin? yazışma da silinir'; } return true; }
    const ch = t.closest('[data-sochat]'); if (ch) { SOH.chat = ch.dataset.sochat; SOH.msgs = []; render(true); sohPoll().then(() => { const b = document.getElementById('somsgs'); if (b) { b.innerHTML = sohMsgs(); b.scrollTop = b.scrollHeight; } const i = document.getElementById('sotext'); if (i) i.focus(); sohRefresh(); }); return true; }
    const send = (text, kind) => sapi('send', { to: SOH.chat, text, kind }).then(j => { SOH.msgs.push(j.m); const b = document.getElementById('somsgs'); if (b) { b.innerHTML = sohMsgs(); b.scrollTop = b.scrollHeight; } }).catch(x => msg(x.message));
    if (id === 'sosend') { const i = document.getElementById('sotext'), v = (i.value || '').trim(); if (v) { i.value = ''; send(v, 'text'); } i.focus(); return true; }
    const sh = t.closest('[data-sosh]'); if (sh) { const code = sh.dataset.sosh === 'pc' ? pcCode(PCS[PI]) : buildCode(); if (code) send(code, 'code'); return true; }
    const tk = t.closest('[data-sotake]'); if (tk) { const code = tk.dataset.sotake; if (codeSel(code) && !FR.some(f => f.code === code)) { const f = SOH.me && SOH.me.friends.find(x => x.id === SOH.chat); FR.push({ name: tk.dataset.soname || (f ? f.name : 'Arkadaş'), code }); frSave(); } tk.textContent = 'Listeye eklendi'; if (!SOH.chat) render(true); return true; }
    if (id === 'sorep') { if (t.dataset.sure) { sapi('report', { id: SOH.chat, note: 'Sohbetten şikâyet' }).then(() => msg('Şikâyetin yöneticiye iletildi.')).catch(x => msg(x.message)); } else { t.dataset.sure = 1; t.textContent = 'Şikâyeti gönder'; } return true; }
    return false;
  }
  document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const i = e.target.id, b = { sotext: 'sosend', soname: 'sologin', soadd: 'soaddb' }[i]; if (b) { e.preventDefault(); const el = document.getElementById(b); if (el) el.click(); } });
  try { if (sessionStorage.getItem('kasa-misafir')) UI.guest = true; } catch (e) { }
  setInterval(sohPoll, 4000); setInterval(() => sohRefresh(true), 25000);
  setTimeout(() => { sohHeader(); if (SOH.acc) sohRefresh().then(() => { sohPushPc(); if (UI.tab === 'ark') render(true); }); }, 0);

  // dizüstü: kayıtlı bilgisayar "sistem" olarak gösterilir (sağ panel + Genel/Öneriler/FPS sekmeleri)
  const isLap = pc => { const A = pc && pcSel(pc); return !!(A && A.gpu && A.cpu && (A.gpu.laptop || A.cpu.laptop)); };
  const selN = () => CATS.filter(c => S.sel[c]).length;
  const lapActive = () => isLap(PCS[PI]) && (UI.lapOn != null ? UI.lapOn && selN() === UI.lapN : !selN());
  const pcIsOn = () => lapActive() || !!UI.pcNote;
  function pcActivate() { const pc = PCS[PI]; if (!pc) return; if (isLap(pc)) { UI.lapOn = true; UI.lapN = selN(); return; } pcOpen(); }
  function pcDeactivate() { UI.lapOn = false; UI.lapInfo = null; if (UI.pcNote) pcBack(); }
  const PICO = {
    gpu: '<rect x="3" y="8" width="26" height="12" rx="2" fill="#1d2636" stroke="#56c7f2"/><circle cx="11" cy="14" r="3.4" fill="none" stroke="#56c7f2"/><circle cx="21" cy="14" r="3.4" fill="none" stroke="#56c7f2"/><path d="M29 11h3M29 17h3" stroke="#56c7f2"/>',
    cpu: '<rect x="9" y="5" width="16" height="16" rx="2" fill="#1d2636" stroke="#ff8a3d"/><rect x="13" y="9" width="8" height="8" fill="#ff8a3d" opacity=".55"/><path d="M12 2v3M17 2v3M22 2v3M12 21v3M17 21v3M22 21v3M6 9h3M6 13h3M6 17h3M25 9h3M25 13h3M25 17h3" stroke="#ff8a3d"/>',
    ram: '<rect x="3" y="8" width="28" height="9" rx="1.5" fill="#1d2636" stroke="#7bd88f"/><path d="M7 11v3M11 11v3M15 11v3M19 11v3M23 11v3M27 11v3" stroke="#7bd88f"/><path d="M5 17v3M9 17v3M13 17v3M21 17v3M25 17v3M29 17v3" stroke="#7bd88f" opacity=".6"/>',
    board: '<rect x="5" y="3" width="24" height="20" rx="2" fill="#1d2636" stroke="#b9a2ff"/><rect x="9" y="7" width="7" height="7" fill="none" stroke="#b9a2ff"/><path d="M20 7v8M23 7v8M9 18h16" stroke="#b9a2ff"/>',
    disk: '<rect x="4" y="9" width="26" height="8" rx="1.5" fill="#1d2636" stroke="#ffd166"/><circle cx="26" cy="13" r="1.3" fill="#ffd166"/><path d="M7 13h12" stroke="#ffd166"/>' };
  const pico = k => `<svg viewBox="0 0 34 26" aria-hidden="true" fill="none" stroke-width="1.4" stroke-linecap="round">${PICO[k]}</svg>`;
  const R3 = { 1080: '1080p', 1440: '1440p', 2160: '4K' };
  function lapParts(pc) {
    const A = pcSel(pc), ch = A.gpu.chip, disks = String(pc.disk || '').split(';').map(x => x.trim()).filter(Boolean), v = ch.vramReal;
    const out = [{ k: 'gpu', t: 'Ekran kartı', n: A.gpu.name, s: `${v ? v + ' GB ekran belleği' : 'paylaşımlı bellek'} · ${ch.rtHw ? 'ışın izleme var' : 'ışın izleme yok'}${ch.fg && ch.fg.length ? ' · kare üretimi var' : ''}`,
      info: [['Model', A.gpu.name], ['Ekran belleği', v ? v + ' GB' : 'paylaşımlı (RAM\'den alır)'], ['Işın izleme', ch.rtHw ? 'var' : 'yok'], ['Kare üretimi', ch.fg && ch.fg.length ? (ch.fg.includes(3) ? 'DLSS 4 çoklu kare üretimi' : 'var') : 'yok'], ['Ortalama oyun gücü', `1080p ≈ ${Math.round(ch.f[1080])} · 1440p ≈ ${Math.round(ch.f[1440])} · 4K ≈ ${Math.round(ch.f[2160])} FPS`], ['Değiştirilebilir mi', 'Hayır, anakarta lehimli'], ['Kaynak', 'Notebookcheck dizüstü oyun ölçümleri' + (ch.est && pc.g && LG[+String(pc.g).slice(2)] && LG[+String(pc.g).slice(2)][7] ? ' (tahmin)' : '')]] },
      { k: 'cpu', t: 'İşlemci', n: A.cpu.name, s: `${A.cpu.threads || '?'} iş parçacığı · oyun gücü endeksi ${Math.round(A.cpu.idx)}`, info: [['Model', A.cpu.name], ['İş parçacığı', A.cpu.threads || '—'], ['Oyun gücü endeksi', Math.round(A.cpu.idx) + ' (tahmini; Ryzen 5 5600 ≈ ' + Math.round((DB.cpuBy['ryzen-5-5600'] || {}).idx || 0) + ')'], ['Değiştirilebilir mi', 'Hayır, anakarta lehimli']] },
      { k: 'ram', t: 'Bellek', n: `${A.ram.total} GB ${A.ram.type}`, s: `${A.ram.n === 1 ? 'tek çubuk' : 'çift kanal'}${pc.s ? ' · ' + pc.s + ' MHz' : ''}`, info: [['Kapasite', A.ram.total + ' GB'], ['Tür', A.ram.type], ['Çubuk', A.ram.n === 1 ? '1 (tek kanal)' : A.ram.n + ' (çift kanal)'], ['Hız', pc.s ? pc.s + ' MHz' : '—'], ['Değiştirilebilir mi', 'Çoğu oyun dizüstünde evet (SO-DIMM yuvası)']] }];
    if (pc.board) out.push({ k: 'board', t: 'Anakart', n: pc.board, s: 'dizüstüne özel kart', info: [['Model', pc.board], ['Bilgisayar', pc.name || '—'], ['Değiştirilebilir mi', 'Hayır']] });
    disks.forEach((d, i) => { const m = d.match(/(\d+) GB$/); out.push({ k: 'disk', t: 'Depolama' + (disks.length > 1 ? ' ' + (i + 1) : ''), n: d.replace(/ \d+ GB$/, '').replace(/ SCSI Disk Device| ATA Device/i, ''), s: m ? m[1] + ' GB' : '', info: [['Model', d.replace(/ \d+ GB$/, '')], ['Kapasite', m ? m[1] + ' GB' : '—'], ['Tür', /scsi|usb/i.test(d) ? 'harici ya da USB üzerinden bağlı olabilir' : 'dahili'], ['Değiştirilebilir mi', 'Evet (M.2 yuvası)']] }); });
    return out;
  }
  function lapPanel() {
    if (!lapActive()) return '';
    const pc = PCS[PI], A = pcSel(pc), parts = lapParts(pc), sv = S.sel; let bn = '', fr = '';
    try { S.sel = A; bn = bnBlock(false); fr = S.goal.games.length ? fpsRows(S.goal.games.slice(0, 6), true) : '<p>Hedef adımından oyun seç.</p>'; } catch (e) { console.warn('panel:', e); } finally { S.sel = sv; }
    return `<h2>Şu anki bilgisayarın</h2><p class="fine keep" style="margin:0 0 8px">${esc(pcName(pc, PI))} · <button type="button" class="lnk" id="lapoff">yeni kasaya dön</button></p>${parts.map((r, i) => `<button type="button" class="slot" data-lapinfo="${i}">${pico(r.k)}<div><small>${r.t}</small><span>${esc(r.n)}</span><small style="text-transform:none;letter-spacing:0;opacity:.75">${esc(r.s)}</small></div></button>`).join('')}
    ${scoreMeter(A)}<div class="meter"><div class="top"><b>Darboğaz</b></div><div style="margin-top:6px">${bn}</div></div>
    <div class="meter"><div class="top"><b>Tahmini FPS</b><span class="fine">${R3[S.goal.res]} · ${PRESET[S.goal.preset].n}</span></div>${fr}</div>`;
  }
  function lapInfoHtml() {
    if (!lapActive() || UI.lapInfo == null) return '';
    const parts = lapParts(PCS[PI]);
    return UI.lapInfo != null && parts[UI.lapInfo] ? (x => `<div class="ovbg" data-lapclose="1"><div class="ov" role="dialog" aria-label="Parça ayrıntısı"><div class="ovart" style="display:flex;justify-content:center"><div style="width:120px">${pico(x.k)}</div></div><h3>${esc(x.n)}</h3><table class="parts">${x.info.map(r => `<tr><td>${r[0]}</td><td>${esc(String(r[1]))}</td></tr>`).join('')}</table><div class="navrow"><button type="button" class="btn sec" data-lapclose="1">Kapat</button></div></div></div>`)(parts[UI.lapInfo]) : '';
  }
  // dizüstü değeri: aynı ekran kartlı (varsa aynı işlemcili) dizüstülerin bugünkü sıfır fiyatı
  function lapValue(pc) {
    const D = window.D_LAPPX; if (!D || !isLap(pc)) return null; const A = pcSel(pc), gn = A.gpu.name;
    const m = gn.match(/(RTX|GTX)\s?(\d{4})\s?(Ti)?/i) || gn.match(/(RX)\s?(\d{4}[MS])\s?(XT)?/i) || gn.match(/(Arc)\s?(A\d{3}M)()/i); if (!m) return null;
    const e = D.g[(m[1] + m[2] + (m[3] || '')).toLowerCase()]; if (!e) return null;
    const cn = A.cpu.name.toLowerCase().replace(/^core (i\d)/, '$1').replace(/^core ultra/, 'ultra').replace(/\s+/g, ' ').trim(), v = A.gpu.chip.vramReal;
    const c = e.c && e.c[cn], vv = v && e.v && e.v[String(v)];
    const r = c || vv || e.a; return { lo: r[0], med: r[1], hi: r[2], n: r[3], by: c ? 'aynı işlemci ve ekran kartlı' : vv ? `aynı ekran kartlı (${v} GB)` : 'aynı ekran kartlı', d: D.d };
  }
  const lapValueBlock = pc => { const v = lapValue(pc); return v ? `<div class="blk"><h3>Bugünkü değeri</h3><p>Satışta olan <b>${v.by}</b> ${v.n} dizüstünün sıfır fiyatı: ortanca <b>≈ ${fmtTL(v.med)}</b>, çoğu <b>${fmtTL(v.lo)} – ${fmtTL(v.hi)}</b> arasında.</p><p class="fine">Bu, yenisini bugün almanın maliyetidir; ikinci el satış değeri değildir (kullanılmış cihaz genelde belirgin daha ucuza gider). ${esc(v.d)} tarihli Akakçe fiyatları.</p></div>` : (isLap(pc) ? '<div class="blk"><h3>Bugünkü değeri</h3><p class="fine keep">Bu ekran kartıyla satışta yeterli sayıda dizüstü bulunamadığı için değer hesaplanamadı.</p></div>' : ''); };

  // dizüstü etkinken özet sekmeleri
  function lapTab(tab) {
    if (!lapActive() || tab === 'pc' || tab === 'kayit') return '';
    const pc = PCS[PI], A = pcSel(pc), ch = A.gpu.chip, parts = lapParts(pc), live = selGames().map(g => fps(A, S.goal, g)).filter(r => !r.na), avg = live.length ? Math.round(gmean(live.map(r => r.fps))) : null, b = bottleneck(A, S.goal);
    const T = (k, v, s) => `<div class="tile"><small>${k}</small><b>${v}</b><span>${s}</span></div>`;
    if (tab === 'genel') return `<div class="blk adv"><h3>${esc(pcName(pc, PI))}</h3><p>Şu an kendi bilgisayarına bakıyorsun. Yeni kasa toplamak için <button type="button" class="lnk" id="lapoff">yeni kasaya dön</button>.</p></div>
      <div class="tiles">${T('Ortalama FPS', avg == null ? '—' : '≈ ' + avg, live.length ? `${live.length} oyun · ${R3[S.goal.res]} ${PRESET[S.goal.preset].n}` : 'oyun seç')}${(sc => T('Sistem puanı', sc ? sc.v + ' / 100' : '—', sc ? sc.t : ''))(sysScore(A))}${T('Darboğaz', b ? ['Yok', 'Hafif', 'Orta', 'Ciddi'][b.lvl] : '—', b ? esc(b.name) : '')}${T('Ekran belleği', ch.vramReal ? ch.vramReal + ' GB' : 'paylaşımlı', ch.rtHw ? 'ışın izleme var' : 'ışın izleme yok')}${T('Bellek', A.ram.total + ' GB', A.ram.type + ' · ' + (A.ram.n === 1 ? 'tek çubuk' : 'çift kanal'))}</div>
      <div class="blk"><h3>Parçalar</h3><table class="parts pimg">${parts.map((r, i) => `<tr><td>${r.t}</td><td class="pth"><button type="button" data-lapinfo="${i}" style="all:unset;cursor:pointer;display:block;width:46px">${pico(r.k)}</button></td><td><b>${esc(r.n)}</b><br><span class="fine">${esc(r.s)}</span></td></tr>`).join('')}</table><p class="fine">Parçaya tıklayınca ayrıntısı açılır.</p></div>${lapValueBlock(pc)}${pcShareBlock(pc)}`;
    if (tab === 'oneri') return pcDiag(pc).diag;
    if (tab === 'ark' || tab === 'market') return '';
    if (tab === '3b' || tab === 'uyum') return `<div class="blk"><h3>${tab === '3b' ? '3B görünüm' : 'Uyumluluk'}</h3><p class="fine keep">Bu sekme toplanan kasalar içindir; dizüstünde parçalar fabrikada takılı gelir. Yeni kasa için <button type="button" class="lnk" id="lapoff">yeni kasaya dön</button>.</p></div>`;
    return '';
  }
  // bilgisayarı kod olarak paylaş
  function pcCode(pc) {
    const A = pcSel(pc); if (!A || !A.gpu || !A.cpu) return '';
    const gn = A.gpu.laptop ? A.gpu.name.replace(/\((\d+) GB\)/, '$1GB') + (/(laptop|max-q|mobile)/i.test(A.gpu.name) ? '' : ' Laptop GPU') : A.gpu.name;
    const o = { c: A.cpu.name, g: gn, v: gn + '=' + (A.gpu.chip.vramReal || A.gpu.chip.vram || 0), r: A.ram.total, n: A.ram.n, s: pc.s || 0, y: A.ram.type === 'DDR5' ? 34 : 26, b: pc.board || '', p: pc.label || pc.name || '', d: pc.disk || '' };
    return 'KSPC:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  const pcShareBlock = pc => { const c = pcCode(pc); return c ? `<div class="blk"><h3>Bu bilgisayarı paylaş</h3><p class="fine keep">Kodu arkadaşına gönder; o da “Benim PC'm → Bilgisayar ekle → Windows'tan otomatik al” kutusuna yapıştırıp “Yükle”ye bassın. Senin bilgisayarın onun ekranında aynen açılır.</p><div class="tools"><button type="button" class="btn sec" id="pccopy">Bilgisayar kodunu kopyala</button><button type="button" class="btn sec" data-card="pc">Paylaşım kartı oluştur</button></div><textarea readonly rows="2" id="pccodeout" style="width:100%;margin-top:8px;font:12px monospace;background:var(--panel2);color:var(--mute);border:1px solid var(--line);border-radius:8px;padding:8px" aria-label="Bilgisayar kodu">${esc(c)}</textarea></div>` : ''; };

  // kayıtlı bilgisayarın durum kutusu (zayıf halka, yükseltme, oyun oyun)
  function pcDiag(pc) {
    const A = pcSel(pc), gs = selGames(), res = S.goal.res, P = PRESET[S.goal.preset] || PRESET.ultra;
    const LIMT = { gpu: 'ekran kartı sınırlıyor', cpu: 'işlemci sınırlıyor', cap: 'oyunun sınırı' };
    const need = g => (g.vram + (res === 1080 ? -1.5 : res === 2160 ? 2.5 : 0)) * P.v;
    const notes = (c, g, r) => { const ch = c.s.gpu.chip, v = ch.vramReal != null ? ch.vramReal : ch.vram, n = [], w = [];
      if (r.na) return '';
      if (v && v < need(g) - 0.25) w.push(`${v} GB ekran belleği bu ayarda yetmiyor (≈ ${Math.round(need(g))} GB ister)`);
      if (!v && c.s.gpu.laptop) w.push('dahili grafik; belleği RAM\'den alır');
      if (g.rt && !ch.rtHw) w.push('ışın izleme yok');
      if (r.fps < 30) w.push('oynanması zor (30 FPS altı)'); else if (r.fps < 60) w.push('60 FPS altında');
      if (r.limiter === 'cpu') w.push('işlemci kartı tutuyor');
      if (c.s.ram.total <= 8) w.push('8 GB RAM takılmalara yol açar'); else if (c.s.ram.n === 1) w.push('tek çubuk RAM en düşük kareleri düşürür');
      if (!g.light && !g.cap && r.fps >= 40) { if (ch.fg.includes(3)) n.push('DLSS 4 çoklu kare üretimi var'); else if (ch.fg.includes(2)) n.push(ch.series === 'RTX 40' ? 'DLSS kare üretimi var' : 'kare üretimi (FSR/XeSS) var'); }
      if (g.rt && ch.rtHw && r.fps >= 60) n.push('ışın izleme açılabilir');
      return (w.length ? `<span class="gw">${w.map(esc).join(' · ')}</span>` : '') + (n.length ? `<span class="gn">${n.map(esc).join(' · ')}</span>` : ''); };
    // bu bilgisayarın durumu: zayıf halka + yükseltilebilecekler
    const diag = (() => {
      const me = { s: A }, R = gs.map(g => fps(A, S.goal, g)), live = R.map((r, k) => [r, gs[k]]).filter(x => !x[0].na), lap = !!(A.gpu.laptop || A.cpu.laptop);
      if (!live.length) return '';
      const nG = live.filter(x => x[0].limiter === 'gpu').length, nC = live.filter(x => x[0].limiter === 'cpu').length, ch = A.gpu.chip, v = ch.vramReal != null ? ch.vramReal : ch.vram;
      const nV = v ? live.filter(x => v < need(x[1]) - 0.25).length : 0, low = live.filter(x => x[0].fps < 60).length, avg = gmean(live.map(x => x[0].fps));
      const weak = nG >= nC ? 'ekran kartı' : 'işlemci', U = [];
      if (A.ram.total <= 8) U.push(['Bellek', 'yükselt', `${A.ram.total} GB az; 16 GB'a çıkar. En ucuz ve en etkili yükseltme.`]);
      else if (A.ram.n === 1) U.push(['Bellek', 'yükselt', 'Tek çubuk takılı; aynısından bir tane daha tak (çift kanal). En düşük kareler belirgin artar.']);
      else U.push(['Bellek', 'yeterli', `${A.ram.total} GB çift kanal oyun için yeterli${A.ram.total < 32 ? '; 32 GB yalnızca oyunla birlikte ağır işler açıksa fark eder' : ''}.`]);
      if (lap) { U.push(['Ekran kartı', 'değişmez', `Dizüstünde anakarta lehimli.${nG >= nC ? ' Bu bilgisayarı en çok o sınırlıyor; çözüm ayar düşürmek ya da yeni bilgisayar.' : ''}`]); U.push(['İşlemci', 'değişmez', `Dizüstünde anakarta lehimli.${nC > nG ? ' Bu bilgisayarı en çok o sınırlıyor.' : ''}`]); U.push(['Disk', 'eklenebilir', 'Boş M.2 yuvası varsa ikinci SSD takılır; oyun hızını değiştirmez, yer açar.']); }
      else { U.push(['Ekran kartı', nG >= nC ? 'ilk değişecek' : 'şimdilik kalsın', nG >= nC ? `${live.length} oyunun ${nG} tanesinde kareleri ekran kartı sınırlıyor${nV ? `; ${nV} oyunda belleği de yetmiyor` : ''}.` : 'Önce işlemci değişmeli; yoksa yeni kart boşta kalır.']); U.push(['İşlemci', nC > nG ? 'ilk değişecek' : 'şimdilik kalsın', nC > nG ? `${live.length} oyunun ${nC} tanesinde kareleri işlemci sınırlıyor.` : 'Bu ekran kartını rahat taşıyor.']); }
      let upg = '';
      if (!lap) { const o = pcToSel(pc), u = o && upgrades(0, o.sel);
        if (u && u.list.length) upg = `<h4 style="margin:14px 0 6px">Yükseltirsen ne kazanırsın</h4><div style="overflow-x:auto"><table class="parts cmp big"><tr><td><b>Değişiklik</b></td><td><b>Ortalama FPS</b></td><td><b>Kazanç</b></td><td><b>Tutar</b></td></tr>${u.list.slice(0, 6).map(x => `<tr><td>${esc(x.t)}<br><span class="fine">${esc(x.d)}${!o.sel.psu && /^Ekran/.test(x.t) ? ` Güç kaynağın en az ${power(x.s2).rec} W olmalı.` : ''}</span></td><td>≈ ${Math.round(u.f0)} → <b>${Math.round(u.f0 * (1 + x.g))}</b></td><td><b style="color:var(--ok)">+${Math.round(u.f0 * x.g)} FPS</b> <span class="fine">+%${Math.round(x.g * 100)}</span></td><td>≈ ${fmtTL(x.cost)}</td></tr>`).join('')}</table></div><p class="fine">Paraya en çok FPS kazandıran başta. Fiyatlar bugünkü satış fiyatlarıdır; ${o.guess.some(g => /^Anakart/.test(g)) ? 'anakartın katalogda bulunamadığı için aynı soketli benzer bir modele göre hesaplandı.' : 'anakartına takılabilen parçalar hesaba katıldı.'}</p>`;
        else if (u) upg = '<p class="fine keep">Bu ayarda anlamlı kazanç sağlayan bir parça değişikliği bulunamadı.</p>';
        if (o) upg += ladderBlock(o.sel, 'gpu', 'Ekran kartı basamakları') + ladderBlock(o.sel, 'cpu', 'İşlemci basamakları');
        if (o) upg += `<div class="navrow" style="justify-content:flex-start;margin-top:10px"><button type="button" class="btn" id="pcopen">Bu bilgisayarı kasa olarak aç</button></div><p class="fine">Tüm ayrıntıları (uyumluluk, güç, 3B görünüm, tüm öneriler) görmek için. Şu anki kasa seçimin yerine geçer; geri dönebilirsin.</p>`; }
      const col = { 'yükselt': 'var(--bad)', 'ilk değişecek': 'var(--bad)', 'değişmez': 'var(--mute)' };
      return `<div class="blk"><h3>Bu bilgisayarın durumu</h3><p><b>Zayıf halka: ${weak}.</b> Seçili ayarda (${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[res]} ${P.n}) ortalama ≈ ${Math.round(avg)} FPS; ${live.length} oyunun ${low} tanesi 60 FPS altında.</p>
      <table class="parts">${U.map(u => `<tr><td>${u[0]}</td><td><b style="color:${col[u[1]] || 'var(--ok)'}">${u[1]}</b> <span class="fine">${esc(u[2])}</span></td></tr>`).join('')}</table>
      ${upg}<details data-ui="pcd" ${UI.pcd ? 'open' : ''}><summary>Oyun oyun bu bilgisayar</summary><div style="overflow-x:auto"><table class="parts pcx">${live.map(x => `<tr><td>${esc(x[1].name)}</td><td>≈ ${Math.round(x[0].fps)} <span class="fine">${LIMT[x[0].limiter]}</span>${notes(me, x[1], x[0])}</td></tr>`).join('')}</table></div></details></div>`;
    })();
    return { diag: diag + (diag ? settingsBlock(A, true) : ''), LIMT, need, notes };
  }

  /* ---- sistem puanı: en güçlü sisteme göre 0-100 (ekran kartı %70, işlemci %30; 1440p) ---- */
  let SCTOP = 0;
  function sysScore(sel) {
    if (!sel || !sel.gpu || !sel.cpu) return null;
    const raw = (g, c) => Math.pow(Math.max(1, g), 0.7) * Math.pow(Math.max(1, c), 0.3);
    if (!SCTOP) SCTOP = raw(Math.max(...DB.chip.map(c => c.f[1440] || 0)), Math.max(...DB.cpu.map(c => c.idx || 0)));
    let v = 100 * raw(sel.gpu.chip.f[1440] || 0, sel.cpu.idx || 0) / SCTOP;
    if (sel.ram) { if (sel.ram.total <= 8) v *= 0.9; else if (sel.ram.n === 1) v *= 0.95; }
    v = Math.max(1, Math.min(100, Math.round(v)));
    return { v, t: v >= 80 ? 'Uç seviye' : v >= 60 ? 'Üst seviye' : v >= 40 ? 'Orta-üst' : v >= 25 ? 'Orta' : v >= 12 ? 'Giriş' : 'Zayıf' };
  }
  const scoreMeter = sel => { const sc = sysScore(sel); return sc ? `<div class="meter"><div class="top"><b>Sistem puanı</b><em>${sc.v}<small style="font-size:12px;opacity:.6"> / 100</small></em></div><div class="fbar" style="margin-top:6px"><u data-w="${sc.v}"></u></div><p>${sc.t} · en güçlü sistem 100 kabul edilir.</p></div>` : ''; };
  // özet başında: kendi bilgisayarınla hızlı kıyas
  function pcQuick() {
    const pc = PCS[PI]; if (!pc || pcIsOn() || !S.sel.gpu || !S.sel.cpu) return '';
    const A = pcSel(pc); if (!A || !A.gpu || !A.cpu) return '';
    const gs = selGames(), fa = gs.map(g => fps(A, S.goal, g)), fb = gs.map(g => fps(S.sel, S.goal, g)), ok = gs.map((g, k) => !fa[k].na && !fb[k].na);
    const ma = gmean(fa.filter((r, k) => ok[k]).map(r => r.fps)), mb = gmean(fb.filter((r, k) => ok[k]).map(r => r.fps)); if (!ma || !mb) return '';
    const sa = sysScore(A), sb = sysScore(S.sel), g = mb / ma;
    return `<div class="blk adv"><h3>Kendi bilgisayarına göre</h3><p><b>${esc(pcName(pc, PI))}</b> ≈ ${Math.round(ma)} FPS → <b>bu kasa ≈ ${Math.round(mb)} FPS</b> (${g >= 2 ? g.toFixed(1) + ' kat' : g >= 1 ? '+%' + Math.round((g - 1) * 100) : '−%' + Math.round((1 - g) * 100)}). Sistem puanı ${sa ? sa.v : '—'} → <b>${sb ? sb.v : '—'}</b>.</p><div class="navrow" style="justify-content:flex-start"><button type="button" class="btn sec" id="gopc">Oyun oyun karşılaştır</button></div></div>`;
  }

  function pcBlock() {
    if (!PCS.length || UI.pcEdit != null) { const ei = Number.isInteger(UI.pcEdit) && UI.pcEdit >= 0 && PCS[UI.pcEdit]; return pcForm(ei ? PCS[UI.pcEdit] : null, !ei); }
    const pc = PCS[PI], A = pcSel(pc), B = S.sel, gs = selGames(), res = S.goal.res, P = PRESET[S.goal.preset] || PRESET.ultra;
    const bar = `<div class="seg" style="margin-bottom:12px">${PCS.map((x, i) => `<button type="button" data-pcsel="${i}" aria-pressed="${i === PI}">${i === PI && pcIsOn() ? '● ' : ''}${esc(pcName(x, i))}</button>`).join('')}${PCS.length < 4 ? '<button type="button" id="pcadd">+ Bilgisayar ekle</button>' : ''}</div>`;
    const head = `<div class="blk"><h3>Bilgisayarlarım</h3>${bar}<table class="parts"><tr><td>Ekran kartı</td><td><b>${A.gpu ? esc(A.gpu.name) : 'seçilmedi'}</b>${A.gpu && A.gpu.laptop && A.gpu.chip.vramReal ? ` <span class="fine">${A.gpu.chip.vramReal} GB</span>` : ''}</td></tr><tr><td>İşlemci</td><td><b>${A.cpu ? esc(A.cpu.name) : 'seçilmedi'}</b>${A.cpu && A.cpu.laptop ? ' <span class="fine">≈ tahmini endeks</span>' : ''}</td></tr><tr><td>Bellek</td><td><b>${A.ram.total} GB ${A.ram.type}</b> <span class="fine">${A.ram.n === 1 ? 'tek çubuk' : 'çift kanal'}${pc.s ? ' · ' + pc.s + ' MHz' : ''}</span></td></tr>${pc.board ? `<tr><td>Anakart</td><td>${esc(pc.board)}</td></tr>` : ''}${pc.disk ? `<tr><td>Disk</td><td>${esc(pc.disk)}</td></tr>` : ''}</table>${pc.auto && (!pc.g || !pc.c) ? `<p class="fine keep">Eşleşmeyen: ${!pc.c ? esc(pc.raw.c) : ''} ${!pc.g ? esc(pc.raw.g) : ''}. “Düzenle” ile listeden seç.</p>` : ''}<div class="navrow" style="margin-top:12px;justify-content:flex-start"><button type="button" class="btn sec" id="pcedit">Düzenle</button><button type="button" class="btn sec" id="pcdel">Sil</button></div></div>`;
    if (!A.gpu || !A.cpu) return head + '<div class="blk"><p class="fine keep">Karşılaştırma için bu bilgisayarın ekran kartı ve işlemcisi seçili olmalı.</p></div>';
    const { diag, LIMT, need, notes } = pcDiag(pc);
    const lv = isLap(pc) ? lapValueBlock(pc) : '';
    const tip = `<p class="fine keep" style="margin:-6px 0 12px">${pcIsOn() ? '● Bu bilgisayar şu an sağ panelde ve diğer sekmelerde gösteriliyor. Adına bir daha tıklarsan kapanır, yeni kasaya dönersin.' : 'Adına tıklarsan bu bilgisayar sağ panele ve diğer sekmelere yüklenir.'}</p>`, shr = pcShareBlock(pc);
    if (UI.pcNote) return head + tip + pcNoteBlock() + diag + shr;
    if (!B.gpu || !B.cpu || pcIsOn()) return head + tip + lv + diag + shr + (pcIsOn() ? '' : '<div class="blk"><p class="fine keep">Karşılaştırmak için yeni kasada işlemci ve ekran kartı seç (ya da Hedef adımından kasayı toplat).</p></div>');
    if (false) return head + diag + '<div class="blk"><p class="fine keep">Karşılaştırmak için yeni kasada işlemci ve ekran kartı seç (ya da Hedef adımından kasayı toplat).</p></div>';
    const cols = PCS.map((x, i) => ({ nm: pcName(x, i), s: pcSel(x), act: i === PI })).filter(x => x.s.gpu && x.s.cpu).concat([{ nm: 'Yeni kasa', s: B, nw: true }]);
    const F = cols.map(c => gs.map(g => fps(c.s, S.goal, g))), ok = gs.map((g, k) => F.every(f => !f[k].na));
    const M = F.map(f => gmean(f.filter((r, k) => ok[k]).map(r => r.fps))), ia = cols.findIndex(c => c.act), ib = cols.length - 1, ma = M[ia], mb = M[ib], gain = ma ? mb / ma : 0;
    const pct = (a, b) => a && b ? (Math.abs(b / a - 1) < 0.03 ? '<span class="fine">≈ aynı</span>' : b >= a ? `<b style="color:var(--ok)">${b / a >= 2 ? (b / a).toFixed(1) + ' kat' : '+%' + Math.round((b / a - 1) * 100)}</b>` : `<b style="color:var(--bad)">−%${Math.round((1 - b / a) * 100)}</b>`) : '—';
    const bst = (vals, i) => { const mx = Math.max(...vals); return vals.filter(v => v === mx).length === 1 && vals[i] === mx ? 'bst' : vals[i] < mx ? 'dim' : ''; };
    const row = (lbl, cells, last) => `<tr><td>${lbl}</td>${cells.join('')}<td>${last || ''}</td></tr>`;
    const grow = gs.map((g, k) => row(esc(g.name), cols.map((c, i) => { const r = F[i][k]; return `<td class="${ok[k] ? bst(F.map(f => Math.round(f[k].fps)), i) : ''}">${r.na ? esc(r.na) : `≈ ${Math.round(r.fps)} <span class="fine">${LIMT[r.limiter]}</span>${notes(c, g, r)}`}</td>`; }), ok[k] ? pct(F[ia][k].fps, F[ib][k].fps) : '—')).join('');
    const gv = cols.map(c => c.s.gpu.chip.f[res]), cv = cols.map(c => c.s.cpu.idx);
    const vr = c => { const ch = c.s.gpu.chip; return c.s.gpu.laptop && !ch.vramReal ? 'paylaşımlı' : (ch.vramReal || ch.vram) + ' GB'; };
    // yalnızca şunu değiştirsem (masaüstü)
    let only = '';
    if (!A.gpu.laptop && !A.cpu.laptop) {
      const avg = s2 => gmean(gs.map(g => fps(s2, S.goal, g)).filter(r => !r.na).map(r => r.fps)), tl = v => v ? fmtTL(v) : '—', pr = it => it && !isBox(it) ? price(it) || 0 : 0;
      const sameSock = A.cpu.socket === B.cpu.socket, ramOk = !B.ram || A.ram.type === B.ram.type, O = [];
      const s1 = { gpu: B.gpu, cpu: A.cpu, ram: A.ram }, b1 = bottleneck(s1, S.goal), pw = power({ gpu: B.gpu, cpu: A.cpu });
      O.push(['Yalnızca ekran kartı', esc(B.gpu.name), avg(s1), pr(B.gpu), (b1 && b1.lvl >= 2 ? 'İşlemcin bu kartı tutar; kartın bir kısmı boşta kalır. ' : '') + `Güç kaynağın en az ${pw.rec} W olmalı.`]);
      const s2 = { gpu: A.gpu, cpu: B.cpu, ram: sameSock && ramOk ? A.ram : B.ram || A.ram, mobo: B.mobo };
      O.push(['Yalnızca işlemci' + (sameSock ? '' : ' + anakart' + (ramOk ? '' : ' + bellek')), esc(B.cpu.name) + (sameSock ? '' : ' (soket değişiyor)'), avg(s2), pr(B.cpu) + (sameSock ? 0 : pr(B.mobo) + (ramOk ? 0 : pr(B.ram))), sameSock ? 'Aynı sokete takılır; anakart BIOS güncellemesi gerekebilir.' : 'Soket farklı olduğu için anakart' + (ramOk ? '' : ' ve bellek') + ' de değişir.']);
      O.push(['Komple yeni kasa', 'tüm parçalar', mb, total(B).t || 0, '']);
      only = `<div class="blk"><h3>Tek parça değiştirsem</h3><p class="ex">Şu anki masaüstünde tek parça değiştirmenin kazancı. Fiyatlar yeni kasada seçtiğin parçalarınkidir.</p><div style="overflow-x:auto"><table class="parts cmp big"><tr><td></td><td><b>Ne alınır</b></td><td><b>Ortalama FPS</b></td><td><b>Kazanç</b></td><td><b>Tutar</b></td><td><b>1.000 TL başına</b></td></tr>${O.map(o => `<tr><td>${o[0]}</td><td>${o[1]}${o[4] ? `<span class="gw" style="color:var(--mute)">${esc(o[4])}</span>` : ''}</td><td>≈ ${Math.round(o[2])}</td><td>${pct(ma, o[2])}</td><td>${tl(o[3])}</td><td>${o[3] && o[2] > ma ? '+' + ((o[2] - ma) / (o[3] / 1000)).toFixed(1) + ' FPS' : '—'}</td></tr>`).join('')}</table></div></div>`;
    } else only = '<div class="blk"><h3>Tek parça değiştirsem</h3><p class="fine keep">Dizüstünde ekran kartı ve işlemci değiştirilemez; yalnızca bellek ve SSD yükseltilebilir. Bu yüzden tek parça seçeneği yok.</p></div>';
    return head + tip + diag + `<div class="blk adv"><h3>Sonuç · ${esc(cols[ia].nm)} → Yeni kasa</h3><p><b>${gain >= 1.05 ? `Yeni kasa seçtiğin oyunlarda ortalama ${gain >= 2 ? gain.toFixed(1) + ' kat' : '%' + Math.round((gain - 1) * 100)} daha hızlı` : gain > 0.95 ? 'Yeni kasa ile bu bilgisayar bu ayarlarda aynı seviyede' : `Yeni kasa bu ayarlarda bu bilgisayardan %${Math.round((1 - gain) * 100)} yavaş`}.</b> Ortalama ≈ ${Math.round(ma)} FPS → ≈ ${Math.round(mb)} FPS (${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[res]} ${P.n}).</p></div>
    <div class="blk"><h3>Ayrıntılı karşılaştırma</h3><p class="ex">Parlak yazılan, o satırda en iyi olandır. “Fark” sütunu seçili bilgisayar ile yeni kasa arasındadır. Dizüstü ekran kartı değerleri Notebookcheck'in dizüstü oyun ölçümlerinden gelir; dizüstü işlemci endeksleri tahmindir. Aynı model dizüstüden dizüstüne farklı güçte çalıştığı için sonuç ±%15 oynayabilir.</p><div style="overflow-x:auto"><table class="parts cmp big pcx"><tr><td></td>${cols.map(c => `<td><b>${esc(c.nm)}</b>${c.act ? ' <span class="fine">seçili</span>' : ''}</td>`).join('')}<td><b>Fark</b></td></tr>
    ${row('Ekran kartı', cols.map((c, i) => `<td class="${bst(gv, i)}">${esc(c.s.gpu.chip.name)}</td>`), pct(gv[ia], gv[ib]))}
    ${row('Ekran belleği', cols.map(c => `<td>${vr(c)}</td>`))}
    ${row('İşlemci', cols.map((c, i) => `<td class="${bst(cv, i)}">${esc(c.s.cpu.name)}</td>`), pct(cv[ia], cv[ib]))}
    ${row('Bellek', cols.map(c => `<td>${c.s.ram ? c.s.ram.total + ' GB ' + c.s.ram.type : '—'}</td>`))}
    ${(sv => row('Sistem puanı', cols.map((c, i) => `<td class="${bst(sv, i)}">${sv[i] || '—'} / 100</td>`), pct(sv[ia], sv[ib])))(cols.map(c => (sysScore(c.s) || {}).v || 0))}
    ${row('Darboğaz', cols.map(c => { const b = bottleneck(c.s, S.goal); return `<td>${b ? esc(b.name) : '—'}</td>`; }))}
    ${row('Ortalama FPS', cols.map((c, i) => `<td class="${bst(M.map(Math.round), i)}">≈ ${Math.round(M[i])}</td>`), pct(ma, mb))}${grow}</table></div></div>` + only + shr;
  }

  /* ---- paylaşma ---- */
  const buildCode = () => 'KS1:' + btoa(unescape(encodeURIComponent(CATS.map(c => S.sel[c] ? S.sel[c].id : '').join('|'))));
  const readCode = t => { try { const m = String(t).trim().match(/KS1:([A-Za-z0-9+/=]+)/); if (!m) return null; const ids = decodeURIComponent(escape(atob(m[1]))).split('|'), o = {}; CATS.forEach((c, i) => { if (ids[i] && DB[c + 'By'][ids[i]]) o[c] = DB[c + 'By'][ids[i]]; }); return Object.keys(o).length ? o : null; } catch (e) { return null; } };
  function shareText() {
    const pw = power(S.sel), b = bottleneck(S.sel, S.goal), tt = total(S.sel), L = [];
    L.push('KASA SİHİRBAZI — sistem listesi');
    CATS.forEach(c => { const it = S.sel[c]; if (!it) return; L.push(`${CN[c]}: ${it.name}${S.goal.showTL && price(it) != null && !isBox(it) ? ' — ' + (preal(it) ? '' : '≈ ') + fmtTL(price(it)) : ''}`); if (!isBox(it)) L.push('  ' + akHref(it)); });
    if (S.goal.showTL && tt.n) L.push(`Toplam: ${tt.est ? '≈ ' : ''}${fmtTL(tt.t)} (Aralık 2026, güvenilir mağaza fiyatları)`);
    if (pw.has) L.push(`Güç: yükte ≈ ${pw.load} W, önerilen güç kaynağı en az ${pw.rec} W`);
    if (b) L.push(`Darboğaz: ${b.name}`);
    if (S.sel.gpu) { L.push(`Tahmini FPS (${{ 1080: '1080p', 1440: '1440p', 2160: '4K' }[S.goal.res]} ${PRESET[S.goal.preset].n}):`); selGames().forEach(g => { const r = fps(S.sel, S.goal, g); if (!r.na) L.push(`  ${g.name}: ≈ ${Math.round(r.fps)} (${Math.round(r.lo)}–${Math.round(r.hi)})`); }); }
    L.push('Kasa kodu (uygulamada "Kodla yükle"ye yapıştır): ' + buildCode());
    return L.join('\n');
  }
  function shareBlock() {
    const n = CATS.filter(c => S.sel[c]).length;
    return `<div class="blk"><h3>Kasayı paylaş</h3>
    <div class="shr"><div><b>1 · Arkadaşına yazı olarak gönder</b><p class="fine keep">Parçaların adını, Akakçe bağlantılarını ve FPS tahminlerini düz yazı olarak kopyalar. WhatsApp'a ya da herhangi bir yere yapıştırırsın; karşı tarafın uygulamayı açmasına gerek yok.</p><button type="button" class="btn sec" id="copy" ${n ? '' : 'disabled'}>Listeyi kopyala</button>
    <details data-ui="shp" ${UI.shp ? 'open' : ''}><summary>Kopyalanacak yazıyı gör</summary><pre class="shpre">${esc(shareText())}</pre></details></div>
    <div><b>Paylaşım kartı</b><p class="fine keep">Kasanın parçaları, sistem puanı ve oyunlardaki FPS tek resimde; kod resmin içinde.</p><div class="tools" style="margin:0"><button type="button" class="btn sec" data-card="kasa">Kasamın kartını oluştur</button></div></div>
    <div><b>2 · Kasayı kod olarak gönder</b><p class="fine keep">Kasa kodu, seçtiğin parçaların kısa bir şifresidir. Arkadaşın bu uygulamayı açıp kodu aşağıdaki “Kodla yükle” kutusuna yapıştırınca senin kasan onda da aynen açılır.</p><div class="tools" style="margin:0"><input type="text" readonly value="${n ? esc(buildCode()) : ''}" placeholder="Önce parça seç" aria-label="Kasa kodun" style="flex:1;min-width:160px;font:12px monospace"><button type="button" class="btn sec" id="copycode" ${n ? '' : 'disabled'}>Kodu kopyala</button></div></div>
    <div><b>3 · Sana gönderilen kodu aç</b><p class="fine keep">Biri sana kasa kodu gönderdiyse buraya yapıştır. Şu anki seçimlerinin yerine geçer.</p><div class="tools" style="margin:0"><input type="search" id="codein" placeholder="Kasa kodu yapıştır (KS1:…)" aria-label="Kasa kodu" style="flex:1;min-width:160px"><button type="button" class="btn sec" id="codeload">Kodla yükle</button></div><p class="fine keep" id="codemsg" style="margin:8px 0 0"></p></div></div></div>`;
  }
  /* PLUS-END */

  /* ---------- olaylar ---------- */
  let imgFor = null;
  document.addEventListener('click', e => {
    if (plusClick(e)) return;
    const ai = e.target.closest('[data-img]');
    if (ai) {
      e.preventDefault(); const id = ai.dataset.img;
      if (UIMG[id]) { delete UIMG[id]; try { localStorage.removeItem('kasa-img-' + id); } catch (x) { } return render(true); }
      imgFor = id; $('#imgfile').value = ''; $('#imgfile').click(); return;
    }
    if (e.target.closest('.imgact a')) return;
    const dt = e.target.closest('[data-det]');
    if (dt) { const [c, id] = dt.dataset.det.split(':'); S.detail = { cat: c, id }; return render(true); }
    const cl = e.target.closest('[data-close]');
    if (cl && (e.target === cl)) { S.detail = null; return render(true); }
    const pk = e.target.closest('[data-pick]');
    if (pk) { const [c, id] = pk.dataset.pick.split(':'); if (lapActive()) UI.lapOn = false; S.detail = null; S.cmpOpen = null; S.sel[c] = DB[c + 'By'][id]; return render(true); }
    const cm = e.target.closest('[data-cmp]');
    if (cm) { e.preventDefault(); e.stopPropagation(); const [c, id] = cm.dataset.cmp.split(':'), l = S.cmpSel[c] = S.cmpSel[c] || [], i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { if (l.length >= 3) l.shift(); l.push(id); } return render(true); }
    const co = e.target.closest('[data-cmpopen]'); if (co) { S.cmpOpen = co.dataset.cmpopen; return render(true); }
    const cc = e.target.closest('[data-cmpclear]'); if (cc) { S.cmpSel[cc.dataset.cmpclear] = []; S.cmpOpen = null; return render(true); }
    const pe = e.target.closest('[data-povedit]'); if (pe) { UI.pov = pe.dataset.povedit; render(true); const i = $('.povin'); if (i) { i.focus(); i.select(); } return; }
    if (e.target.closest('[data-povok]')) { const i = $('.povin'); if (i) { const v = numV(i); S.goal.pov = S.goal.pov || {}; if (v) { S.goal.pov[i.dataset.pov] = v; S.goal.showTL = true; } else delete S.goal.pov[i.dataset.pov]; } UI.pov = null; return render(true); }
    const rb = e.target.closest('.rcb'); if (rb) { e.stopPropagation(); rb.classList.toggle('open'); return; }
    const qm = e.target.closest('.qm'); if (qm) { e.preventDefault(); const k = qm.dataset.help, on = UI.help[k] = !UI.help[k]; qm.setAttribute('aria-expanded', on); [...qm.parentNode.parentNode.children].forEach(p => { if (p.classList.contains('hx')) p.classList.toggle('on', on); }); return; }
    const tb = e.target.closest('[data-tab]'); if (tb) { UI.tab = tb.dataset.tab; return render(); }
    if (e.target.closest('[data-cmpall]')) { UI.all = !UI.all; return render(true); }
    { const id = e.target.id, ps = e.target.closest('[data-pcsel]'), EI = Number.isInteger(UI.pcEdit) && UI.pcEdit >= 0 && !!PCS[UI.pcEdit];
      if (ps) { const ix = +ps.dataset.pcsel, on = pcIsOn(); if (ix === PI) { on ? pcDeactivate() : pcActivate(); } else { pcDeactivate(); PI = ix; pcActivate(); } pcSave(); save(); return render(true); }
      if (id === 'lapoff') { pcDeactivate(); save(); return render(true); }
      { const li = e.target.closest('[data-lapinfo]'); if (li) { UI.lapInfo = +li.dataset.lapinfo; return render(true); } const lc = e.target.closest('[data-lapclose]'); if (lc && e.target === lc) { UI.lapInfo = null; return render(true); } }
      if (id === 'pccopy') { const t = e.target, ta = $('#pccodeout'); (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => { t.textContent = 'Kod kopyalandı'; }, () => { ta.focus(); ta.select(); try { document.execCommand('copy'); t.textContent = 'Kod kopyalandı'; } catch (x) { t.textContent = 'Kutudan elle kopyala'; } }); return; }
      if (id === 'gopc') { UI.tab = 'pc'; S.step = STEPS.length - 1; return render(); }
      if (id === 'pcadd') { UI.pcEdit = -1; return render(true); }
      if (id === 'pcscan') { hwApply(true); return render(true); }
      if (id === 'pcopen') { if (pcOpen()) { save(); } return render(true); }
      if (id === 'pcback') { pcBack(); save(); return render(true); }
      if (id === 'pcedit') { UI.pcEdit = PI; return render(true); }
      if (id === 'pccancel') { UI.pcEdit = null; return render(true); }
      if (id === 'pcdel') { PCS.splice(PI, 1); PI = Math.max(0, PI - 1); pcSave(); UI.pcEdit = null; return render(true); }
      if (id === 'pcsave') { const g = $('#pcg').value, c = $('#pcc').value; if (!g || !c) { $('#pcmsg').textContent = 'Ekran kartını ve işlemciyi seç.'; return; } const ed = EI ? PCS[UI.pcEdit] : UI.pcDraft || {}, o = Object.assign(ed.auto ? { name: ed.name, board: ed.board, disk: ed.disk, s: ed.s, auto: 1, raw: ed.raw } : {}, { g, c, r: +$('#pcr').value, n: +$('#pcn').value, y: $('#pcy').value, label: $('#pclabel').value.trim().slice(0, 30) }); if (EI) PCS[UI.pcEdit] = o; else { PCS.push(o); PI = PCS.length - 1; } UI.pcDraft = null; pcSave(); UI.pcEdit = null; if (isLap(PCS[PI]) || (!S.sel.cpu && !S.sel.gpu)) { pcActivate(); save(); } return render(true); }
      if (id === 'pscopy') { const t = e.target; (navigator.clipboard ? navigator.clipboard.writeText(PSCMD) : Promise.reject()).then(() => { t.textContent = 'Komut kopyalandı'; }, () => { const ta = t.closest('details').querySelector('textarea'); ta.focus(); ta.select(); try { document.execCommand('copy'); t.textContent = 'Komut kopyalandı'; } catch (x) { t.textContent = 'Aşağıdaki metni elle kopyala'; } }); return; }
      if (id === 'pcload') { const o = readPcCode($('#pccode').value); if (!o) { $('#pcmsg').textContent = 'Kod okunamadı. KSPC: ile başlayan metnin tamamını yapıştır.'; return; } o.label = ($('#pclabel').value || '').trim().slice(0, 30); const dup = EI ? -1 : PCS.findIndex(x => x.g === o.g && x.c === o.c && x.r === o.r && x.n === o.n && (x.board || '') === o.board && (x.disk || '') === o.disk); if (EI) PCS[UI.pcEdit] = o; else if (dup >= 0) PI = dup; else { if (PCS.length >= 4) PCS.shift(); PCS.push(o); PI = PCS.length - 1; } pcSave(); UI.pcEdit = o.g && o.c ? null : PI; if (UI.pcEdit == null && (isLap(PCS[PI]) || (!S.sel.cpu && !S.sel.gpu))) { pcActivate(); save(); } return render(true); }
    }
    if (e.target.id === 'altcmp') { S.altOpen = true; return render(true); }
    if (e.target.id === 'altswap') { if (ALT) { altSwap(); S.altOpen = false; } return render(true); }
    const ax = e.target.closest('[data-altclose]'); if (ax && e.target === ax) { S.altOpen = false; return render(true); }
    const cx = e.target.closest('[data-cmpclose]'); if (cx && e.target === cx) { S.cmpOpen = null; return render(true); }
    const cch = e.target.closest('[data-cmpchip]'); if (cch) { S.cmpOpen = null; S.chip = cch.dataset.cmpchip; S.step = STEPS.findIndex(s => s[0] === 'gpu'); render(); return; }
    const ua = e.target.closest('[data-upapply]'); if (ua) { const u = upgrades(S.goal.upb || 0); if (u && u.list[+ua.dataset.upapply]) { S.sel = u.list[+ua.dataset.upapply].s2; S.smart = null; } return render(true); }
    if (e.target.closest('.aklink')) return;
    if (e.target.id === 'smart') { UI.pcNote = null; UI.prevSel = null; const b = e.target; b.textContent = 'Hesaplanıyor…'; setTimeout(() => { const r = smartBuild(); if (r.ok) return go(STEPS.length - 1); const m = $('#smartmsg'); if (m) m.textContent = r.msg; b.textContent = 'Tekrar dene'; }, 30); return; }
    if (e.target.id === 'copycode') { const b = e.target; try { navigator.clipboard.writeText(buildCode()).then(() => { b.textContent = 'Kod kopyalandı'; }, () => { b.textContent = 'Kopyalanamadı'; }); } catch (x) { b.textContent = 'Kopyalanamadı'; } return; }
    if (e.target.id === 'codeload') { const o = readCode($('#codein').value); if (o) { S.sel = o; S.smart = null; return render(); } $('#codemsg').textContent = 'Kod okunamadı. KS1: ile başlayan kodun tamamını yapıştır.'; return; }
    const au = e.target.closest('[data-auto]');
    if (au) { if (autoBuild(+au.dataset.auto)) return go(STEPS.length - 1); au.textContent = 'Bu seviyede parça bulunamadı'; return; }
    const sv = e.target.closest('[data-sload],[data-scmp],[data-sdel],#ssave');
    if (sv) {
      if (sv.id === 'ssave') { const n = ($('#sname').value || '').trim() || 'Sistem ' + (S.saved.length + 1); S.saved.push({ name: n.slice(0, 40), sel: selIds() }); saveList(); return render(true); }
      if (sv.dataset.sload != null) { S.sel = fromIds(S.saved[+sv.dataset.sload].sel); S.cmp = null; return render(); }
      if (sv.dataset.scmp != null) { const i = +sv.dataset.scmp; S.cmp = S.cmp === i ? null : i; render(true); if (S.cmp != null) $('#stage').scrollTop = 0; return; }
      if (sv.dataset.sdel != null) { S.saved.splice(+sv.dataset.sdel, 1); S.cmp = null; saveList(); return render(true); }
    }
    const t = e.target.closest('button,.card'); if (!t) return;
    if (t.dataset.step != null) return go(+t.dataset.step);
    if (t.dataset.go) return go(STEPS.findIndex(s => s[0] === t.dataset.go));
    if (t.classList.contains('card')) {
      const cat = t.dataset.cat;
      if (cat === 'chip') { S.chip = t.dataset.id; render(true); const d = $('#drawer'); if (d) $('#stage').scrollTop = 0; return; }
      return pick(cat, DB[cat + 'By'][t.dataset.id]);
    }
    const k3 = t.closest('[data-k3d]'); if (k3) { if (!K3) return; const v = t.dataset.v; if (v === 'q') { S.goal.q3 = S.goal.q3 === 'low' ? 'high' : 'low'; if (K3.quality) K3.quality(S.goal.q3 === 'low'); t.textContent = S.goal.q3 === 'low' ? 'Kalite: düşük' : 'Kalite: yüksek'; save(); return; } if (v === 'heat' || v === 'desk') { UI[v] = !UI[v]; return render(true); } if (UI.desk && v !== 'play') { UI.desk = false; render(true); if (K3) K3.view(v); return; } v === 'play' ? K3.play() : K3.view(v); return; }
    const sg = t.closest('[data-seg]');
    if (sg) { const k = sg.dataset.seg, v = t.dataset.v; if (k === 'mode') { const G = S.goal; G.mode = v; if (v === 'butce') G.target = 0; if (v === 'fps' && !G.target) G.target = G.hz >= 144 ? 144 : 60; if (v === 'max') { G.target = 0; G.budget = 0; G.bmin = 0; } return render(true); } S.goal[k] = gval(k, v); if (k === 'target' && S.goal.target) S.goal.mode = 'fps'; return render(true); }
    if (t.dataset.bq) { S.goal.budget = +t.dataset.bq; S.goal.mode = 'butce'; return render(true); }
    if (t.closest('[data-uses]')) { const id = t.dataset.v, u = S.goal.uses, i = u.indexOf(id); i < 0 ? u.push(id) : u.splice(i, 1); return render(true); }
    if (t.closest('[data-games]')) { const id = t.dataset.v, a = S.goal.games, i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); return render(true); }
    if (t.id === 'more') { S.limit += 96; return render(true); }
    if (t.id === 'allg') { S.allGames = !S.allGames; return render(true); }
    if (t.id === 'barbtn') return go(S.step === STEPS.length - 1 ? 1 : STEPS.length - 1);
    if (t.id === 'copy') {
      const txt = shareText();
      try { navigator.clipboard.writeText(txt).then(() => { t.textContent = 'Kopyalandı'; }, () => { t.textContent = 'Kopyalanamadı'; }); } catch (x) { t.textContent = 'Kopyalanamadı'; }
      return;
    }
    if (t.id === 'reset') {
      if (t.dataset.arm) { UI.pcNote = null; UI.prevSel = null; UI.lapOn = null; UI.lapInfo = null; S.sel = {}; S.chip = null; S.step = 0; S.goal.budget = 0; S.goal.bmin = 0; S.goal.upb = 0; S.smart = null; ALT = null; S.cmpSel = {}; S.cmpOpen = null; S.q = ''; delete t.dataset.arm; t.textContent = 'Sıfırla'; return render(); }
      t.dataset.arm = 1; t.textContent = 'Emin misin? Tekrar dokun'; setTimeout(() => { delete t.dataset.arm; t.textContent = 'Sıfırla'; }, 3000);
    }
  });
  
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.pov) { e.preventDefault(); const b = $('[data-povok]'); if (b) b.click(); return; } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card,[data-img],[data-det],[data-cmp]')) { e.preventDefault(); e.target.click(); } });
  document.addEventListener('input', e => {
    if (/^(bmin|budget|upb)$/.test(e.target.id) || e.target.dataset.pov) { const v = numV(e.target); e.target.value = fmtN(v); return; }
    if (e.target.id === 'sname' || e.target.id === 'codein') return;
    if (e.target.id === 'q') { S.q = e.target.value; S.limit = 48; const p = e.target.selectionStart; render(true); const q = $('#q'); q.focus(); q.setSelectionRange(p, p); }
  });
  document.addEventListener('change', e => {
    if (plusChange(e)) return;
    const t = e.target, cat = STEPS[S.step][0];
    if (t.id === 'imgfile') {
      const file = t.files && t.files[0]; if (!file || !imgFor) return;
      const id = imgFor, fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 440 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); UIMG[id] = cv.toDataURL('image/jpeg', .82); try { localStorage.setItem('kasa-img-' + id, UIMG[id]); } catch (x) { } render(true); }; im.src = fr.result; };
      fr.readAsDataURL(file); return;
    }
    if (t.dataset.fac != null) { (S.f[cat] = S.f[cat] || {})[t.dataset.fac] = t.value; S.limit = 48; render(true); }
    if (t.id === 'saleall') { S.goal.saleOnly = !t.checked; S.limit = 48; render(true); }
    if (t.id === 'hide') { S.hide = t.checked; render(true); }
    if (t.id === 'realonly') { S.realOnly = t.checked; render(true); }
    if (t.id === 'view') { S.goal.view = t.value; render(true); }
    if (t.id === 'bmin') { const v = numV(t); if (v !== S.goal.bmin) { S.goal.bmin = v; render(true); } }
    if (t.id === 'budget') { const v = numV(t); if (v !== S.goal.budget) { S.goal.budget = v; render(true); } }
    if (t.id === 'upb') { const v = numV(t); if (v !== S.goal.upb) { S.goal.upb = v; render(true); } }
    if (t.id === 'sort') { S.sort = t.value; S.limit = 48; render(true); }
  });
  // masaüstü programı donanımı tarayıp donanim.js yazar; varsa bilgisayar ve monitör kendiliğinden alınır
  function hwApply(force) {
    const code = window.KS_HW; if (!code) return false;
    const o = readPcCode(code); let raw = {}; try { raw = JSON.parse(decodeURIComponent(escape(atob(String(code).slice(5))))); } catch (x) { }
    if (+raw.mw && +raw.mh) {
      if (force || !S.goal.monAuto) { S.goal.res = raw.mh >= 1800 ? 2160 : raw.mh >= 1260 ? 1440 : 1080; if (+raw.mz) S.goal.hz = [60, 75, 120, 144, 165, 240, 360].reduce((a, b) => Math.abs(b - raw.mz) < Math.abs(a - raw.mz) ? b : a); S.goal.monAuto = 1; }
      UI.monNote = `Monitörün Windows'tan okundu: ${raw.mw} × ${raw.mh}${+raw.mz ? ' · ' + raw.mz + ' Hz' : ''}. Başka bir monitör için toplayacaksan değiştir.`;
    }
    if (o) {
      const dup = PCS.findIndex(x => x.g === o.g && x.c === o.c && x.r === o.r && x.n === o.n && (x.board || '') === o.board && (x.disk || '') === o.disk);
      if (dup >= 0) { if (force) PI = dup; }
      else if (o.g && o.c && PCS.length < 4 && (force || !PCS.length)) { PCS.push(o); PI = PCS.length - 1; pcSave(); UI.hwNew = pcName(o, PI); if (isLap(o) || (!S.sel.cpu && !S.sel.gpu)) pcActivate(); }
      else if (force && !(o.g && o.c)) { UI.pcDraft = o; UI.pcEdit = -1; return true; }
      if (force) { UI.pcEdit = null; pcSave(); }
    }
    save(); return true;
  }
  window.KS_hwApply = hwApply;
  go(S.step);
  if (location.protocol === 'file:' && /KasaSihirbazi/i.test(decodeURIComponent(location.pathname))) { let tries = 0; const ld = () => { const sc = document.createElement('script'); sc.src = 'donanim.js?' + Date.now(); sc.onload = () => { if (hwApply(false)) render(true); }; sc.onerror = () => { sc.remove(); if (++tries < 6) setTimeout(ld, 2500 * tries); }; document.head.appendChild(sc); }; ld(); }
})();
