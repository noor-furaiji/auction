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
  const NAMES = { kolon: 'Kolon Auction', kcar: 'K Car Auction', lotte: 'Lotte Auction' };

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
      <b>Tap to choose the file</b> or drop it here<br><small>Kolon .xlsx, K Car WEEKLY_CAR_LIST .xls or Lotte 출품_차량_리스트 .xlsx. The format is detected automatically.</small></label>
    <div class="fields">
      <label>Auction<select id="auc" class="sel"><option value="kolon">Kolon Auction</option><option value="kcar">K Car Auction</option><option value="lotte">Lotte Auction</option></select></label>
      <label>Auction date<input id="date" type="date"></label>
    </div>
    <p class="msg" id="status"></p>
  </section>
  <section class="panel">
    <h2>Photos (optional)</h2>
    <p class="msg">Name each photo with its lot number, e.g. <b>1046.jpg</b>, <b>1046-2.jpg</b>, <b>1046 (3).jpg</b>. The first photo of a lot is its cover. Photos stay with the lot when you re-upload the same auction.</p>
    <div class="btns"><button class="btn acc" id="phpaste" type="button">📷 Paste photos</button><a class="btn" href="tools/getphotos.html" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">How to get the Get photos button</a></div>
    <textarea id="phtext" hidden placeholder="Press Ctrl+V here to paste the photos copied by Get photos" style="width:100%;min-height:70px;border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit"></textarea>
    <label class="drop" id="phdrop"><input id="phfile" type="file" accept="image/*" multiple hidden><b>Or add your own photos</b> (tap or drop)</label>
    <p class="msg" id="phmsg"></p>
    <div class="phlist" id="phlist"></div>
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

  const phByLot = {}, pending = {};
  const oldPh = () => { const a = (published.auctions || []).find(x => x.id === $('auc').value && x.date === $('date').value) || (published.auctions || []).find(x => x.id === $('auc').value); const o = {}; (a ? a.cars : []).forEach(c => { if ((c.ph || []).length) o[c.lot] = c.ph; }); return o; };
  const current = () => { if (!parsed) return null; const old = oldPh(); return { id: $('auc').value, name: NAMES[$('auc').value], date: $('date').value,
    cars: parsed.cars.map(({ bi, t, bm, ph, ...c }) => { const p = phByLot[c.lot] || old[c.lot]; return p && p.length ? { ...c, ph: p } : c; }) }; };
  function site(base) {
    base = base || published;
    const cur = current(), t = todayKST();
    const auctions = (base.auctions || []).filter(a => !removed.has(a.id) && (!cur || a.id !== cur.id) && (!a.date || a.date >= t));
    if (cur) auctions.push(cur);
    else if (Object.keys(phByLot).length) {
      // no Excel loaded this time: put the pasted photos on the live auction with the same name and date
      const i = auctions.findIndex(a => a.id === $('auc').value && a.date === $('date').value);
      const j = i >= 0 ? i : auctions.findIndex(a => a.id === $('auc').value);
      if (j >= 0) auctions[j] = { ...auctions[j], cars: auctions[j].cars.map(c => { const p = phByLot[c.lot]; return p ? (p.length ? { ...c, ph: p } : (({ ph, ...r }) => r)(c)) : c; }) };
    }
    return { eur: +$('eur').value || 0, usd: +$('usd').value || 0, phone: $('phone').value.replace(/\D/g, ''), auctions };
  }
  function live() {
    const t = todayKST(), list = (published.auctions || []).filter(a => !a.date || a.date >= t);
    $('live').innerHTML = list.length ? `<p class="msg">Live now: ${list.map(a => `<span class="tag" style="display:inline-flex;gap:6px;align-items:center;margin:2px">${esc(a.name)} · ${esc(a.date)} · ${a.cars.length} cars${removed.has(a.id) ? ' <i>(will be removed)</i>' : ` <button type="button" class="link" data-rm="${esc(a.id)}" style="min-height:0">Remove</button>`}</span>`).join(' ')}</p>` : '<p class="msg">Nothing live yet.</p>';
    $('live').querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { removed.add(b.dataset.rm); live(); preview(); }));
  }
  function preview() { const s = site(); renderCatalog(s, app, { all: true, active: parsed ? $('auc').value : undefined, pending }); }
  // ---- photos by lot number ----
  function shrink(file) {
    return new Promise((ok, no) => { const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); };
      im.onerror = () => { URL.revokeObjectURL(url); no(new Error(file.name)); }; im.src = url; });
  }
  function phlist() {
    const lots = new Set(parsed ? parsed.cars.map(c => c.lot) : []), all = { ...oldPh(), ...phByLot };
    const entries = Object.entries(all).filter(([, v]) => v.length).sort((a, b) => (+a[0]) - (+b[0]));
    const miss = entries.filter(([l]) => parsed && !lots.has(l)).map(([l]) => '#' + l);
    $('phmsg').className = miss.length ? 'msg err' : 'msg';
    $('phmsg').textContent = entries.length ? `${entries.reduce((n, [, v]) => n + v.length, 0)} photos for ${entries.length} cars.` + (miss.length ? ` Not in this auction's list: ${miss.join(', ')}. Check the lot numbers.` : '') : '';
    $('phlist').innerHTML = entries.map(([l, v]) => v.map((p, i) => `<figure><img src="${esc(pending[p] || p)}" alt=""><figcaption>#${esc(l)}${v.length > 1 ? ` (${i + 1})` : ''}</figcaption><button type="button" data-l="${esc(l)}" data-i="${i}" aria-label="Remove">✕</button></figure>`).join('')).join('');
    $('phlist').querySelectorAll('button').forEach(b => b.onclick = () => { const l = b.dataset.l, arr = (phByLot[l] || oldPh()[l] || []).slice(); arr.splice(+b.dataset.i, 1); phByLot[l] = arr; phlist(); preview(); });
  }
  async function addPhotos(files) {
    const bad = []; let n = 0;
    for (const f of files) {
      const lot = (f.name.match(/^\s*#?(\d+)/) || [])[1];
      if (!lot) { bad.push(f.name); continue; }
      $('phmsg').textContent = `Preparing photo ${++n}…`;
      try { const data = await shrink(f); const path = `photos/${$('auc').value}_${$('date').value}/${lot}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
        pending[path] = data; phByLot[lot] = [...(phByLot[lot] || oldPh()[lot] || []), path]; } catch (e) { bad.push(f.name); }
    }
    phlist(); preview();
    if (bad.length) { $('phmsg').className = 'msg err'; $('phmsg').textContent += ` Skipped (name must start with the lot number): ${bad.join(', ')}`; }
  }
  function takePasted(txt) {
    let d; try { d = JSON.parse(txt); } catch (e) { return false; }
    if (!d || !Array.isArray(d.items)) return false;
    const NM = { kolon: 'Kolon', kcar: 'K Car', lotte: 'Lotte' };
    if (d.src && NAMES[d.src] && d.src !== $('auc').value) {
      if (parsed) { $('phmsg').className = 'msg err'; $('phmsg').textContent = `These photos are from ${NM[d.src]}, but the file you uploaded is ${NM[$('auc').value]}. Upload the ${NM[d.src]} file first (or reload this page).`; $('phtext').hidden = true; return true; }
      $('auc').value = d.src; const live = (published.auctions || []).find(x => x.id === d.src); if (live) $('date').value = live.date;
    }
    const lots = new Set(parsed ? parsed.cars.map(c => c.lot) : []); let n = 0;
    for (const [lot, url] of d.items) { if (!/^https:\/\//.test(url)) continue; const cur = phByLot[lot] || oldPh()[lot] || []; phByLot[lot] = [url, ...cur.filter(p => p !== url)]; n++; }
    phlist(); preview();
    $('phmsg').className = 'msg'; $('phmsg').textContent = `✓ Added ${n} photos from ${NM[d.src] || 'Kolon'} (${$('auc').value === 'kcar' ? 'K Car' : 'Kolon'} auction).` + ' Now click Publish.' + ' ' + $('phmsg').textContent.replace(/^.*?cars\.\s*/, '');
    $('phtext').hidden = true; $('phtext').value = ''; return true;
  }
  $('phpaste').addEventListener('click', async () => {
    try { const t = await navigator.clipboard.readText(); if (takePasted(t)) return; } catch (e) { }
    $('phtext').hidden = false; $('phtext').focus(); $('phmsg').className = 'msg'; $('phmsg').textContent = 'Press Ctrl+V in the box above. (Click Get photos on the Kolon page first.)';
  });
  $('phtext').addEventListener('input', () => { if (!$('phtext').value.trim()) return; if (!takePasted($('phtext').value.trim())) { $('phmsg').className = 'msg err'; $('phmsg').textContent = 'That is not a Get photos list. Click Get photos on the Kolon page, then paste again.'; } });
  $('phfile').addEventListener('change', e => { addPhotos([...e.target.files]); e.target.value = ''; });
  { const d = $('phdrop'); d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); }); d.addEventListener('dragleave', () => d.classList.remove('over'));
    d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); addPhotos([...e.dataTransfer.files]); }); }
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
      ['dlHtml', 'dlXlsx'].forEach(id => $(id).disabled = false); phlist();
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
      const ROOT = API.replace(/catalog\.json$/, '');
      const used = new Set(s.auctions.flatMap(a => a.cars.flatMap(c => c.ph || [])));
      const ups = [...used].filter(p => pending[p]); let k = 0;
      for (const p of ups) {
        m.textContent = `Uploading photos ${++k} / ${ups.length}…`;
        const r = await fetch(ROOT + p, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Add photo', content: pending[p].split(',')[1], branch: 'main' }) });
        if (r.status === 403 || r.status === 404) throw new Error(`The token can't write to “${repo}” (${r.status}).`);
        if (!r.ok && r.status !== 422) throw new Error('GitHub error ' + r.status + ' while uploading photos.');
        delete pending[p];
      }
      m.textContent = 'Publishing…';
      const put = await fetch(API, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Update catalog: ' + names, content: b64(JSON.stringify(s)), sha, branch: 'main' }) });
      if (put.status === 403 || put.status === 404) throw new Error(`The token can't write to “${repo}”. On GitHub open the token → Repository access: Only select repositories → ${repo}; Permissions: Contents → Read and write → Update token. Then try again.`);
      if (!put.ok) throw new Error('GitHub error ' + put.status + ': ' + ((await put.json().catch(() => ({}))).message || ''));
      published = s; removed = new Set(); live();
      // tidy up: delete photo folders of auctions that are no longer on the site (best effort)
      try {
        const keep = new Set([...used].filter(p => p.startsWith('photos/')).map(p => p.split('/')[1]));
        const dirs = await fetch(ROOT + 'photos?ref=main', { headers: h, cache: 'no-store' });
        if (dirs.ok) for (const d of await dirs.json()) {
          if (d.type !== 'dir' || keep.has(d.name)) continue;
          const fl = await fetch(ROOT + 'photos/' + d.name + '?ref=main', { headers: h, cache: 'no-store' });
          if (fl.ok) for (const f of await fl.json()) await fetch(ROOT + f.path, { method: 'DELETE', headers: h, body: JSON.stringify({ message: 'Remove old photo', sha: f.sha, branch: 'main' }) });
        }
        for (const dir of keep) { const fl = await fetch(ROOT + 'photos/' + dir + '?ref=main', { headers: h, cache: 'no-store' });
          if (fl.ok) for (const f of await fl.json()) if (!used.has(f.path)) await fetch(ROOT + f.path, { method: 'DELETE', headers: h, body: JSON.stringify({ message: 'Remove unused photo', sha: f.sha, branch: 'main' }) }); }
      } catch (e) { }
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
    const s = site(); s.auctions = s.auctions.filter(a => a.id === $('auc').value).map(a => ({ ...a, cars: a.cars.map(c => c.ph ? { ...c, ph: c.ph.filter(p => !pending[p]).map(p => /^https?:/.test(p) ? p : new URL(p, location.href).href) } : c) }));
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
