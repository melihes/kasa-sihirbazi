/* Kasa sihirbazı motoru: veri ayrıştırma, uyumluluk kuralları, darboğaz ve FPS tahmini */
(function (g) {
  const rows = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean).map(x => x.split('|'));
  const slug = s => s.toLowerCase().replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g')
    .replace(/\+/g, 'plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const DB = { gpu: [], chip: [], cpu: [], mobo: [], ram: [], sto: [], psu: [], cool: [], case: [], game: [] };
  const VN = { N: 'NVIDIA', A: 'AMD', I: 'Intel' }, VP = { N: 'GeForce ', A: 'Radeon ', I: 'Intel ' };

  /* ---- GPU ---- */
  const chipById = {};
  rows(g.D_GPU).forEach(r => {
    const tdp = +r[6], conn = r[8];
    const need8 = conn === '12V' ? (tdp > 450 ? 4 : tdp > 300 ? 3 : 2) : conn === 'none' ? 0 : conn === '2x8' || conn === '6+8' ? 2 : 1;
    const c = {
      id: r[0], name: r[1], full: VP[r[2]] + r[1], v: r[2], vendor: VN[r[2]], vram: +r[3], vtype: r[4], year: +r[5], tdp, psu: +r[7], conn, need8,
      gen: +r[9], lanes: +r[10], f: { 1080: +r[11], 1440: +r[12], 2160: +r[13] }, rt: +r[14], est: r[15] === '1', variants: []
    };
    c.rtHw = c.rt > 0;
    const n = c.name;
    c.series = /RTX 50/.test(n) ? 'RTX 50' : /RTX 40/.test(n) ? 'RTX 40' : /RTX 30/.test(n) ? 'RTX 30' : /RTX 20/.test(n) ? 'RTX 20' : /GTX 16/.test(n) ? 'GTX 16' : /GTX 10|GT 10/.test(n) ? 'GTX 10' : /GTX 7|GT [2-7]/.test(n) ? 'GT / GTX (eski)'
      : /RX 90/.test(n) ? 'RX 9000' : /RX 7/.test(n) ? 'RX 7000' : /RX 6/.test(n) ? 'RX 6000' : /RX 5[5-7]00/.test(n) ? 'RX 5000' : /RX/.test(n) ? 'RX 500 / Vega' : /Arc B/.test(n) ? 'Arc B' : 'Arc A';
    c.up = c.v === 'N' ? (/RTX/.test(n) ? 'DLSS' : 'FSR') : c.v === 'A' ? (c.series === 'RX 9000' ? 'FSR 4' : 'FSR') : 'XeSS';
    c.fg = c.series === 'RTX 50' ? [2, 3, 4] : (c.f[1440] >= 20 ? [2] : []);
    c.fgName = c.series === 'RTX 50' ? 'DLSS MFG' : c.series === 'RTX 40' ? 'DLSS FG' : c.v === 'I' ? 'XeSS FG' : 'FSR FG';
    c.cls = tdp <= 130 ? 'S' : tdp <= 220 ? 'M' : tdp <= 320 ? 'L' : 'XL';
    chipById[c.id] = c; DB.chip.push(c);
  });
  const addVar = (c, line, len, slots, fans, approx) => {
    const v = { id: c.id + '--' + slug(line), cat: 'gpu', chip: c, name: line + ' ' + c.name, line, brand: line.split(' ')[0], len: +len, slots: +slots, fans: +fans, approx };
    c.variants.push(v); DB.gpu.push(v);
  };
  rows(g.D_GPUV).forEach(r => r[0].split(',').forEach(id => addVar(chipById[id], r[1], r[2], r[3], r[4], false)));
  rows(g.D_GPUVA).forEach(r => r[0].split(',').forEach(id => addVar(chipById[id], r[1], r[2], r[3], r[4], true)));
  DB.chip.forEach(c => {
    if (c.variants.length) return;
    let key = c.v, cls = c.cls;
    if (c.v === 'N' && c.year <= 2019) { key = 'NO'; if (cls === 'XL') cls = 'L'; }
    if (c.v === 'I' && cls === 'XL') cls = 'L';
    (g.GPU_TPL[key][cls] || g.GPU_TPL[key].M).forEach(t => addVar(c, t[0], t[1], t[2], t[3], true));
  });

  /* ---- CPU ---- */
  const mkCpu = (r, name, igpu) => ({
    id: slug(name), cat: 'cpu', name, brand: /Ryzen|Athlon/.test(name) ? 'AMD' : 'Intel', socket: r[1], gen: r[2], cores: +r[3], threads: +r[4], tdp: +r[5], maxW: +r[6],
    igpu, box: r[8] === '1', idx: +r[9], year: +r[10], est: r[11] === '1', x3d: /X3D/.test(name), k: /K(F|S)?( Plus)?$/.test(name) || /Ryzen/.test(name)
  });
  rows(g.D_CPU).forEach(r => {
    DB.cpu.push(mkCpu(r, r[0], r[7] === '1'));
    if (r[12] === 'KF') DB.cpu.push(mkCpu(r, r[0] + 'F', false));
    if (r[12] === 'F') DB.cpu.push(mkCpu(r, r[0] + 'F', false));
  });
  const GEN_NAME = { z1: 'Ryzen 1000', zp: 'Ryzen 2000', z2: 'Ryzen 3000', z3: 'Ryzen 4000/5000', r7: 'Ryzen 7000', r8: 'Ryzen 8000', r9: 'Ryzen 9000', i8: '8. nesil Core', i9: '9. nesil Core', i10: '10. nesil Core', i11: '11. nesil Core', i12: '12. nesil Core', i13: '13. nesil Core', i14: '14. nesil Core', u2: 'Core Ultra 200S', u2p: 'Core Ultra 200S Plus' };
  DB.cpu.forEach(c => { c.genName = GEN_NAME[c.gen]; c.ramTypes = c.socket === 'AM4' || c.socket === 'LGA1151' || c.socket === 'LGA1200' ? ['DDR4'] : c.socket === 'LGA1700' ? ['DDR4', 'DDR5'] : ['DDR5']; });

  /* ---- Anakart ---- */
  const chipset = {};
  rows(g.D_CHIP).forEach(r => { const sup = {}; r[3].split(',').forEach(x => { const [k, v] = x.split(':'); sup[k] = v; }); chipset[r[0]] = { name: r[0], socket: r[1], ram: r[2], sup, pcie: +r[4], oc: r[5] === '1' }; });
  const FORM = { A: 'ATX', M: 'mATX', I: 'Mini-ITX', E: 'E-ATX' };
  let cur = null;
  g.D_MOBO.trim().split('\n').forEach(line => {
    line = line.trim(); if (!line) return;
    if (/^[A-Z0-9]+:$/.test(line)) { cur = chipset[line.slice(0, -1)]; return; }
    const r = line.split('|'); const ramType = cur.ram === '*' ? (r[5] === '4' ? 'DDR4' : 'DDR5') : cur.ram;
    DB.mobo.push({
      id: slug(r[0]), cat: 'mobo', name: r[0], brand: r[0].split(' ')[0], chipset: cur.name, cs: cur, socket: cur.socket, form: r[1], formName: FORM[r[1]], ramType,
      dimm: +r[2], m2: +r[3], vrm: +r[4], wifi: /wifi|\bAX\b|\bAC\b/i.test(r[0]), pcie: cur.pcie, oc: cur.oc, maxRam: +r[2] * (ramType === 'DDR5' ? 64 : 32)
    });
  });

  /* ---- Diğerleri ---- */
  rows(g.D_RAM).forEach(r => DB.ram.push({ id: slug(r[0]), cat: 'ram', name: r[0], brand: r[0].split(' ')[0], type: r[1], n: +r[2], gb: +r[3], total: r[2] * r[3], speed: +r[4], cl: +r[5], prof: r[6], rgb: r[7] === '1' }));
  const STN = { N3: 'NVMe Gen3', N4: 'NVMe Gen4', N5: 'NVMe Gen5', S: 'SATA SSD', H: 'HDD' };
  rows(g.D_STO).forEach(r => DB.sto.push({ id: slug(r[0]), cat: 'sto', name: r[0], brand: r[0].split(' ')[0], type: r[1], typeName: STN[r[1]], nvme: r[1][0] === 'N', gb: +r[2], read: +r[3] }));
  rows(g.D_PSU).forEach(r => DB.psu.push({ id: slug(r[0]), cat: 'psu', name: r[0], brand: r[0].split(' ')[0], watt: +r[1], form: r[2], formName: r[2] === 'S' ? 'SFX' : 'ATX', rating: r[3], atx: +r[4], native: +r[5] > 0, pcie8: +r[6], approx: r[7] === '1' }));
  const SOCK = { all: ['AM4', 'AM5', 'LGA1151', 'LGA1200', 'LGA1700', 'LGA1851'], new: ['AM4', 'AM5', 'LGA1700', 'LGA1851'], amd: ['AM4', 'AM5'], intel: ['LGA1700', 'LGA1851'] };
  DB.cool.push({ id: 'kutu-sogutucu', cat: 'cool', name: 'Kutu soğutucusu (işlemciyle gelen)', brand: 'Kutu', air: true, box: true, height: 70, cap: 95, sockets: SOCK.all, fans: 1, rgb: false });
  rows(g.D_COOL).forEach(r => DB.cool.push({ id: slug(r[0]), cat: 'cool', name: r[0], brand: r[0].split(' ')[0], air: r[1] === 'A', height: r[1] === 'A' ? +r[2] : 0, rad: r[1] === 'L' ? +r[2] : 0, cap: +r[3], sockets: SOCK[r[4]], fans: +r[5], rgb: r[6] === '1', approx: r[7] === '1' }));
  const CT = { F: 'Full Tower', M: 'Mid Tower', U: 'mATX kasa', I: 'Mini-ITX kasa' }, FIT = { E: ['E', 'A', 'M', 'I'], A: ['A', 'M', 'I'], M: ['M', 'I'], I: ['I'] };
  rows(g.D_CASE).forEach(r => DB.case.push({
    id: slug(r[0]), cat: 'case', name: r[0], brand: r[0].split(' ')[0], type: r[1], typeName: CT[r[1]], fits: FIT[r[2]], gpuMax: +r[3], coolMax: +r[4],
    rads: r[5] === 'none' ? [] : r[5].split(',').map(Number), psu: r[6].split(''), fans: +r[7], approx: r[8] === '1', look: r[9]
  }));
  rows(g.D_GAME).forEach(r => DB.game.push({ id: r[0], name: r[1], kG: +r[2], kC: +r[3], vram: +r[4], cap: +r[5], light: /e/.test(r[6]), rt: /r/.test(r[6]), rtReq: /R/.test(r[6]), noPc: /x/.test(r[6]), rtk: +r[7], genre: r[8], ps: r[9] ? (p => ({ low: +p[0], medium: +p[1], high: +p[2], ultra: 1 }))(r[9].split('/')) : null, meas: r[10] === 'm' }));
  ['gpu', 'cpu', 'mobo', 'ram', 'sto', 'psu', 'cool', 'case', 'game'].forEach(k => { DB[k + 'By'] = {}; DB[k].forEach(x => DB[k + 'By'][x.id] = x); });
  DB.chipBy = chipById; DB.FORM = FORM;
  /* gerçek teknik özellikler (ürün sayfalarından) */
  const BRANDS = ['Lian Li', 'be quiet!', 'Cooler Master', 'Fractal Design', 'Western Digital', 'Power Boost', 'Next Gaming', 'James Donkey', 'Game Max', 'Dark Player', '1St Player', 'High Power', 'Green World', 'Super Flower', 'SK hynix', 'Thermal Grizzly', 'Team Group', 'Deep Cool'];
  const BFIX = { 'Western Digital': 'WD', Team: 'TeamGroup', 'Team Group': 'TeamGroup', Skhynix: 'SK hynix', SK: 'SK hynix', VENTO: 'Vento', Gamebooster: 'GameBooster', 'Deep Cool': 'DeepCool', Next: 'Next Gaming', Msi: 'MSI', Asus: 'ASUS' };
  ['case', 'cool', 'psu', 'ram', 'sto', 'mobo', 'gpu'].forEach(k => DB[k].forEach(x => { const n = x.cat === 'gpu' ? x.line : x.name, l = n.toLowerCase(), b = BRANDS.find(q => l.indexOf(q.toLowerCase() + ' ') === 0) || n.split(' ')[0]; x.brand = BFIX[b] || b; }));
  DB.mobo.forEach(m => { if (m.form === 'I' && m.dimm > 2) m.dimm = 2; });
  let nOvr = 0;
  Object.entries(g.D_OVR || {}).forEach(([k, v]) => {
    const i = k.indexOf(':'), cat = k.slice(0, i), it = DB[cat + 'By'] && DB[cat + 'By'][k.slice(i + 1)]; if (!it) return; nOvr++;
    if (cat === 'cool') { if (v.fans) it.fans = v.fans; if (v.h && it.air && !it.box) { it.height = v.h; it.approx = false; } if (!it.air) it.approx = false; }
    else Object.assign(it, v);
    if (cat === 'case' || cat === 'gpu' || cat === 'mobo' || cat === 'psu') it.real = true;
  });
  DB.mobo.forEach(m => { if (m.form === 'I' && m.dimm > 2) m.dimm = 2; });
  Object.entries(g.D_EPEY || {}).forEach(([id, e]) => { const v = DB.gpuBy[id]; if (!v) return; v.ep = e; if (e.len) { v.len = e.len; v.approx = false; v.real = true; } if (e.fans) v.fans = e.fans; if (e.w) v.slots = Math.max(1, Math.round(e.w / 20.3 * 10) / 10); });
  DB.gpu.forEach(v => { if (!v.approx && v.len >= 300 && v.fans < 3) v.fans = v.ep && v.ep.fans ? v.ep.fans : 3; });
  DB.nOvr = nOvr;

  /* ---- Güç ---- */
  const TIERS = [450, 500, 550, 600, 650, 750, 850, 1000, 1200, 1300, 1600];
  function power(sel) {
    const cpuW = sel.cpu ? sel.cpu.maxW : 0, gpuW = sel.gpu ? sel.gpu.chip.tdp : 0;
    const load = cpuW + gpuW + 75; let rec = TIERS.find(t => t >= load * 1.22) || 1600;
    if (sel.gpu) rec = Math.max(rec, sel.gpu.chip.psu);
    return { cpuW, gpuW, load, rec, has: !!(sel.cpu || sel.gpu) };
  }

  /* ---- Uyumluluk ---- */
  function issues(sel) {
    const o = [], add = (lvl, a, b, msg) => o.push({ lvl, a, b, msg });
    const { cpu, mobo, ram, gpu, cool, sto, psu } = sel, cs = sel.case;
    if (cpu && mobo) {
      if (cpu.socket !== mobo.socket) add('err', 'cpu', 'mobo', `Soket uyuşmuyor: ${cpu.name} ${cpu.socket}, ${mobo.name} ${mobo.socket}.`);
      else {
        const s = mobo.cs.sup[cpu.gen];
        if (!s) add('err', 'cpu', 'mobo', `${mobo.chipset} yonga seti ${cpu.genName} işlemcileri desteklemez.`);
        else if (s === 'bios') add('warn', 'cpu', 'mobo', `${mobo.chipset} anakartta ${cpu.genName} için BIOS güncellemesi gerekebilir. Eski BIOS'la sistem açılmaz.`);
      }
      if (mobo.vrm === 1 && cpu.maxW > 150) add('warn', 'cpu', 'mobo', `${mobo.name} giriş seviyesi güç tasarımına sahip; ${cpu.name} (${cpu.maxW} W) tam yükte kısılabilir.`);
      else if (mobo.vrm === 2 && cpu.maxW > 240) add('warn', 'cpu', 'mobo', `${cpu.name} ${cpu.maxW} W çekebilir; orta seviye VRM'li ${mobo.name} uzun yükte ısınabilir.`);
      if (cpu.brand === 'Intel' && /K(F|S)?( Plus)?$/.test(cpu.name) && !mobo.oc) add('note', 'cpu', 'mobo', `${mobo.chipset} hız aşırtmayı desteklemez; ${cpu.name}'in K özelliği kullanılamaz.`);
      if ((cpu.gen === 'i13' || cpu.gen === 'i14') && /i[79]-/.test(cpu.name)) add('note', 'cpu', 'mobo', '13./14. nesil i7/i9 için kararlılık mikrokodunu içeren güncel BIOS kur (0x12B ve sonrası).');
    }
    if (ram && mobo) {
      if (ram.type !== mobo.ramType) add('err', 'ram', 'mobo', `${mobo.name} yalnızca ${mobo.ramType} kabul eder; seçilen bellek ${ram.type}.`);
      if (ram.n > mobo.dimm) add('err', 'ram', 'mobo', `Bellek ${ram.n} modül, anakartta ${mobo.dimm} yuva var.`);
      if (ram.total > mobo.maxRam) add('err', 'ram', 'mobo', `Anakart en fazla ${mobo.maxRam} GB destekler.`);
      if (ram.type === 'DDR5' && mobo.socket === 'AM5' && ram.prof === 'X') add('warn', 'ram', 'mobo', 'Bu kit yalnızca Intel XMP profilli. AMD anakartta profil yüklenmeyebilir; EXPO destekli kit daha güvenli.');
      if (ram.type === 'DDR5' && mobo.socket !== 'AM5' && ram.prof === 'E') add('warn', 'ram', 'mobo', 'Bu kit yalnızca AMD EXPO profilli. Intel anakartta profil yüklenmeyebilir; XMP destekli kit seç.');
    }
    /* Bellek hızı ve modül sayısı: platform bazında en verimli çalışma aralığı */
    { const sk = cpu ? cpu.socket : mobo ? mobo.socket : null;
      if (ram && ram.type === 'DDR5') {
        if (ram.n >= 4) add('warn', 'ram', mobo ? 'mobo' : 'ram', `4 modüllü DDR5'te sinyal kalitesi düşer; ${ram.speed} MHz profili çoğu sistemde açılmaz, hız 5200 MHz altına iner (AMD'nin 4 modül için resmî değeri 3600 MHz). Aynı kapasiteyi 2 modülle al.`);
        if (sk === 'AM5') {
          if (ram.speed > 6400) add('note', 'ram', 'cpu', `AM5'te ${ram.speed} MHz bellek denetleyicisini 1:2 moda düşürür; oyunlarda 6000–6400 MHz'e göre kazanç olmaz, fiyat farkı boşa gider. En verimli aralık DDR5-6000 CL30 ile 6400 CL32 arasıdır.`);
          else if (ram.speed >= 6000 && ram.cl > 36) add('note', 'ram', 'cpu', `Bu kit ${ram.speed} MHz ama CL${ram.cl}; AM5'te CL30–32 gecikmeli kitler işlemciye bağlı oyunlarda birkaç yüzde daha hızlıdır.`);
          else if (ram.speed < 5600) add('note', 'ram', 'cpu', `AM5 işlemciler DDR5-6000'e kadar 1:1 modda çalışır; ${ram.speed} MHz kit işlemcinin birkaç yüzde altında kalmasına yol açar.`);
        }
        if (sk === 'LGA1851' && ram.speed > (cpu && /Plus/.test(cpu.name) ? 7200 : 6400)) add('note', 'ram', 'cpu', `${ram.speed} MHz, ${cpu ? cpu.name : 'bu platform'} için resmî değerin üstünde (CUDIMM modülle ${cpu && /Plus/.test(cpu.name) ? 7200 : 6400}, normal modülle 5600 MHz). XMP açılmazsa hız düşer; oyunlarda 6000–6400 MHz'e göre fark küçüktür.`);
        if (sk === 'LGA1700' && ram.speed > 7200) add('note', 'ram', 'cpu', `LGA1700'de ${ram.speed} MHz yalnızca iki yuvalı ya da üst seviye anakartlarda kararlı çalışır.`);
      }
      if (ram && ram.type === 'DDR4' && ram.speed > 3600 && sk === 'AM4') add('note', 'ram', 'cpu', `AM4'te 3600 MHz üstü bellek denetleyicisini 1:2 moda düşürür; en verimli aralık 3200–3600 MHz CL16'dır.`);
    }
    if (sto && sto.type === 'N5') add('note', 'sto', mobo ? 'mobo' : 'sto', `Gen5 SSD yalnızca Gen5 M.2 yuvasında tam hızda çalışır${mobo && mobo.pcie < 5 ? '; bu anakartta Gen4 hızında kalır' : ''}. Bazı anakartlarda ikinci Gen5 M.2 yuvası ekran kartı yuvasıyla hat paylaşır ve kartı x8'e düşürür; SSD'yi işlemciye en yakın M.2 yuvasına tak. Oyun yüklemede Gen4'e göre hissedilir fark yoktur.`);
    if (ram && cpu && !mobo && !cpu.ramTypes.includes(ram.type)) add('err', 'ram', 'cpu', `${cpu.name} (${cpu.socket}) ${ram.type} ile çalışmaz; ${cpu.ramTypes.join(' veya ')} gerekir.`);
    if (ram) {
      if (ram.n === 1) add('warn', 'ram', 'ram', 'Tek modül tek kanal çalışır; işlemciye bağlı oyunlarda yaklaşık %15 FPS kaybı olur. 2 modüllü kit seç.');
      if (ram.total <= 8) add('warn', 'ram', 'ram', '8 GB güncel oyunlarda yetersiz; takılma ve doku gecikmesi yaşanır.');
    }
    if (mobo && cs && !cs.fits.includes(mobo.form)) add('err', 'mobo', 'case', `${cs.name} ${mobo.formName} anakart almaz (en büyük: ${FORM[cs.fits[0]]}).`);
    if (gpu && cs) {
      if (gpu.len > cs.gpuMax) add('err', 'gpu', 'case', `Ekran kartı ${gpu.len} mm, ${cs.name} en fazla ${cs.gpuMax} mm alır.`);
      else if (cs.gpuMax - gpu.len < 10) add('warn', 'gpu', 'case', `Ekran kartı ile kasa arasında yalnızca ${cs.gpuMax - gpu.len} mm pay kalıyor.`);
      if (cs.type === 'I' && gpu.slots > 3) add('warn', 'gpu', 'case', `${gpu.slots} slot kalınlığındaki kart Mini-ITX kasaya sığmayabilir.`);
    }
    if (gpu && gpu.slots >= 3.5) add('note', 'gpu', 'gpu', `${gpu.slots} slot kalınlığındaki kart altındaki PCIe ve M.2 yuvalarını kapatabilir.`);
    if (cool && cs) {
      if (cool.air && !cool.box && cool.height > cs.coolMax) add('err', 'cool', 'case', `Soğutucu ${cool.height} mm, ${cs.name} en fazla ${cs.coolMax} mm alır.`);
      if (!cool.air && !cs.rads.includes(cool.rad)) add('err', 'cool', 'case', `${cs.name} ${cool.rad} mm radyatör almaz${cs.rads.length ? ' (desteklenen: ' + cs.rads.join(', ') + ' mm)' : ' (sıvı soğutma desteği yok)'}.`);
    }
    const sock = cpu ? cpu.socket : mobo ? mobo.socket : null;
    if (cool && sock && !cool.sockets.includes(sock)) add('err', 'cool', cpu ? 'cpu' : 'mobo', `${cool.name} ${sock} soketini desteklemez.`);
    if (cool && cpu) {
      if (cool.box && !cpu.box) add('err', 'cool', 'cpu', `${cpu.name} kutusundan soğutucu çıkmaz; ayrı soğutucu seç.`);
      else if (cool.cap < cpu.maxW) add('warn', 'cool', 'cpu', `${cool.box ? 'Kutu soğutucusu' : cool.name} yaklaşık ${cool.cap} W taşır; ${cpu.name} ${cpu.maxW} W'a çıkabilir. Yük altında ısınır ve kısılır.`);
    }
    if (psu && cs && !cs.psu.includes(psu.form)) add('err', 'psu', 'case', `${cs.name} ${psu.formName} güç kaynağı almaz.`);
    const pw = power(sel);
    if (psu && pw.has) {
      if (psu.watt < pw.load * 1.1) add('err', 'psu', gpu ? 'gpu' : 'cpu', `Sistem yükte yaklaşık ${pw.load} W çeker; ${psu.watt} W yetmez. En az ${pw.rec} W seç.`);
      else if (psu.watt < pw.rec) add('warn', 'psu', gpu ? 'gpu' : 'cpu', `Önerilen güç ${pw.rec} W; ${psu.watt} W sınırda kalıyor.`);
    }
    if (psu && gpu) {
      const c = gpu.chip;
      if (c.conn === '12V') {
        if (!psu.native && psu.pcie8 < c.need8) psu.approx ? add('warn', 'psu', 'gpu', `${c.name} adaptörle ${c.need8} adet 8-pin PCIe kablosu kullanır. Bu güç kaynağının kablo sayısı doğrulanamadı; almadan önce kutu içeriğinde en az ${c.need8} adet 6+2 pin olduğunu kontrol et.`) : add('err', 'psu', 'gpu', `${c.name} adaptörle ${c.need8} adet 8-pin ister; bu güç kaynağında ${psu.pcie8} var ve 12V-2x6 kablosu yok.`);
        else if (!psu.native) add('note', 'psu', 'gpu', `12V-2x6 kablosu yok; kart kutudan çıkan ${c.need8}×8-pin adaptörle bağlanır.`);
        if (c.tdp >= 300 && psu.atx < 3) add('warn', 'psu', 'gpu', `${c.name} için ATX 3.1 ve yerel 12V-2x6 kablolu güç kaynağı önerilir; ani güç sıçramalarında eski üniteler kapanabilir.`);
      } else if (psu.pcie8 < c.need8) psu.approx ? add('warn', 'psu', 'gpu', `${c.name} ${c.need8} adet 6+2 pin PCIe kablosu kullanır. Bu güç kaynağının kablo sayısı doğrulanamadı; almadan önce kutu içeriğini kontrol et.`) : add('err', 'psu', 'gpu', `${c.name} ${c.need8} adet PCIe güç kablosu ister; güç kaynağında ${psu.pcie8} var.`);
    }
    if (sto && mobo && sto.nvme && mobo.m2 === 0) add('err', 'sto', 'mobo', `${mobo.name} üzerinde M.2 yuvası yok.`);
    if (sto && sto.type === 'H') add('warn', 'sto', 'sto', 'Oyunları HDD\'ye kurmak yükleme sürelerini uzatır ve doku akışında takılma yapar. Sistem diski olarak SSD seç.');
    if (sto && mobo && sto.type === 'N5' && mobo.pcie < 5) add('note', 'sto', 'mobo', 'Gen5 SSD bu anakartta Gen4 hızında çalışır; oyun yüklemede fark hissedilmez.');
    if (gpu && mobo) {
      const c = gpu.chip;
      if (c.lanes <= 8 && mobo.pcie < c.gen && mobo.pcie <= 3) add('warn', 'gpu', 'mobo', `${c.name} x${c.lanes} bağlantı kullanır; ${mobo.chipset} anakartın PCIe ${mobo.pcie}.0 yuvasında yaklaşık %${c.lanes === 4 ? 15 : c.vram <= 8 ? 12 : 8} performans kaybeder.`);
    }
    if (cpu && !cpu.igpu && !gpu) add('note', 'cpu', 'gpu', `${cpu.name} işlemcide dahili grafik yok; ekran kartı olmadan görüntü alınmaz.`);
    if (cs && cs.fans === 0) add('note', 'case', 'case', `${cs.name} fansız gelir; kasa fanı veya sıvı soğutma eklemeyi unutma.`);
    return o;
  }
  /* Bir adayın mevcut seçimle durumu */
  function evalItem(cat, item, sel) {
    const s = Object.assign({}, sel); s[cat] = item;
    const list = issues(s).filter(i => (i.a === cat || i.b === cat) && i.lvl !== 'note');
    const err = list.filter(i => i.lvl === 'err'), warn = list.filter(i => i.lvl === 'warn');
    return { st: err.length ? 'err' : warn.length ? 'warn' : 'ok', err, warn };
  }

  /* ---- FPS ---- */
  const PRESET = { low: { g: 1.75, gl: 1.35, c: 1.12, v: 0.65, n: 'Düşük' }, medium: { g: 1.4, gl: 1.2, c: 1.08, v: 0.8, n: 'Orta' }, high: { g: 1.15, gl: 1.08, c: 1.03, v: 0.92, n: 'Yüksek' }, ultra: { g: 1, gl: 1, c: 1, v: 1, n: 'Ultra' } };
  const UPS = { off: { 1080: 1, 1440: 1, 2160: 1 }, quality: { 1080: 1.2, 1440: 1.35, 2160: 1.4 }, balanced: { 1080: 1.3, 1440: 1.5, 2160: 1.5 }, performance: { 1080: 1.4, 1440: 1.7, 2160: 1.8 } };
  function ramFactor(sel) {
    const r = sel.ram; let k = 1;
    if (r) {
      if (r.total <= 8) k *= 0.75; else if (r.total < 16) k *= 0.88;
      if (r.n === 1) k *= 0.85;
      if (r.type === 'DDR5') k *= r.speed < 5200 ? 0.93 : r.speed < 6000 ? 0.97 : 1; else k *= r.speed < 3000 ? 0.92 : r.speed < 3600 ? 0.97 : 1;
    }
    const d4 = (r && r.type === 'DDR4') || (sel.mobo && sel.mobo.ramType === 'DDR4');
    if (sel.cpu && sel.cpu.socket === 'LGA1700' && d4) k *= 0.95;
    return k;
  }
  function pcieFactor(sel) {
    if (!sel.gpu || !sel.mobo) return 1; const c = sel.gpu.chip, m = sel.mobo;
    if (c.lanes <= 8 && m.pcie < c.gen && m.pcie <= 3) return c.lanes === 4 ? 0.85 : c.vram <= 8 ? 0.88 : 0.92;
    return 1;
  }
  function fps(sel, opt, game) {
    const res = opt.res, P = PRESET[opt.preset] || PRESET.ultra, notes = [];
    if (game.noPc) return { na: 'PC sürümü yok' };
    if (!sel.gpu) return { na: 'Ekran kartı seç' };
    const c = sel.gpu.chip;
    if (game.rtReq && !c.rtHw) return { na: 'Desteklenmiyor (ışın izleme şart)' };
    let rtOn = game.rtReq || (opt.rt && game.rt);
    if (rtOn && !c.rtHw) { rtOn = false; notes.push('Bu kart ışın izlemeyi desteklemez; RT kapalı hesaplandı.'); }
    let gpu = c.f[res] * game.kG * (game.ps ? game.ps[opt.preset] || 1 : game.light ? P.gl : P.g);
    const rtRatio = c.rtHw ? Math.min(1.05, (c.rt / c.f[1440]) / 0.6) : 1;
    if (game.rtReq) gpu *= rtRatio; else if (rtOn) gpu *= game.rtk * rtRatio;
    let need = (game.vram + (res === 1080 ? -1.5 : res === 2160 ? 2.5 : 0) + (rtOn && !game.rtReq ? 1.5 : 0)) * P.v, vramShort = false;
    if (c.vram < need - 0.25) { gpu *= Math.max(0.5, Math.pow(c.vram / need, 0.8)); vramShort = true; notes.push(`VRAM yetersiz: oyun bu ayarda yaklaşık ${need.toFixed(0)} GB ister, kartta ${c.vram} GB var.`); }
    const pk = pcieFactor(sel); if (pk < 1) { gpu *= pk; notes.push('PCIe 3.0 yuvası kartı kısıtlıyor.'); }
    let up = 1, upOn = false;
    if (opt.up && opt.up !== 'off' && !game.light) { up = UPS[opt.up][res]; upOn = true; }
    gpu *= up;
    let cpu = Infinity;
    if (sel.cpu) cpu = 217 * sel.cpu.idx / 100 * game.kC * ramFactor(sel) * P.c * (rtOn ? 0.9 : 1);
    let base = Math.min(gpu, cpu), limiter = cpu < gpu ? 'cpu' : 'gpu';
    if (game.cap && base > game.cap) { base = game.cap; limiter = 'cap'; }
    let out = base, fgOn = false;
    const fg = +opt.fg || 0;
    if (fg > 1 && !game.light && !game.cap && c.fg.includes(fg)) { out = base * ({ 2: c.series === 'RTX 50' || c.series === 'RTX 40' ? 1.72 : 1.65, 3: 2.4, 4: 2.98 }[fg]); fgOn = true; if (base < 40) notes.push('Temel FPS 40\'ın altında; kare üretimi gecikmeyi belirgin artırır.'); }
    let u = (game.meas && limiter === 'gpu' ? 0.11 : 0.15) + (c.est ? 0.05 : 0) + (limiter === 'cpu' && sel.cpu.est ? 0.05 : 0) + (upOn ? 0.04 : 0) + (fgOn ? 0.04 : 0) + (rtOn ? 0.04 : 0) + (vramShort ? 0.04 : 0);
    u = Math.min(0.3, u);
    let lk = limiter === 'cap' ? 0.9 : limiter === 'cpu' ? 0.66 : 0.74;
    if (limiter !== 'cap') { if (sel.cpu && sel.cpu.x3d) lk += 0.04; if (sel.ram && sel.ram.n === 1) lk -= 0.06; if (sel.ram && sel.ram.total <= 8) lk -= 0.1; if (vramShort) lk -= 0.15; }
    return { fps: out, base, low: out * lk, lo: out * (1 - u), hi: limiter === 'cap' ? out : out * (1 + u), gpu, cpu, limiter, notes, rtOn, upOn, fgOn, u };
  }
  /* Genel darboğaz: ortalama AAA yükü, seçilen çözünürlük */
  function bottleneck(sel, opt) {
    if (!sel.cpu || !sel.gpu) return null;
    const c = sel.gpu.chip, res = opt.res, gpu = c.f[res] * pcieFactor(sel), cpu = 217 * sel.cpu.idx / 100 * ramFactor(sel);
    const loss = cpu < gpu ? 1 - cpu / gpu : 0, hz = opt.hz || 144, rn = { 1080: '1080p', 1440: '1440p', 2160: '4K' }[res];
    let lvl = loss < 0.10 ? 0 : loss < 0.20 ? 1 : loss < 0.35 ? 2 : 3, hzOk = false;
    if (lvl > 0 && cpu >= hz) { hzOk = true; lvl = Math.min(lvl, 1); }
    const names = ['Darboğaz riski yok', 'Hafif darboğaz', 'Orta darboğaz', 'Ciddi darboğaz'];
    let why;
    if (lvl === 0 && !loss) {
      why = `${rn} çözünürlükte ${sel.cpu.name} ortalama bir oyunda yaklaşık ${Math.round(cpu)} FPS'e kadar çıkabiliyor, ${c.name} ise ${Math.round(gpu)} FPS üretiyor. İşlemci kartı rahat besliyor.`;
      if (gpu < cpu * 0.45) why += ' İşlemci bu kart için fazlasıyla güçlü; bütçenin bir kısmını ekran kartına kaydırmak FPS\'i daha çok artırır.';
    } else {
      why = `${rn} çözünürlükte ${c.name} ortalama bir oyunda yaklaşık ${Math.round(gpu)} FPS üretebiliyor, ${sel.cpu.name} ise en fazla ${Math.round(cpu)} FPS hazırlayabiliyor. Kartın yaklaşık %${Math.round(loss * 100)} kadarı boşta kalır.`;
      if (hzOk) why += ` Yine de işlemci tavanı ${hz} Hz monitörünün üstünde, bu yüzden pratikte hissedilmez.`;
      else if (res !== 2160 && lvl >= 2) why += ' Daha yüksek çözünürlüğe çıkmak ya da daha hızlı bir işlemci seçmek dengeyi düzeltir.';
    }
    const extra = [];
    const rk = ramFactor(sel); if (rk < 0.97) extra.push(`Bellek seçimi işlemci tavanını yaklaşık %${Math.round((1 - rk) * 100)} düşürüyor.`);
    if (pcieFactor(sel) < 1) extra.push('Anakartın PCIe 3.0 yuvası ekran kartını kısıtlıyor.');
    if (c.vram <= 8 && res !== 1080 && c.f[1440] > 40) extra.push(`${c.vram} GB VRAM ${rn} çözünürlükte yüksek ayarlarda yetmeyebilir.`);
    return { lvl, name: names[lvl], loss, gpu, cpu, why, extra, hzOk };
  }

  /* ---- Öneriler: en zayıf halka ve yükseltme kazançları ---- */
  function avg(sel, opt, ids) { let s = 0, n = 0; const list = []; ids.forEach(id => { const gm = DB.gameBy[id]; if (!gm) return; const r = fps(sel, opt, gm); if (!r.na) { s += Math.log(Math.max(1, r.fps)); n++; list.push({ g: gm, r }); } }); return n ? { gm: Math.exp(s / n), list } : null; }
  function advise(sel, opt) {
    if (!sel.cpu || !sel.gpu) return null;
    const ids = opt.games && opt.games.length ? opt.games : ['cp2077', 'cs2', 'wukong', 'gowr'];
    const base = avg(sel, opt, ids); if (!base) return null;
    const n = base.list.length, lim = { cpu: 0, gpu: 0, cap: 0 }; base.list.forEach(x => lim[x.r.limiter]++);
    const g0 = base.list[0].g, f0 = base.list[0].r.fps;
    const sim = (s2, o2) => { const a = avg(s2, o2 || opt, ids), r = fps(s2, o2 || opt, g0); return { gain: a ? a.gm / base.gm - 1 : 0, ex: r.na ? '' : `${g0.name}: ≈ ${Math.round(f0)} → ≈ ${Math.round(r.fps)} FPS` }; };
    const tips = [], c = sel.gpu.chip, rk = ramFactor(sel), res = opt.res, S2 = o => Object.assign({}, sel, o), O2 = o => Object.assign({}, opt, o);
    const vr = base.list.filter(x => x.r.notes.some(t => /^VRAM/.test(t))).length;
    let weak;
    if (lim.cpu > lim.gpu && sel.ram && rk < 0.9) weak = { cat: 'ram', t: `Bellek: ${sel.ram.name}`, d: `Seçtiğin ${n} oyunun ${lim.cpu} tanesinde FPS'i işlemci tarafı sınırlıyor ve bellek seçimi bu tavanı yaklaşık %${Math.round((1 - rk) * 100)} düşürüyor.` };
    else if (lim.cpu > lim.gpu) weak = { cat: 'cpu', t: `İşlemci: ${sel.cpu.name}`, d: `Seçtiğin ${n} oyunun ${lim.cpu} tanesinde FPS'i işlemci sınırlıyor; ${c.name} tam kullanılamıyor.` };
    else if (vr >= Math.ceil(n / 2)) weak = { cat: 'gpu', t: `Ekran kartı belleği: ${c.vram} GB VRAM`, d: `Seçtiğin ${n} oyunun ${vr} tanesinde bu çözünürlük ve ayarda VRAM yetmiyor; FPS düşer, dokular geç yüklenir.` };
    else weak = { cat: 'gpu', t: `Ekran kartı: ${c.name}`, d: `Seçtiğin ${n} oyunun ${lim.gpu} tanesinde FPS'i ekran kartı belirliyor. Oyun bilgisayarında olması gereken budur; daha yüksek FPS için kartı yükselt ya da ayarları düşür.` };
    if (sel.ram && rk < 0.99) {
      const type = sel.mobo ? sel.mobo.ramType : sel.ram.type, want = type === 'DDR5' ? 6000 : 3600, amd = sel.cpu.socket === 'AM5';
      const t = DB.ram.filter(r => r.type === type && r.n === 2 && r.total >= Math.max(16, Math.min(32, sel.ram.total)) && r.speed >= want && (type !== 'DDR5' || (amd ? r.prof !== 'X' : r.prof !== 'E'))).sort((a, b) => a.total - b.total || a.speed - b.speed || a.cl - b.cl)[0];
      if (t) { const s = sim(S2({ ram: t })); if (s.gain > 0.02) tips.push(Object.assign({ cat: 'ram', t: `Belleği ${t.total} GB (2×${t.gb}) ${t.type}-${t.speed} CL${t.cl} yap`, d: 'Çift kanal ve doğru hız, işlemcinin hazırlayabildiği kare sayısını artırır.' }, s)); }
    }
    const cs = DB.cpu.filter(x => x.idx > sel.cpu.idx * 1.04 && (sel.mobo ? evalItem('cpu', x, { mobo: sel.mobo }).st !== 'err' : x.socket === sel.cpu.socket)).map(x => Object.assign({ x }, sim(S2({ cpu: x })))).filter(o => o.gain > 0.03);
    if (cs.length) {
      const mx = Math.max(...cs.map(o => o.gain)), p = cs.filter(o => o.gain >= mx * 0.9).sort((a, b) => a.x.idx - b.x.idx)[0];
      tips.push({ cat: 'cpu', t: `İşlemciyi ${p.x.name} yap`, d: sel.mobo ? `${sel.mobo.name} anakartına doğrudan takılır${sel.mobo.cs.sup[p.x.gen] === 'bios' ? ' (BIOS güncellemesi gerekebilir)' : ''}.` : 'Aynı sokete takılır.', gain: p.gain, ex: p.ex });
    } else if (lim.cpu > 0) {
      const x = DB.cpu.find(z => z.name === 'Ryzen 7 9800X3D');
      if (x.idx > sel.cpu.idx * 1.1) { const s = sim(S2({ cpu: x, mobo: null, ram: null })); if (s.gain > 0.03) tips.push(Object.assign({ cat: 'cpu', t: 'Platformu AM5 + Ryzen 7 9800X3D yap', d: 'Bu anakarta takılabilen daha hızlı işlemci kalmadı. Daha fazlası için anakart ve DDR5 bellek de değişir.' }, s)); }
    }
    const note = x => { const p = power(S2({ gpu: x.variants[0] })), a = []; if (sel.psu && sel.psu.watt < p.rec) a.push(`güç kaynağını en az ${p.rec} W yapman gerekir`); if (sel.case && !x.variants.some(v => v.len <= sel.case.gpuMax)) a.push('bu kasaya sığan modeli yok'); return a.length ? ' Dikkat: ' + a.join(', ') + '.' : ''; };
    const gs = DB.chip.filter(x => x.year >= 2025 && x.vram >= c.vram && x.f[res] >= c.f[res] * 1.15).map(x => Object.assign({ x }, sim(S2({ gpu: x.variants[0] })))).filter(o => o.gain > 0.08).sort((a, b) => a.x.f[res] - b.x.f[res]);
    if (gs.length) {
      const mx = Math.max(...gs.map(o => o.gain)), step = gs.find(o => o.gain >= 0.25) || gs[0], top = gs.filter(o => o.gain >= mx * 0.92)[0];
      tips.push({ cat: 'gpu', t: `Ekran kartını ${step.x.name} yap`, d: 'Bir üst basamak.' + note(step.x), gain: step.gain, ex: step.ex });
      if (top.x !== step.x && top.gain > step.gain * 1.3) tips.push({ cat: 'gpu', t: `En yükseği için ${top.x.name}`, d: 'Bu işlemciyle kazanç veren en üst kart; daha güçlüsü işlemciye takılır.' + note(top.x), gain: top.gain, ex: top.ex });
    }
    tips.sort((a, b) => (a.cat === weak.cat ? 0 : 1) - (b.cat === weak.cat ? 0 : 1));
    const set = [], ps = (t, d, o) => { const s = sim(sel, O2(o)); if (s.gain > 0.04) set.push(Object.assign({ t, d }, s)); };
    if (opt.rt) ps('Işın izlemeyi kapat', 'Yansımalar ve gölgeler klasik yönteme döner.', { rt: false });
    if (opt.up === 'off') ps(`Ölçeklemeyi Kalite moduna al (${c.up})`, 'Görüntü farkı çoğu oyunda zor seçilir.', { up: 'quality' });
    if (opt.preset === 'ultra') ps('Grafik ayarını Ultra yerine Yüksek yap', 'Görsel fark küçüktür.', { preset: 'high' });
    if (res !== 1080) ps(`Çözünürlüğü ${res === 2160 ? '1440p' : '1080p'} yap`, 'Görüntü netliği azalır.', { res: res === 2160 ? 1440 : 1080 });
    return { weak, tips, set, n, lim, gm: base.gm };
  }
  g.KS = { DB, issues, evalItem, power, fps, bottleneck, advise, PRESET, slug };
})(typeof window !== 'undefined' ? window : globalThis);
