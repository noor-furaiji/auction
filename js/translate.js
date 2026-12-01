// Turns a Korean auction Excel sheet into English catalog records.
(function () {
  const SUB = DICT.SUB.slice().sort((a, b) => b[0].length - a[0].length);
  const ORD = { 1: '1st', 2: '2nd', 3: '3rd' };
  const HANGUL = /[가-힣]/;
  const VAL = {
    gear: { '오토': 'Auto', '수동': 'Manual', '세미오토': 'Semi-auto', 'CVT': 'CVT' },
    color: { '흰색': 'White', '기타': 'Other', '검정': 'Black', '회색': 'Grey', '파랑': 'Blue', '빨강': 'Red', '은색': 'Silver', '진주': 'Pearl', '갈색': 'Brown', '녹색': 'Green', '노랑': 'Yellow', '주황': 'Orange', '쥐색': 'Dark grey', '은회색': 'Silver grey', '청색': 'Blue', '남색': 'Navy', '베이지': 'Beige', '금색': 'Gold', '자주': 'Purple' },
    fuel: { '가솔린': 'Gasoline', '휘발유': 'Gasoline', '디젤': 'Diesel', '경유': 'Diesel', '하이브리드': 'Hybrid', 'LPG': 'LPG', '전기': 'Electric', '겸용': 'Bi-fuel', '수소': 'Hydrogen' },
    hist: { '자가용': 'Private', '렌터카': 'Rental', '영업용': 'Commercial', '관용': 'Government', '법인': 'Corporate' },
    acc: { '골격판금': 'Frame repair', '무사고': 'No accident', '단순교환': 'Panel replaced', '단순판금': 'Panel repair', '사고': 'Accident' }
  };
  const GERMAN = ['Mercedes-Benz', 'BMW', 'Audi', 'Volkswagen', 'Porsche'];

  // Column names as they appear in the auction export (several spellings allowed).
  const COLS = {
    name: ['차량명', '차명', '모델명'], lot: ['출품번호', '출품번호(경매번호)', '경매번호'], lane: ['경매레인', '레인'],
    year: ['연식', '년식'], reg: ['최초등록일', '최초등록'], km: ['주행거리', '주행거리(km)'], gear: ['변속기', '미션'],
    color: ['색상'], fuel: ['연료'], hist: ['차량경력', '용도'], grade: ['평가등급', '평가점', '등급'],
    acc: ["사고'A' 상세", '사고상세', '사고유무', '사고'], price: ['시작가(만원)', '시작가', '출발가(만원)', '출발가'], soh: ['SOH']
  };

  function custom() { try { return JSON.parse(localStorage.getItem('ac-dict') || '{}'); } catch (e) { return {}; } }

  function gen(_, n, rest) { n = +n; return ' (' + (ORD[n] || n + 'th') + ' Gen' + (rest || '') + ')'; }

  function token(t, extra, missing) {
    if (extra[t]) return extra[t];
    if (DICT.WORD[t]) return DICT.WORD[t];
    if (!HANGUL.test(t)) return t;
    let s = t;
    s = s.replace(/\((\d+)세대([^)]*)\)/g, gen).replace(/^(\d+)세대/, '$1th Gen')
      .replace(/(\d+)인승/g, '$1-seater').replace(/(\d+(?:\.\d+)?)톤/g, '$1t').replace(/(\d+)년/g, "'$1");
    for (const k in extra) if (k.length > 1) s = s.split(k).join(extra[k]);
    for (const [k, v] of SUB) s = s.split(k).join(v);
    s = s.replace(/([a-z])([A-Z0-9(])/g, '$1 $2').replace(/([A-Za-z])\(/g, '$1 (').replace('F/L', ' F/L');
    const left = s.match(/[가-힣]+/g);
    if (left) left.forEach(w => missing.add(w));
    return s.trim();
  }

  function translateName(name, missing) {
    const extra = custom();
    const parts = String(name || '').trim().split(/\s+/);
    const b0 = parts.shift() || '';
    const brand = extra[b0] || DICT.BRAND[b0] || token(b0, extra, missing);
    let model = parts.map(p => token(p, extra, missing)).join(' ').replace(/\s+/g, ' ')
      .replace('The New New', 'The New').replace('All New New', 'All New')
      .replace(/(\w)\((\d+(?:st|nd|rd|th) Gen)/g, '$1 ($2');
    return { brand, model };
  }

  function findCol(header, keys) {
    const norm = header.map(h => String(h ?? '').replace(/\s/g, ''));
    for (const k of keys) { const i = norm.indexOf(k.replace(/\s/g, '')); if (i >= 0) return i; }
    return -1;
  }

  function toDate(v) {
    if (v instanceof Date) return v.toISOString().slice(0, 7);
    if (typeof v === 'number' && v > 20000) { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 7); }
    return v ? String(v).slice(0, 7) : '';
  }

  // rows: array of arrays (first non-empty row containing 차량명 is the header)
  function parseRows(rows) {
    let h = rows.findIndex(r => r && r.some(c => COLS.name.includes(String(c ?? '').trim())));
    if (h < 0) throw new Error('Could not find the 차량명 (car name) column in this file.');
    const header = rows[h], ix = {};
    for (const k in COLS) ix[k] = findCol(header, COLS[k]);
    const missing = new Set(), cars = [];
    const get = (r, k) => ix[k] >= 0 ? r[ix[k]] : null;
    for (const r of rows.slice(h + 1)) {
      if (!r || !get(r, 'name')) continue;
      const { brand, model } = translateName(get(r, 'name'), missing);
      const gi = GERMAN.includes(brand) ? 0 : brand === 'Kia' ? 1 : brand === 'Hyundai' ? 2 : 3;
      const p = parseFloat(String(get(r, 'price') ?? '').replace(/,/g, ''));
      const priceCol = ix.price >= 0 ? String(header[ix.price]) : '';
      const krw = p > 0 ? Math.round(priceCol.includes('만원') || p < 100000 ? p * 10000 : p) : 0;
      const yr = parseInt(get(r, 'year')) || 0;
      const v = (k, m) => { const x = String(get(r, k) ?? '').trim(); return VAL[m][x] || x; };
      cars.push({
        gi, bi: GERMAN.indexOf(brand), lot: String(get(r, 'lot') ?? '').replace(/\.0$/, ''),
        lane: String(get(r, 'lane') ?? '').replace(/\s*레인/, ''), b: brand, m: model, y: yr,
        reg: toDate(get(r, 'reg')), km: parseInt(String(get(r, 'km') ?? '').replace(/,/g, '')) || 0,
        gear: v('gear', 'gear'), fu: v('fuel', 'fuel'), col: v('color', 'color'), h: v('hist', 'hist'),
        gr: String(get(r, 'grade') ?? '').trim(), acc: v('acc', 'acc'), krw, soh: parseFloat(get(r, 'soh')) || 0
      });
    }
    cars.sort((a, c) => a.gi - c.gi || (a.gi === 3 ? a.b.localeCompare(c.b) : 0) || a.bi - c.bi || a.m.localeCompare(c.m) || c.y - a.y);
    return { cars, missing: [...missing].sort() };
  }

  window.AC = { parseRows, translateName, GROUPS: ['German', 'Kia', 'Hyundai', 'Other brands'] };
})();
