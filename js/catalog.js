// Renders the buyer catalog into #app from a data object:
// { date:'2026-12-02', eur:1428.8, usd:1311.5, phone:'821051899201', cars:[{gi,lot,lane,b,m,y,km,gear,fu,col,h,gr,acc,krw,soh}] }
// Languages: English (en) and Arabic (ar, right-to-left). Car model names stay in English.
window.renderCatalog = function (SITE, root, opts) {
  root = root || document.getElementById('app'); opts = opts || {};
  // Accept the old single-auction format too.
  if (!SITE.auctions) SITE = { eur: SITE.eur, usd: SITE.usd, phone: SITE.phone, auctions: [{ id: 'kolon', name: 'Kolon Auction', date: SITE.date, cars: SITE.cars }] };
  const todayKST = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  let aucs = SITE.auctions.filter(a => (a.cars || []).length);
  if (!opts.all) { const up = aucs.filter(a => !a.date || a.date >= todayKST); if (up.length) aucs = up; }
  aucs = aucs.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  let aid = opts.active; if (!aid) try { aid = localStorage.getItem('ac-auc'); } catch (e) { }
  const A = aucs.find(a => a.id === aid) || aucs[0];
  if (!A) { root.innerHTML = '<p style="padding:40px;text-align:center;color:#667085">No auction catalog published yet. Please check back soon.</p>'; return; }
  const D = { ...SITE, date: A.date, cars: A.cars, id: A.id, name: A.name };
  const again = () => window.renderCatalog(SITE, root, { ...opts, active: A.id });

  const L = {
    en: {
      dir: 'ltr', locale: 'en-GB', other: 'العربية', title: 'Auction catalog', tomorrow: 'tomorrow', cars: 'cars', sub: 'Korea used-car auction',
      hint: 'Prices are starting (opening) bids. Tap <b>Select</b> on the cars you like, then share your list on WhatsApp.',
      eur: '€ EUR', usd: '$ USD', search: 'Search model or lot no. (e.g. Sorento, E-Class, 3049)', allBrands: 'All brands', allModels: 'All models',
      allBrandModels: b => `All ${b} models`, sort: 'Sort: default', pa: 'Price: low → high', pd: 'Price: high → low', yd: 'Year: newest', ya: 'Year: oldest',
      ka: 'Mileage: lowest', ga: 'Grade: best', more: 'More filters', y1: 'Year from', y2: 'Year to', p1: 'Price min', p2: 'Price max', km: 'Max mileage',
      upto: n => `Up to ${n} km`, any: 'Any', fu: 'Fuel', gear: 'Gearbox', acc: 'Accident', gr: 'Grade (exterior)', gA: 'A only', gAB: 'A or B', gABC: 'A, B or C',
      h: 'History', col: 'Color', lane: 'Lane', hp: 'Only cars with a price', shown: 'cars shown', clear: 'Clear filters', showMore: n => `Show more (${n} left)`,
      none: 'No cars match these filters.', grade: 'Grade', battery: 'Battery', kmU: 'km', tba: 'Price TBA', select: 'Select', selected: 'Selected ✓',
      nSel: 'selected', clr: 'Clear', copy: 'Copy list', copied: 'Copied ✓', blocked: 'Copy blocked', wa: 'Share on WhatsApp',
      msg: d => `Hi, I want to bid on these cars (${d}):`, start: 'start', groups: ['All', 'German', 'Kia', 'Hyundai', 'Other brands'],
      loc: 'Location', withPh: 'With photos', photosL: 'Photos', rp: n => `${n} replaced`, wd: n => `${n} welded`, cars2: 'cars', v: {}
    },
    ar: {
      dir: 'rtl', locale: 'ar-u-nu-latn', other: 'English', title: 'كتالوج المزاد', tomorrow: 'غداً', cars: 'سيارة', sub: 'مزاد السيارات المستعملة في كوريا',
      hint: 'الأسعار هي سعر الافتتاح في المزاد. اضغط <b>اختيار</b> على السيارات التي تعجبك، ثم شارك قائمتك عبر واتساب.',
      eur: '€ يورو', usd: '$ دولار', search: 'ابحث بالموديل أو رقم اللوت (مثال: Sorento، E-Class، 3049)', allBrands: 'كل الماركات', allModels: 'كل الموديلات',
      allBrandModels: b => `كل موديلات ${b}`, sort: 'الترتيب: الافتراضي', pa: 'السعر: من الأقل للأعلى', pd: 'السعر: من الأعلى للأقل', yd: 'السنة: الأحدث', ya: 'السنة: الأقدم',
      ka: 'الممشى: الأقل', ga: 'التقييم: الأفضل', more: 'فلاتر إضافية', y1: 'من سنة', y2: 'إلى سنة', p1: 'أقل سعر', p2: 'أعلى سعر', km: 'أقصى ممشى',
      upto: n => `حتى ${n} كم`, any: 'الكل', fu: 'الوقود', gear: 'ناقل الحركة', acc: 'الحوادث', gr: 'التقييم (الخارجي)', gA: 'A فقط', gAB: 'A أو B', gABC: 'A أو B أو C',
      h: 'الاستخدام السابق', col: 'اللون', lane: 'المسار', hp: 'السيارات التي لها سعر فقط', shown: 'سيارة معروضة', clear: 'مسح الفلاتر', showMore: n => `عرض المزيد (${n} متبقية)`,
      none: 'لا توجد سيارات مطابقة لهذه الفلاتر.', grade: 'تقييم', battery: 'البطارية', kmU: 'كم', tba: 'السعر لم يُحدد', select: 'اختيار', selected: 'تم الاختيار ✓',
      nSel: 'مختارة', clr: 'مسح', copy: 'نسخ القائمة', copied: 'تم النسخ ✓', blocked: 'النسخ غير متاح', wa: 'مشاركة عبر واتساب',
      msg: d => `مرحباً، أريد المزايدة على هذه السيارات (${d}):`, start: 'سعر البداية', groups: ['الكل', 'ألمانية', 'كيا', 'هيونداي', 'ماركات أخرى'],
      loc: 'الموقع', withPh: 'مع صور', photosL: 'الصور', rp: n => `${n} قطع مستبدلة`, wd: n => `${n} قطع ملحومة`, cars2: 'سيارة',
      v: {
        Gasoline: 'بنزين', Diesel: 'ديزل', Hybrid: 'هايبرد', LPG: 'غاز LPG', Electric: 'كهربائي', 'Bi-fuel': 'وقود مزدوج', Hydrogen: 'هيدروجين',
        Auto: 'أوتوماتيك', Manual: 'عادي', 'Semi-auto': 'نصف أوتوماتيك',
        White: 'أبيض', Other: 'أخرى', Black: 'أسود', Grey: 'رمادي', Blue: 'أزرق', Red: 'أحمر', Silver: 'فضي', Pearl: 'لؤلؤي', Brown: 'بني', Green: 'أخضر',
        Yellow: 'أصفر', Orange: 'برتقالي', 'Dark grey': 'رمادي غامق', 'Silver grey': 'رمادي فضي', Navy: 'كحلي', Beige: 'بيج', Gold: 'ذهبي', Purple: 'بنفسجي',
        'No accident': 'بدون حوادث', 'Panel replaced': 'تبديل قطع خارجية', 'Frame repair': 'إصلاح في الهيكل', 'Panel repair': 'سمكرة خارجية', Accident: 'حادث',
        Private: 'خصوصي', Rental: 'تأجير سابقاً', Commercial: 'تجاري', Government: 'حكومي', Corporate: 'شركة', 'Dealer stock': 'سيارة تاجر',
        'Total-loss history': 'سجل خسارة كلية', 'Flood history': 'سجل غرق', 'Sky blue': 'أزرق سماوي', Wine: 'خمري', 'White two-tone': 'أبيض بلونين', 'Black two-tone': 'أسود بلونين', CNG: 'غاز CNG',
        'Kolon Auction': 'مزاد كولون', 'K Car Auction': 'مزاد كي كار', Sejong: 'سيجونغ', Osan: 'أوسان', Anseong: 'أنسونغ'
      }
    }
  };
  let lang = 'en';
  try { lang = localStorage.getItem('ac-lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'); } catch (e) { }
  if (!L[lang]) lang = 'en';
  const T = L[lang], tv = x => T.v[x] || x;
  root.setAttribute('dir', T.dir); root.setAttribute('lang', lang);

  const STEP = 60, img = p => (opts.pending && opts.pending[p]) || p;
  let onlyPh = false;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => Math.round(n).toLocaleString('en-US');
  const cars = D.cars || [];
  cars.forEach(c => c.t = (c.lot + ' ' + c.b + ' ' + c.m).toLowerCase());
  const key = 'ac-sel-' + D.id + '-' + D.date;
  const aname = a => tv(a.name || '');
  const sdate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString(T.locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  let cur = (D.eur ? 'EUR' : 'USD'), grp = -1, shown = STEP, list = [];
  const sel = new Set();
  try { JSON.parse(localStorage.getItem(key) || '[]').forEach(x => sel.add(x)); cur = localStorage.getItem('ac-cur') || cur; } catch (e) { }
  if (!D[cur.toLowerCase()]) cur = D.eur ? 'EUR' : 'USD';
  const save = () => { try { localStorage.setItem(key, JSON.stringify([...sel])); localStorage.setItem('ac-cur', cur); } catch (e) { } };
  const conv = krw => { const r = D[cur.toLowerCase()]; return r ? krw / r : 0; };
  const sym = () => cur === 'EUR' ? '€' : '$';
  const dt = D.date ? new Date(D.date + 'T00:00:00') : null;
  const dstr = dt ? dt.toLocaleDateString(T.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const tomorrow = dt && (dt - new Date(new Date().toDateString())) === 864e5;
  const rates = [D.eur ? `1 EUR = ${D.eur.toLocaleString('en-US', { minimumFractionDigits: 2 })} KRW` : '', D.usd ? `1 USD = ${D.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })} KRW` : ''].filter(Boolean);
  const phoneTxt = D.phone ? '+' + D.phone.replace(/^(\d{2})(\d{2})(\d{4})(\d{4})$/, '$1 $2-$3-$4') : '';

  const years = [...new Set(cars.map(c => c.y).filter(Boolean))].sort((a, b) => b - a);
  const uniq = k => [...new Set(cars.map(c => c[k]).filter(Boolean))].sort();
  const opt = k => uniq(k).length > 1 ? `<label>${T[k]}<select data-r="${k}"><option value="">${T.any}</option>${uniq(k).map(v => `<option value="${esc(v)}">${esc(tv(v))}</option>`).join('')}</select></label>` : '';
  const base = m => { const t = m.replace(/^((The|All|New)\s+)+/, '').split(' '); const two = ['Series', 'Rover', 'Starex', 'Fe', 'Carnival', 'II', 'Sport', 'Cab', 'Turismo', 'Class', 'Tourer', 'Cooper'];
    return (t[1] && (two.includes(t[1]) || ['Grand', 'Range', 'Santa', 'Model', 'Discovery'].includes(t[0]))) ? t[0] + ' ' + t[1] : t[0]; };
  cars.forEach(c => c.bm = base(c.m));

  root.innerHTML = `
<header class="top"><div class="wrap">
  <div class="brandrow"><div class="brand" dir="ltr">AutoMatch <span>Korea</span></div><button class="langbtn" data-r="lang" type="button" lang="${lang === 'en' ? 'ar' : 'en'}">${T.other}</button></div>
  ${aucs.length > 1 ? `<div class="aucs" role="group" aria-label="Auction">${aucs.map(a => `<button type="button" data-a="${esc(a.id)}" aria-pressed="${a === A}"><b>${esc(aname(a))}</b><span>${esc(sdate(a.date))} · ${nf(a.cars.length)} ${T.cars2}</span></button>`).join('')}</div>` : ''}
  <h1>${esc(aname(A)) || T.title}${dstr ? ': ' + (tomorrow ? `<em>${T.tomorrow}</em>${lang === 'ar' ? '، ' : ', '}` : '') + esc(dstr) : ''}</h1>
  <div class="meta"><span><b>${nf(cars.length)}</b> ${T.cars} · ${T.sub}</span>
    ${rates.map(r => `<span class="pill" dir="ltr">${esc(r)}</span>`).join('')}
    ${D.eur && D.usd ? `<span class="cur" role="group" aria-label="Currency"><button type="button" data-c="EUR">${T.eur}</button><button type="button" data-c="USD">${T.usd}</button></span>` : ''}
  </div>
  <p class="hint">${T.hint}</p>
</div></header>
<div class="bar"><div class="wrap">
  <div class="tabs" data-r="tabs"></div>
  <div class="f">
    <input class="q" data-r="q" type="search" placeholder="${esc(T.search)}" aria-label="Search">
    <select data-r="brand" aria-label="Brand"></select>
    <select data-r="model" aria-label="Model"></select>
    <select data-r="sort" aria-label="Sort"><option value="">${T.sort}</option>${['pa', 'pd', 'yd', 'ya', 'ka', 'ga'].map(k => `<option value="${k}">${T[k]}</option>`).join('')}</select>
    <button class="morebtn" data-r="mf" type="button" aria-expanded="false">${T.more}</button>
  </div>
  <div class="mf" data-r="mfp" hidden>
    <label>${T.y1}<select data-r="y1"><option value="0">${T.any}</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label>
    <label>${T.y2}<select data-r="y2"><option value="0">${T.any}</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label>
    <label><span>${T.p1} (<b data-r="s1">€</b>)</span><input data-r="p1" type="number" inputmode="numeric" min="0" step="500" placeholder="0"></label>
    <label><span>${T.p2} (<b data-r="s2">€</b>)</span><input data-r="p2" type="number" inputmode="numeric" min="0" step="500" placeholder="${T.any}"></label>
    <label>${T.km}<select data-r="km"><option value="0">${T.any}</option>${[30000, 50000, 80000, 100000, 150000, 200000].map(k => `<option value="${k}">${T.upto(nf(k))}</option>`).join('')}</select></label>
    ${opt('fu')}${opt('gear')}${opt('acc')}
    <label>${T.gr}<select data-r="gr"><option value="">${T.any}</option><option value="A">${T.gA}</option><option value="AB">${T.gAB}</option><option value="ABC">${T.gABC}</option></select></label>
    ${opt('h')}${opt('col')}${opt('loc')}${opt('lane')}
    <label class="ck"><input data-r="hp" type="checkbox"> ${T.hp}</label>
  </div>
</div></div>
<div class="wrap">
  <div class="count"><span><b data-r="n"></b> ${T.shown}</span><button class="link" data-r="reset" type="button">${T.clear}</button></div>
  <div class="grid" data-r="grid"></div>
  <button class="more" data-r="more" type="button" hidden></button>
  <footer class="ft"><b>AutoMatch Korea</b>${phoneTxt ? ' · WhatsApp <b dir="ltr">' + esc(phoneTxt) + '</b>' : ''} · automatchkorea.com</footer>
</div>
<div class="viewer" data-r="viewer" hidden role="dialog" aria-modal="true">
  <div class="vbar"><span data-r="vtitle"></span><span data-r="vcount" dir="ltr"></span><button type="button" data-r="vclose" aria-label="Close">✕</button></div>
  <div class="vtrack" data-r="vtrack" dir="ltr"></div>
  <button type="button" class="vnav prev" data-r="vprev" aria-label="Previous">‹</button><button type="button" class="vnav next" data-r="vnext" aria-label="Next">›</button>
</div>
<div class="tray" data-r="tray"><p><b data-r="sn">0</b> ${T.nSel} · <span data-r="sl" dir="ltr"></span></p>
  <button data-r="clr" type="button">${T.clr}</button><button data-r="copy" type="button">${T.copy}</button>
  <a data-r="wa" href="#" target="_blank" rel="noopener">${T.wa}</a></div>`;

  const $ = n => root.querySelector(`[data-r="${n}"]`);
  const pressCur = () => root.querySelectorAll('.cur button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cur));

  const nPh = cars.filter(c => (c.ph || []).length).length;
  function tabs() {
    const cnt = g => cars.filter(c => g < 0 || c.gi === g).length;
    $('tabs').innerHTML = (nPh ? `<button type="button" data-ph="1" class="phchip" aria-pressed="${onlyPh}">📷 ${T.withPh}<small>${nf(nPh)}</small></button>` : '') + [-1, 0, 1, 2, 3].filter(g => cnt(g))
      .map(g => `<button type="button" data-g="${g}" aria-pressed="${g === grp}">${esc(T.groups[g + 1])}<small>${nf(cnt(g))}</small></button>`).join('')
;
  }
  function brands() {
    const b = $('brand'), was = b.value;
    const bs = [...new Set(cars.filter(c => grp < 0 || c.gi === grp).map(c => c.b))];
    b.innerHTML = `<option value="">${T.allBrands}</option>` + bs.map(x => `<option>${esc(x)}</option>`).join('');
    if (bs.includes(was)) b.value = was;
  }
  function models() {
    const m = $('model'), was = m.value, b = $('brand').value;
    const ms = [...new Set(cars.filter(c => (grp < 0 || c.gi === grp) && (!b || c.b === b)).map(c => c.bm))].sort();
    m.innerHTML = `<option value="">${b ? esc(T.allBrandModels(b)) : T.allModels}</option>` + ms.map(x => `<option>${esc(x)}</option>`).join('');
    if (ms.includes(was)) m.value = was;
  }
  function syms() { $('s1').textContent = sym(); $('s2').textContent = sym(); }
  const F = ['y1', 'y2', 'p1', 'p2', 'km', 'fu', 'gear', 'acc', 'gr', 'h', 'col', 'loc', 'lane'];
  const val = n => $(n) ? $(n).value : '';
  function card(c) {
    const on = sel.has(c.lot), v = conv(c.krw);
    const price = c.krw ? `<div dir="ltr"><div class="big">${sym()}${nf(v)}</div><div class="small">₩${nf(c.krw)}</div></div>` : `<div class="tba">${T.tba}</div>`;
    const ph = c.ph || [];
    return `<article class="car${on ? ' sel' : ''}${ph.length ? ' hasph' : ''}" data-lot="${esc(c.lot)}">
${ph.length ? `<button type="button" class="cph" data-ph="1" aria-label="${T.photosL} (${ph.length})"><img src="${esc(img(ph[0]))}" alt="" loading="lazy" referrerpolicy="no-referrer">${ph.length > 1 ? `<span class="badge">📷 ${ph.length}</span>` : ''}</button>` : ''}
<div class="row1"><div dir="ltr" class="nm"><div class="mk">${esc(c.b)}</div><div class="md">${esc(c.m)}</div></div><span class="lot" dir="ltr">#${esc(c.lot)}${c.lane ? `<i>${esc(c.lane)}</i>` : ''}</span></div>
<div class="specs"><span><b>${c.y || '–'}</b></span><span><b dir="ltr">${c.km ? nf(c.km) : '–'}</b> ${T.kmU}</span>${[c.fu, c.gear, c.col, c.loc].filter(Boolean).map(x => `<span>${esc(tv(x))}</span>`).join('')}</div>
<div class="tags">${c.gr ? `<span class="tag g">${T.grade} ${esc(c.gr)}</span>` : ''}${c.acc ? `<span class="tag${c.acc === 'No accident' ? ' ok' : ''}">${esc(tv(c.acc))}</span>` : ''}${c.rp || c.wd ? `<span class="tag">${[c.rp && T.rp(c.rp), c.wd && T.wd(c.wd)].filter(Boolean).join(' · ')}</span>` : ''}${(c.fl || []).map(f => `<span class="tag bad">${esc(tv(f))}</span>`).join('')}${c.h ? `<span class="tag">${esc(tv(c.h))}</span>` : ''}${c.soh ? `<span class="tag">${T.battery} ${esc(c.soh)}%</span>` : ''}</div>
<div class="price">${price}<button class="pick" type="button">${on ? T.selected : T.select}</button></div></article>`;
  }
  function apply() {
    const q = $('q').value.trim().toLowerCase(), b = $('brand').value, md = $('model').value, s = $('sort').value;
    const y1 = +val('y1'), y2 = +val('y2'), p1 = +val('p1'), p2 = +val('p2'), km = +val('km'), gr = val('gr'), hp = $('hp').checked;
    const eq = ['fu', 'gear', 'acc', 'h', 'col', 'loc', 'lane'].map(k => [k, val(k)]).filter(x => x[1]);
    list = cars.filter(c => (!onlyPh || (c.ph || []).length) && (grp < 0 || c.gi === grp) && (!b || c.b === b) && (!md || c.bm === md) && (!q || c.t.includes(q))
      && (!y1 || c.y >= y1) && (!y2 || c.y <= y2) && (!km || (c.km && c.km <= km)) && (!gr || (c.gr && gr.includes(c.gr[0])))
      && (!(p1 || p2 || hp) || c.krw) && (!p1 || conv(c.krw) >= p1) && (!p2 || conv(c.krw) <= p2) && eq.every(([k, v]) => c[k] === v));
    const G = c => c.gr ? c.gr.charCodeAt(0) * 100 + c.gr.charCodeAt(1 % c.gr.length) : 1e9;
    if (!s && nPh) list.sort((a, c) => ((c.ph || []).length ? 1 : 0) - ((a.ph || []).length ? 1 : 0));
    if (s === 'pa') list.sort((a, c) => (a.krw || 1e15) - (c.krw || 1e15)); else if (s === 'pd') list.sort((a, c) => c.krw - a.krw);
    else if (s === 'yd') list.sort((a, c) => c.y - a.y); else if (s === 'ya') list.sort((a, c) => (a.y || 1e4) - (c.y || 1e4));
    else if (s === 'ka') list.sort((a, c) => (a.km || 1e9) - (c.km || 1e9)); else if (s === 'ga') list.sort((a, c) => G(a) - G(c));
    const act = F.filter(n => val(n) && val(n) !== '0').length + (hp ? 1 : 0);
    $('mf').textContent = act ? `${T.more} (${act})` : T.more;
    shown = STEP; render();
  }
  function render() {
    $('n').textContent = nf(list.length);
    $('grid').innerHTML = list.length ? list.slice(0, shown).map(card).join('') : `<p class="empty">${T.none}</p>`;
    $('more').hidden = shown >= list.length;
    $('more').textContent = T.showMore(nf(list.length - shown));
  }
  const sorted = () => [...sel].sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0) || String(a).localeCompare(String(b)));
  function msg() {
    const by = new Map(cars.map(c => [c.lot, c]));
    return T.msg(aname(A) + ', ' + dstr) + '\n' + sorted().map(l => { const c = by.get(l); return c ? `#${l} – ${c.b} ${c.m} ${c.y}${c.krw ? ` – ${T.start} ${sym()}${nf(conv(c.krw))} (₩${nf(c.krw)})` : ''}` : '#' + l; }).join('\n');
  }
  function tray() {
    const lots = sorted();
    $('tray').classList.toggle('on', lots.length > 0);
    $('sn').textContent = lots.length;
    $('sl').textContent = lots.slice(0, 8).map(l => '#' + l).join(', ') + (lots.length > 8 ? ' …' : '');
    $('wa').href = `https://wa.me/${D.phone || ''}?text=${encodeURIComponent(msg())}`;
  }

  $('lang').addEventListener('click', () => { try { localStorage.setItem('ac-lang', lang === 'en' ? 'ar' : 'en'); } catch (e) { } again(); });
  root.querySelectorAll('.aucs button').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('ac-auc', b.dataset.a); } catch (e) { } window.renderCatalog(SITE, root, { ...opts, active: b.dataset.a }); window.scrollTo(0, 0); }));
  $('tabs').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.ph) { onlyPh = !onlyPh; tabs(); apply(); return; } grp = +t.dataset.g; tabs(); brands(); models(); apply(); });
  $('brand').addEventListener('change', () => { models(); apply(); });
  ['model', 'sort', 'hp', ...F].forEach(n => $(n) && $(n).addEventListener('change', apply));
  ['q', 'p1', 'p2'].forEach(n => $(n).addEventListener('input', apply));
  $('mf').addEventListener('click', () => { const p = $('mfp'), o = p.hidden; p.hidden = !o; $('mf').setAttribute('aria-expanded', o); });
  $('more').addEventListener('click', () => { shown += STEP; render(); });
  $('reset').addEventListener('click', () => { ['q', 'brand', 'model', 'sort', ...F].forEach(n => { if ($(n)) $(n).value = $(n).tagName === 'SELECT' ? $(n).options[0].value : ''; }); $('hp').checked = false; grp = -1; tabs(); brands(); models(); apply(); });
  let vl = [], vi = 0;
  const vgo = i => { vi = Math.max(0, Math.min(vl.length - 1, i)); $('vtrack').children[vi]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }); $('vcount').textContent = `${vi + 1} / ${vl.length}`; };
  const vclose = () => { $('viewer').hidden = true; document.body.style.overflow = ''; };
  function vopen(c) { vl = c.ph || []; if (!vl.length) return; $('vtitle').textContent = `${c.b} ${c.m} #${c.lot}`; $('vtrack').innerHTML = vl.map((p, i) => `<figure><img src="${esc(img(p))}" alt="${i + 1}" referrerpolicy="no-referrer"></figure>`).join(''); $('viewer').hidden = false; document.body.style.overflow = 'hidden'; vi = 0; $('vtrack').scrollLeft = 0; $('vcount').textContent = `1 / ${vl.length}`; $('vclose').focus(); }
  $('vtrack').addEventListener('scroll', () => { const w = $('vtrack').clientWidth; if (w) { vi = Math.round($('vtrack').scrollLeft / w); $('vcount').textContent = `${vi + 1} / ${vl.length}`; } }, { passive: true });
  $('vclose').addEventListener('click', vclose); $('vprev').addEventListener('click', () => vgo(vi - 1)); $('vnext').addEventListener('click', () => vgo(vi + 1));
  if (window.__acKey) document.removeEventListener('keydown', window.__acKey);
  window.__acKey = e => { if ($('viewer').hidden) return; if (e.key === 'Escape') vclose(); if (e.key === 'ArrowRight') vgo(vi + 1); if (e.key === 'ArrowLeft') vgo(vi - 1); };
  document.addEventListener('keydown', window.__acKey);
  $('grid').addEventListener('click', e => { const p = e.target.closest('.cph'); if (p) { vopen(cars.find(c => c.lot === p.closest('.car').dataset.lot)); return; } const b = e.target.closest('.pick'); if (!b) return; const a = b.closest('.car'), l = a.dataset.lot;
    sel.has(l) ? sel.delete(l) : sel.add(l); a.classList.toggle('sel', sel.has(l)); b.textContent = sel.has(l) ? T.selected : T.select; save(); tray(); });
  $('clr').addEventListener('click', () => { sel.clear(); save(); tray(); render(); });
  $('copy').addEventListener('click', async () => { const b = $('copy'); try { await navigator.clipboard.writeText(msg()); b.textContent = T.copied; } catch (e) { b.textContent = T.blocked; } setTimeout(() => b.textContent = T.copy, 1800); });
  root.querySelectorAll('.cur button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.c; pressCur(); save(); syms(); apply(); tray(); }));

  pressCur(); tabs(); brands(); models(); syms(); apply(); tray();
};
