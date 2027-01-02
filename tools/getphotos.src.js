(async () => {
  const msg = document.createElement('div');
  msg.style.cssText = 'position:fixed;z-index:2147483647;top:16px;right:16px;background:#0d2240;color:#fff;padding:14px 16px;border-radius:12px;font:14px/1.5 sans-serif';
  msg.textContent = 'Loading all photos on this page…'; document.body.appendChild(msg);
  const y0 = window.scrollY, wait = ms => new Promise(r => setTimeout(r, ms));
  for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(400, innerHeight * 0.8)) { window.scrollTo(0, y); await wait(180); }
  window.scrollTo(0, document.documentElement.scrollHeight); await wait(600);
  document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  await wait(400); window.scrollTo(0, y0); msg.remove();
  const isCar = u => u.includes('file.ahsellcar') || u.includes('IMAGE_UPLOAD') || u.includes('AU_CAR_IMG');
  const site = /kcar/i.test(location.host) ? 'kcar' : /lotte/i.test(location.host) ? 'lotte' : 'kolon';
  const L = [], seen = new Set();
  document.querySelectorAll('img').forEach(im => {
    let s = im.getAttribute('src') || im.currentSrc || '';
    if (!isCar(s)) return;
    try { const o = new URL(s, location.href).searchParams.get('url'); if (o) s = o; } catch (e) { }
    let n = im.parentElement, lot = null;
    for (let i = 0; i < 12 && n; i++, n = n.parentElement) {
      if ([...n.querySelectorAll('img')].filter(x => isCar(x.getAttribute('src') || x.currentSrc || '')).length > 1) break;
      const tx = n.innerText || '', m = tx.match(/출품\s*번호\s*(\d{3,6})/) || (site === 'lotte' ? tx.trim().match(/^(\d{4})\s/) : null);
      if (m) { lot = m[1]; break; }
    }
    if (lot && !seen.has(lot)) { seen.add(lot); L.push([lot, new URL(s, location.href).href]); }
  });
  let all = {}; const K = 'amk-photos-' + site;
  try { const o = JSON.parse(localStorage.getItem(K) || '{}'); if (o.t && Date.now() - o.t < 432e5) all = o.items || {}; } catch (e) { }
  const before = Object.keys(all).length;
  L.forEach(([l, u]) => { all[l] = u; });
  try { localStorage.setItem(K, JSON.stringify({ t: Date.now(), items: all })); } catch (e) { }
  const total = Object.keys(all).length, added = total - before;
  const t = JSON.stringify({ src: site, items: Object.entries(all) });
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;z-index:2147483647;top:16px;right:16px;background:#0d2240;color:#fff;padding:14px 16px;border-radius:12px;font:14px/1.5 sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.3);max-width:320px';
  const done = ok => {
    box.innerHTML = (L.length ? '✓ This page: ' + L.length + ' photos (' + added + ' new).<br><b>Total ' + (ok ? 'copied' : 'found') + ': ' + total + ' photos.</b><br>Go to the next page and click again, or open your builder and click <b>Paste photos</b>.' : 'No car photos found on this page.')
      + (ok || !L.length ? '' : '<br><textarea style="width:100%;height:60px;margin-top:8px;color:#000">' + t.replace(/</g, '&lt;') + '</textarea><br>Copy the text above (Ctrl+C).')
      + '<div style="margin-top:8px;display:flex;justify-content:space-between;gap:8px"><button data-clear style="background:transparent;color:#fff;border:1px solid #fff6;border-radius:8px;padding:6px 10px;cursor:pointer">Start over</button><button style="background:#e4572e;color:#fff;border:0;border-radius:8px;padding:6px 14px;cursor:pointer">OK</button></div>';
    box.querySelectorAll('button')[1].onclick = () => box.remove();
    box.querySelector('[data-clear]').onclick = () => { try { localStorage.removeItem(K); } catch (e) { } box.innerHTML = 'Cleared. Click Get photos again on page 1.'; setTimeout(() => box.remove(), 2500); };
    const ta = box.querySelector('textarea'); if (ta) { ta.focus(); ta.select(); }
  };
  document.body.appendChild(box);
  if (!total) return done(true);
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => done(true), () => done(false));
})();
