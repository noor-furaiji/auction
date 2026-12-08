// Admin panel (open the site with #admin). Upload an auction file, set rates, publish to GitHub.
window.startAdmin = function (published) {
  const box = document.getElementById('adm'), app = document.getElementById('app');
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayKST = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  const tomorrowKST = () => new Date(Date.now() + 33 * 36e5).toISOString().slice(0, 10);
  const host = location.hostname.endsWith('github.io') ? location.hostname.split('.')[0] : 'noor-furaiji';
  const repo = location.hostname.endsWith('github.io') ? (location.pathname.split('/')[1] || 'auction') : 'auction';
  const API = `https://api.github.com/repos/${host}/${repo}/contents/catalog.json`;
  const NAMES = { kolon: 'Kolon Auction', kcar: 'K Car Auction' };

  if (!published.auctions) published = { eur: published.eur, usd: published.usd, phone: published.phone, auctions: published.cars ? [{ id: 'kolon', name: 'Kolon Auction', date: published.date, cars: published.cars }] : [] };
  const S = (() => { try { return JSON.parse(localStorage.getItem('ac-set') || '{}'); } catch (e) { return {}; } })();
  let rows = null, parsed = null, fname = '', removed = new Set();

  box.innerHTML = `
<header class="top"><div class="wrap">
  <div class="brandrow"><div class="brand">AutoMatch <span>Korea</span> · Admin</div><a class="langbtn" href="#" style="display:inline-flex;align-items:center;text-decoration:none">Buyer view</a></div>
  <h1>Catalog builder</h1>
  <p class="hint">Upload a Kolon or K Car auction file → it's translated to English and published to this same link for buyers.</p>
</div></header>
<div class="wrap">
  <section class="panel">
    <h2>1 · Exchange rates and contact</h2>
    <div class="fields">
      <label>1 EUR = ? KRW<input id="eur" type="number" step="0.01" min="0" placeholder="e.g. 1428.80"></label>
      <label>1 USD = ? KRW<input id="usd" type="number" step="0.01" min="0" placeholder="e.g. 1311.50"></label>
      <label>WhatsApp number (optional)<input id="phone" type="tel" placeholder="Leave empty: buyer chooses who to send to"></label>
    </div>
    <p class="msg">Rates apply to every auction on the site. Leave one empty to hide that currency. With no WhatsApp number, the buyer's “Share on WhatsApp” button lets them pick any chat.</p>
  </section>
  <section class="panel">
    <h2>2 · Upload an auction file</h2>
    <label class="drop" id="drop"><input id="file" type="file" accept=".xlsx,.xls,.csv,.html" hidden>
      <b>Tap to choose the file</b> or drop it here<br><small>Kolon/Autohub .xlsx or K Car WEEKLY_CAR_LIST .xls. The format is detected automatically.</small></label>
    <div class="fields">
      <label>Auction<select id="auc" class="sel"><option value="kolon">Kolon Auction</option><option value="kcar">K Car Auction</option></select></label>
      <label>Auction date<input id="date" type="date"></label>
    </div>
    <p class="msg" id="status"></p>
  </section>
  <section class="panel" id="missP" hidden>
    <h2>Words not translated yet</h2>
    <p class="msg">Type the English for each word (or leave it). Saved on this device and used next time too.</p>
    <div class="miss" id="miss"></div>
    <div class="btns"><button class="btn main" id="retr" type="button">Save and re-translate</button></div>
  </section>
  <section class="panel">
    <h2>3 · Publish to buyers</h2>
    <div id="live"></div>
    <div class="btns">
      <button class="btn acc" id="pub" type="button">Publish to website</button>
      <button class="btn" id="dlHtml" type="button" disabled>Download buyer file (.html)</button>
      <button class="btn" id="dlXlsx" type="button" disabled>Download English Excel</button>
      <button class="btn" id="dlJson" type="button">Download catalog.json</button>
    </div>
    <p class="msg" id="pmsg"></p>
    <details><summary class="msg" style="cursor:pointer">GitHub key (needed once per device for “Publish”)</summary>
      <div class="fields" style="margin-top:10px"><label>GitHub token<input id="tok" type="text" name="ghkey-noautofill" autocomplete="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="Paste github_pat_… here" style="-webkit-text-security:disc"></label></div>
      <div class="btns" style="margin-top:8px"><button class="btn" id="ttest" type="button">Test token</button></div>
      <p class="msg" id="tmsg"></p>
      <ol class="steps"><li>GitHub → <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li>
      <li>Repository access: <b>Only select repositories → ${esc(repo)}</b>. Permissions: <b>Contents → Read and write</b>. Expiration: 1 year.</li>
      <li>Copy the token, paste it here. It stays only in this browser.</li></ol>
    </details>
  </section>
  <h2 style="margin:26px 0 0;color:var(--navy);font-size:18px">Preview: what buyers see</h2>
</div>`;

  $('eur').value = S.eur || published.eur || ''; $('usd').value = S.usd || published.usd || ''; $('phone').value = (S.phone || '').replace(/\D/g, '');
  try { $('tok').value = localStorage.getItem('ac-tok') || ''; } catch (e) { }
  $('date').value = tomorrowKST();

  const current = () => parsed && { id: $('auc').value, name: NAMES[$('auc').value], date: $('date').value, cars: parsed.cars.map(({ bi, t, bm, ...c }) => c) };
  function site(base) {
    base = base || published;
    const cur = current(), t = todayKST();
    const auctions = (base.auctions || []).filter(a => !removed.has(a.id) && (!cur || a.id !== cur.id) && (!a.date || a.date >= t));
    if (cur) auctions.push(cur);
    return { eur: +$('eur').value || 0, usd: +$('usd').value || 0, phone: $('phone').value.replace(/\D/g, ''), auctions };
  }
  function live() {
    const t = todayKST(), list = (published.auctions || []).filter(a => !a.date || a.date >= t);
    $('live').innerHTML = list.length ? `<p class="msg">Live now: ${list.map(a => `<span class="tag" style="display:inline-flex;gap:6px;align-items:center;margin:2px">${esc(a.name)} · ${esc(a.date)} · ${a.cars.length} cars${removed.has(a.id) ? ' <i>(will be removed)</i>' : ` <button type="button" class="link" data-rm="${esc(a.id)}" style="min-height:0">Remove</button>`}</span>`).join(' ')}</p>` : '<p class="msg">Nothing live yet.</p>';
    $('live').querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { removed.add(b.dataset.rm); live(); preview(); }));
  }
  function preview() { const s = site(); renderCatalog(s, app, { all: true, active: parsed ? $('auc').value : undefined }); }
  function saveSet() { try { localStorage.setItem('ac-set', JSON.stringify({ eur: +$('eur').value || 0, usd: +$('usd').value || 0, phone: $('phone').value })); { const v = $('tok').value.replace(/\s+/g, ''); if (goodTok(v)) localStorage.setItem('ac-tok', v); } } catch (e) { } }
  ['eur', 'usd', 'phone', 'date', 'auc'].forEach(id => $(id).addEventListener('change', () => { saveSet(); preview(); }));
  $('tok').addEventListener('change', saveSet);
  const goodTok = v => /^(github_pat_|ghp_)/.test(v);

  function run() {
    try {
      parsed = AC.parseRows(rows);
      $('auc').value = parsed.source;
      if (parsed.date) $('date').value = parsed.date;
      const n = parsed.cars.length, np = parsed.cars.filter(c => !c.krw).length;
      $('status').className = 'msg';
      $('status').textContent = `✓ ${fname}: ${parsed.name} detected · ${n.toLocaleString()} cars translated · ${np} without a starting price${parsed.missing.length ? ` · ${parsed.missing.length} words need a translation (below)` : ''}`;
      $('missP').hidden = !parsed.missing.length;
      $('miss').innerHTML = parsed.missing.map(w => `<label><span>${esc(w)}</span><input data-w="${esc(w)}" placeholder="English"></label>`).join('');
      ['dlHtml', 'dlXlsx'].forEach(id => $(id).disabled = false);
      preview();
    } catch (e) { $('status').className = 'msg err'; $('status').textContent = '✗ ' + e.message; }
  }
  function load(f) {
    fname = f.name; $('status').className = 'msg'; $('status').textContent = 'Reading…';
    const r = new FileReader();
    r.onload = () => {
      try {
        const bytes = new Uint8Array(r.result), head = new TextDecoder().decode(bytes.slice(0, 2000)).toLowerCase();
        if (head.includes('<html') || head.includes('<table')) rows = AC.htmlRows(new TextDecoder('utf-8').decode(bytes));
        else { const wb = XLSX.read(bytes, { type: 'array', cellDates: true }); rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true }); }
        run();
      } catch (e) { $('status').className = 'msg err'; $('status').textContent = '✗ Could not read this file: ' + e.message; }
    };
    r.readAsArrayBuffer(f);
  }
  $('file').addEventListener('change', e => e.target.files[0] && load(e.target.files[0]));
  const dz = $('drop');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); e.dataTransfer.files[0] && load(e.dataTransfer.files[0]); });
  $('retr').addEventListener('click', () => {
    let d = {}; try { d = JSON.parse(localStorage.getItem('ac-dict') || '{}'); } catch (e) { }
    document.querySelectorAll('#miss input').forEach(i => { if (i.value.trim()) d[i.dataset.w] = i.value.trim(); });
    try { localStorage.setItem('ac-dict', JSON.stringify(d)); } catch (e) { }
    run();
  });

  // ---- Token check: says exactly what is wrong ----
  async function checkToken(tok) {
    if (!tok) return [false, 'No token pasted yet.'];
    if (!/^(github_pat_|ghp_)/.test(tok)) return [false, 'This doesn\'t look like a GitHub token. It should start with github_pat_ (or ghp_). Copy it again from GitHub.'];
    const h = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' };
    let r;
    try { r = await fetch('https://api.github.com/user', { headers: h, cache: 'no-store' }); } catch (e) { return [false, 'Could not reach GitHub. Check your internet connection.']; }
    if (r.status === 401) return [false, 'GitHub says this token is not valid (wrong, deleted or expired). Make a new one and paste the whole thing.'];
    if (!r.ok) return [false, 'GitHub answered ' + r.status + '. Try again in a minute.'];
    const who = (await r.json()).login;
    if (who && who.toLowerCase() !== host.toLowerCase()) return [false, `This token belongs to “${who}”, but the site is on “${host}”. Make the token while logged in as ${host}.`];
    const rr = await fetch(`https://api.github.com/repos/${host}/${repo}`, { headers: h, cache: 'no-store' });
    if (!rr.ok) return [false, `Token is valid, but it can't see the “${repo}” repo. When making the token choose Repository access → Only select repositories → ${repo}.`];
    const p = (await rr.json()).permissions || {};
    if (!p.push) return [false, `Token can see “${repo}” but can't change it. Edit the token on GitHub → Permissions → Contents → Read and write → Update.`];
    return [true, `✓ Token works (${who}). Publishing is ready.`];
  }
  $('ttest').addEventListener('click', async () => { const t = $('tok').value.replace(/\s+/g, ''); $('tmsg').className = 'msg'; $('tmsg').textContent = 'Checking…'; const [ok, m] = await checkToken(t); $('tmsg').className = ok ? 'msg' : 'msg err'; $('tmsg').textContent = m; if (ok) saveSet(); });

  // ---- Publish straight to GitHub ----
  const b64 = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  $('pub').addEventListener('click', async () => {
    let tok = $('tok').value.replace(/\s+/g, ''); const m = $('pmsg');
    if (!goodTok(tok)) { try { const saved = localStorage.getItem('ac-tok') || ''; if (goodTok(saved)) { tok = saved; $('tok').value = saved; } } catch (e) { } }
    if (!tok) { m.className = 'msg err'; m.textContent = 'Add your GitHub token first (open “GitHub key” below), or use Download catalog.json and upload it on GitHub.'; $('tok').closest('details').open = true; return; }
    if (!(+$('eur').value) && !(+$('usd').value)) { m.className = 'msg err'; m.textContent = '✗ Add at least one exchange rate (EUR or USD) in section 1 first.'; $('eur').focus(); return; }
    saveSet(); $('pub').disabled = true; m.className = 'msg'; m.textContent = 'Checking token…';
    const [ok, why] = await checkToken(tok);
    if (!ok) { m.className = 'msg err'; m.textContent = '✗ ' + why; $('pub').disabled = false; $('tok').closest('details').open = true; return; }
    m.textContent = 'Publishing…';
    const h = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' };
    try {
      let sha, base = published;
      const meta = await fetch(API + '?ref=main', { headers: h, cache: 'no-store' });
      if (meta.ok) {
        sha = (await meta.json()).sha;
        const raw = await fetch(API + '?ref=main', { headers: { ...h, Accept: 'application/vnd.github.raw+json' }, cache: 'no-store' });
        if (raw.ok) { try { base = JSON.parse(await raw.text()); if (!base.auctions) base = { auctions: base.cars ? [{ id: 'kolon', name: 'Kolon Auction', date: base.date, cars: base.cars }] : [] }; } catch (e) { } }
      } else if (meta.status === 401) throw new Error('GitHub says this token is wrong or expired (401). Paste the full token again, starting with github_pat_.');
      else if (meta.status === 403 || meta.status === 404) throw new Error(`This token can't reach the ${repo} repo (${meta.status}). Make a token with Repository access → ${repo} and Contents → Read and write.`);
      const s = site(base), names = s.auctions.map(a => `${a.name} ${a.date}`).join(', ') || 'empty';
      const put = await fetch(API, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Update catalog: ' + names, content: b64(JSON.stringify(s)), sha, branch: 'main' }) });
      if (put.status === 403 || put.status === 404) throw new Error(`The token can't write to “${repo}”. On GitHub open the token → Repository access: Only select repositories → ${repo}; Permissions: Contents → Read and write → Update token. Then try again.`);
      if (!put.ok) throw new Error('GitHub error ' + put.status + ': ' + ((await put.json().catch(() => ({}))).message || ''));
      published = s; removed = new Set(); live();
      m.className = 'msg'; m.textContent = `✓ Published (${names}). Buyers see it at ${location.origin + location.pathname} in about 1 minute.`;
    } catch (e) { m.className = 'msg err'; m.textContent = '✗ ' + e.message; }
    $('pub').disabled = false;
  });

  // ---- Downloads ----
  function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  const stamp = () => `${$('auc').value}_${$('date').value || 'catalog'}`;
  $('dlJson').addEventListener('click', () => download('catalog.json', new Blob([JSON.stringify(site())], { type: 'application/json' })));
  $('dlHtml').addEventListener('click', async () => {
    const [css, js] = await Promise.all(['css/style.css', 'js/catalog.js'].map(u => fetch(u).then(r => r.text())));
    const s = site(); s.auctions = s.auctions.filter(a => a.id === $('auc').value);
    const json = JSON.stringify(s).replace(/</g, '\\u003c');
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(NAMES[$('auc').value])} ${esc($('date').value)} · AutoMatch Korea</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div id="app"></div>
<script>${js.replace(/<\/script/gi, '<\\/script')}<\/script>
<script>renderCatalog(${json}, null, {all:true});<\/script></body></html>`;
    download(`AutoMatch_${stamp()}.html`, new Blob([html], { type: 'text/html' }));
  });
  $('dlXlsx').addEventListener('click', () => {
    const s = site(), cur = current(), G = AC.GROUPS;
    const out = cur.cars.map(c => {
      const o = { 'Group': G[c.gi], 'Lot No.': c.lot, 'Lane': c.lane, 'Location': c.loc || '', 'Brand': c.b, 'Model': c.m, 'Year': c.y || '', 'First Reg.': c.reg,
        'Mileage (km)': c.km || '', 'Gearbox': c.gear, 'Fuel': c.fu, 'Color': c.col, 'History': c.h, 'Grade': c.gr, 'Accident': c.acc,
        'Parts replaced': c.rp ?? '', 'Parts welded': c.wd ?? '', 'Warnings': (c.fl || []).join(', '), 'Start Price (KRW)': c.krw || 'TBA' };
      if (s.eur) o['Start Price (EUR)'] = c.krw ? Math.round(c.krw / s.eur) : 'TBA';
      if (s.usd) o['Start Price (USD)'] = c.krw ? Math.round(c.krw / s.usd) : 'TBA';
      if (c.soh) o['Battery SOH %'] = c.soh;
      return o;
    });
    const ws = XLSX.utils.aoa_to_sheet([[`AutoMatch Korea · ${cur.name} ${cur.date}` + (s.eur ? ` · 1 EUR = ${s.eur} KRW` : '') + (s.usd ? ` · 1 USD = ${s.usd} KRW` : '')], []]);
    XLSX.utils.sheet_add_json(ws, out, { origin: 'A3' });
    ws['!cols'] = [12, 8, 6, 10, 16, 50, 6, 10, 12, 9, 10, 9, 12, 7, 15, 9, 9, 18, 16, 16, 16, 12].map(w => ({ wch: w }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Catalog');
    XLSX.writeFile(wb, `AutoMatch_${stamp()}.xlsx`);
  });

  live(); preview();
};
