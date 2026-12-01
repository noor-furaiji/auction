// Renders the buyer catalog into #app from a data object:
// { date:'2026-12-02', eur:1428.8, usd:1380, phone:'821051899201', cars:[{gi,lot,lane,b,m,y,km,gear,fu,col,h,gr,acc,krw,soh}] }
window.renderCatalog = function (D, root) {
  root = root || document.getElementById('app');
  const STEP = 60, GROUPS = ['German', 'Kia', 'Hyundai', 'Other brands'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => Math.round(n).toLocaleString('en-US');
  const cars = D.cars || [];
  cars.forEach(c => c.t = (c.lot + ' ' + c.b + ' ' + c.m).toLowerCase());
  const key = 'ac-sel-' + D.date;
  let cur = (D.eur ? 'EUR' : 'USD'), grp = -1, shown = STEP, list = [];
  const sel = new Set();
  try { JSON.parse(localStorage.getItem(key) || '[]').forEach(x => sel.add(x)); cur = localStorage.getItem('ac-cur') || cur; } catch (e) { }
  if (!D[cur.toLowerCase()]) cur = D.eur ? 'EUR' : 'USD';
  const save = () => { try { localStorage.setItem(key, JSON.stringify([...sel])); localStorage.setItem('ac-cur', cur); } catch (e) { } };
  const conv = krw => { const r = D[cur.toLowerCase()]; return r ? krw / r : 0; };
  const sym = () => cur === 'EUR' ? '€' : '$';
  const dt = D.date ? new Date(D.date + 'T00:00:00') : null;
  const dstr = dt ? dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const tomorrow = dt && (dt - new Date(new Date().toDateString())) === 864e5;
  const rates = [D.eur ? `1 EUR = ${D.eur.toLocaleString('en-US', { minimumFractionDigits: 2 })} KRW` : '', D.usd ? `1 USD = ${D.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })} KRW` : ''].filter(Boolean);
  const phoneTxt = D.phone ? '+' + D.phone.replace(/^(\d{2})(\d{2})(\d{4})(\d{4})$/, '$1 $2-$3-$4') : '';

  const years = [...new Set(cars.map(c => c.y).filter(Boolean))].sort((a, b) => b - a);
  const uniq = k => [...new Set(cars.map(c => c[k]).filter(Boolean))].sort();
  const opt = (k, label) => uniq(k).length > 1 ? `<label>${label}<select data-r="${k}"><option value="">Any</option>${uniq(k).map(v => `<option>${esc(v)}</option>`).join('')}</select></label>` : '';
  const base = m => { const t = m.replace(/^((The|All|New)\s+)+/, '').split(' '); const two = ['Series', 'Rover', 'Starex', 'Fe', 'Carnival', 'II', 'Sport', 'Cab', 'Turismo', 'Class', 'Tourer', 'Cooper'];
    return (t[1] && (two.includes(t[1]) || ['Grand', 'Range', 'Santa', 'Model', 'Discovery'].includes(t[0]))) ? t[0] + ' ' + t[1] : t[0]; };
  cars.forEach(c => c.bm = base(c.m));
  root.innerHTML = `
<header class="top"><div class="wrap">
  <div class="brand">AutoMatch <span>Korea</span></div>
  <h1>Auction catalog${dstr ? ': ' + (tomorrow ? '<em>tomorrow</em>, ' : '') + esc(dstr) : ''}</h1>
  <div class="meta"><span><b>${nf(cars.length)}</b> cars · Korea used-car auction</span>
    ${rates.map(r => `<span class="pill">${esc(r)}</span>`).join('')}
    ${D.eur && D.usd ? `<span class="cur" role="group" aria-label="Currency"><button type="button" data-c="EUR">€ EUR</button><button type="button" data-c="USD">$ USD</button></span>` : ''}
  </div>
  <p class="hint">Prices are starting (opening) bids. Tap <b>Select</b> on the cars you want us to bid on, then send your list on WhatsApp.</p>
</div></header>
<div class="bar"><div class="wrap">
  <div class="tabs" data-r="tabs"></div>
  <div class="f">
    <input class="q" data-r="q" type="search" placeholder="Search model or lot no. (e.g. Sorento, E-Class, 3049)" aria-label="Search">
    <select data-r="brand" aria-label="Brand"></select>
    <select data-r="model" aria-label="Model"></select>
    <select data-r="sort" aria-label="Sort"><option value="">Sort: default</option><option value="pa">Price: low → high</option><option value="pd">Price: high → low</option><option value="yd">Year: newest</option><option value="ya">Year: oldest</option><option value="ka">Mileage: lowest</option><option value="ga">Grade: best</option></select>
    <button class="morebtn" data-r="mf" type="button" aria-expanded="false">More filters</button>
  </div>
  <div class="mf" data-r="mfp" hidden>
    <label>Year from<select data-r="y1"><option value="0">Any</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label>
    <label>Year to<select data-r="y2"><option value="0">Any</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label>
    <label><span>Price min (<b data-r="s1">€</b>)</span><input data-r="p1" type="number" inputmode="numeric" min="0" step="500" placeholder="0"></label>
    <label><span>Price max (<b data-r="s2">€</b>)</span><input data-r="p2" type="number" inputmode="numeric" min="0" step="500" placeholder="Any"></label>
    <label>Max mileage<select data-r="km"><option value="0">Any</option>${[30000, 50000, 80000, 100000, 150000, 200000].map(k => `<option value="${k}">Up to ${nf(k)} km</option>`).join('')}</select></label>
    ${opt('fu', 'Fuel')}${opt('gear', 'Gearbox')}${opt('acc', 'Accident')}
    <label>Grade (exterior)<select data-r="gr"><option value="">Any</option><option value="A">A only</option><option value="AB">A or B</option><option value="ABC">A, B or C</option></select></label>
    ${opt('h', 'History')}${opt('col', 'Color')}${opt('lane', 'Lane')}
    <label class="ck"><input data-r="hp" type="checkbox"> Only cars with a price</label>
  </div>
</div></div>
<div class="wrap">
  <div class="count"><span><b data-r="n"></b> cars shown</span><button class="link" data-r="reset" type="button">Clear filters</button></div>
  <div class="grid" data-r="grid"></div>
  <button class="more" data-r="more" type="button" hidden>Show more</button>
  <footer class="ft"><b>AutoMatch Korea</b>${phoneTxt ? ' · WhatsApp <b>' + esc(phoneTxt) + '</b>' : ''} · automatchkorea.com</footer>
</div>
<div class="tray" data-r="tray"><p><b data-r="sn">0</b> selected · <span data-r="sl"></span></p>
  <button data-r="clr" type="button">Clear</button><button data-r="copy" type="button">Copy list</button>
  ${D.phone ? `<a data-r="wa" href="#" target="_blank" rel="noopener">Send on WhatsApp</a>` : ''}</div>`;

  const $ = n => root.querySelector(`[data-r="${n}"]`);
  const pressCur = () => root.querySelectorAll('.cur button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cur));

  function tabs() {
    const cnt = g => cars.filter(c => g < 0 || c.gi === g).length;
    $('tabs').innerHTML = [[-1, 'All'], ...GROUPS.map((g, i) => [i, g])].filter(([g]) => cnt(g))
      .map(([g, l]) => `<button type="button" data-g="${g}" aria-pressed="${g === grp}">${esc(l)}<small>${nf(cnt(g))}</small></button>`).join('');
  }
  function brands() {
    const b = $('brand'), was = b.value;
    const bs = [...new Set(cars.filter(c => grp < 0 || c.gi === grp).map(c => c.b))];
    b.innerHTML = '<option value="">All brands</option>' + bs.map(x => `<option>${esc(x)}</option>`).join('');
    if (bs.includes(was)) b.value = was;
  }
  function models() {
    const m = $('model'), was = m.value, b = $('brand').value;
    const ms = [...new Set(cars.filter(c => (grp < 0 || c.gi === grp) && (!b || c.b === b)).map(c => c.bm))].sort();
    m.innerHTML = `<option value="">${b ? 'All ' + esc(b) + ' models' : 'All models'}</option>` + ms.map(x => `<option>${esc(x)}</option>`).join('');
    if (ms.includes(was)) m.value = was;
  }
  function syms() { $('s1').textContent = sym(); $('s2').textContent = sym(); }
  const F = ['y1', 'y2', 'p1', 'p2', 'km', 'fu', 'gear', 'acc', 'gr', 'h', 'col', 'lane'];
  const val = n => $(n) ? $(n).value : '';
  function card(c) {
    const on = sel.has(c.lot), v = conv(c.krw);
    const price = c.krw ? `<div><div class="big">${sym()}${nf(v)}</div><div class="small">₩${nf(c.krw)}</div></div>` : `<div class="tba">Price TBA</div>`;
    return `<article class="car${on ? ' sel' : ''}" data-lot="${esc(c.lot)}">
<div class="row1"><div><div class="mk">${esc(c.b)}</div><div class="md">${esc(c.m)}</div></div><span class="lot">#${esc(c.lot)}${c.lane ? `<i>${esc(c.lane)}</i>` : ''}</span></div>
<div class="specs"><span><b>${c.y || '–'}</b></span><span><b>${c.km ? nf(c.km) : '–'}</b> km</span>${[c.fu, c.gear, c.col].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>
<div class="tags">${c.gr ? `<span class="tag g">Grade ${esc(c.gr)}</span>` : ''}${c.acc ? `<span class="tag${c.acc === 'No accident' ? ' ok' : ''}">${esc(c.acc)}</span>` : ''}${c.h ? `<span class="tag">${esc(c.h)}</span>` : ''}${c.soh ? `<span class="tag">Battery ${esc(c.soh)}%</span>` : ''}</div>
<div class="price">${price}<button class="pick" type="button">${on ? 'Selected ✓' : 'Select'}</button></div></article>`;
  }
  function apply() {
    const q = $('q').value.trim().toLowerCase(), b = $('brand').value, md = $('model').value, s = $('sort').value;
    const y1 = +val('y1'), y2 = +val('y2'), p1 = +val('p1'), p2 = +val('p2'), km = +val('km'), gr = val('gr'), hp = $('hp').checked;
    const eq = ['fu', 'gear', 'acc', 'h', 'col', 'lane'].map(k => [k, val(k)]).filter(x => x[1]);
    list = cars.filter(c => (grp < 0 || c.gi === grp) && (!b || c.b === b) && (!md || c.bm === md) && (!q || c.t.includes(q))
      && (!y1 || c.y >= y1) && (!y2 || c.y <= y2) && (!km || (c.km && c.km <= km)) && (!gr || (c.gr && gr.includes(c.gr[0])))
      && (!(p1 || p2 || hp) || c.krw) && (!p1 || conv(c.krw) >= p1) && (!p2 || conv(c.krw) <= p2) && eq.every(([k, v]) => c[k] === v));
    const G = c => c.gr ? c.gr.charCodeAt(0) * 100 + c.gr.charCodeAt(1 % c.gr.length) : 1e9;
    if (s === 'pa') list.sort((a, c) => (a.krw || 1e15) - (c.krw || 1e15)); else if (s === 'pd') list.sort((a, c) => c.krw - a.krw);
    else if (s === 'yd') list.sort((a, c) => c.y - a.y); else if (s === 'ya') list.sort((a, c) => (a.y || 1e4) - (c.y || 1e4));
    else if (s === 'ka') list.sort((a, c) => (a.km || 1e9) - (c.km || 1e9)); else if (s === 'ga') list.sort((a, c) => G(a) - G(c));
    const act = F.filter(n => val(n) && val(n) !== '0').length + (hp ? 1 : 0);
    $('mf').textContent = act ? `More filters (${act})` : 'More filters';
    shown = STEP; render();
  }
  function render() {
    $('n').textContent = nf(list.length);
    $('grid').innerHTML = list.length ? list.slice(0, shown).map(card).join('') : '<p class="empty">No cars match these filters.</p>';
    $('more').hidden = shown >= list.length;
    $('more').textContent = `Show more (${nf(list.length - shown)} left)`;
  }
  function msg() {
    const by = new Map(cars.map(c => [c.lot, c]));
    return `Hi, I want to bid on these cars (auction ${dstr}):\n` + [...sel].map(l => { const c = by.get(l); return c ? `#${l} – ${c.b} ${c.m} ${c.y}${c.krw ? ` – start ${sym()}${nf(conv(c.krw))} (₩${nf(c.krw)})` : ''}` : '#' + l; }).join('\n');
  }
  function tray() {
    const lots = [...sel];
    $('tray').classList.toggle('on', lots.length > 0);
    $('sn').textContent = lots.length;
    $('sl').textContent = lots.slice(0, 8).map(l => '#' + l).join(', ') + (lots.length > 8 ? ' …' : '');
    if ($('wa')) $('wa').href = `https://wa.me/${D.phone}?text=${encodeURIComponent(msg())}`;
  }

  $('tabs').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; grp = +t.dataset.g; tabs(); brands(); models(); apply(); });
  $('brand').addEventListener('change', () => { models(); apply(); });
  ['model', 'sort', 'hp', ...F].forEach(n => $(n) && $(n).addEventListener('change', apply));
  ['q', 'p1', 'p2'].forEach(n => $(n).addEventListener('input', apply));
  $('mf').addEventListener('click', () => { const p = $('mfp'), o = p.hidden; p.hidden = !o; $('mf').setAttribute('aria-expanded', o); });
  $('more').addEventListener('click', () => { shown += STEP; render(); });
  $('reset').addEventListener('click', () => { ['q', 'brand', 'model', 'sort', ...F].forEach(n => { if ($(n)) $(n).value = $(n).tagName === 'SELECT' ? $(n).options[0].value : ''; }); $('hp').checked = false; grp = -1; tabs(); brands(); models(); apply(); });
  $('grid').addEventListener('click', e => { const b = e.target.closest('.pick'); if (!b) return; const a = b.closest('.car'), l = a.dataset.lot;
    sel.has(l) ? sel.delete(l) : sel.add(l); a.classList.toggle('sel', sel.has(l)); b.textContent = sel.has(l) ? 'Selected ✓' : 'Select'; save(); tray(); });
  $('clr').addEventListener('click', () => { sel.clear(); save(); tray(); render(); });
  $('copy').addEventListener('click', async () => { const b = $('copy'); try { await navigator.clipboard.writeText(msg()); b.textContent = 'Copied ✓'; } catch (e) { b.textContent = 'Copy blocked'; } setTimeout(() => b.textContent = 'Copy list', 1800); });
  root.querySelectorAll('.cur button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.c; pressCur(); save(); syms(); apply(); tray(); }));

  pressCur(); tabs(); brands(); models(); syms(); apply(); tray();
};
