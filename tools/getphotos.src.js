(() => {
  const L = [], seen = new Set();
  document.querySelectorAll('img').forEach(im => {
    let s = im.getAttribute('src') || im.currentSrc || '';
    if (!s.includes('file.ahsellcar')) return;
    try { const o = new URL(s, location.href).searchParams.get('url'); if (o) s = o; } catch (e) { }
    let n = im.parentElement, lot = null;
    for (let i = 0; i < 12 && n; i++, n = n.parentElement) {
      if (n.querySelectorAll('img[src*="file.ahsellcar"]').length > 1) break;
      const m = (n.innerText || '').match(/출품\s*번호\s*(\d{3,6})/);
      if (m) { lot = m[1]; break; }
    }
    if (lot && !seen.has(lot)) { seen.add(lot); L.push([lot, s]); }
  });
  const t = JSON.stringify({ src: 'kolon', items: L });
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;z-index:2147483647;top:16px;right:16px;background:#0d2240;color:#fff;padding:14px 16px;border-radius:12px;font:14px/1.5 sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.3);max-width:320px';
  const done = ok => {
    box.innerHTML = (L.length ? '✓ ' + L.length + ' car photos ' + (ok ? 'copied.' : 'found.') + '<br>Now open your builder and click <b>Paste photos</b>.' : 'No car photos found on this page.')
      + (ok || !L.length ? '' : '<br><textarea style="width:100%;height:60px;margin-top:8px;color:#000">' + t.replace(/</g, '&lt;') + '</textarea><br>Copy the text above (Ctrl+C).')
      + '<div style="margin-top:8px;text-align:right"><button style="background:#e4572e;color:#fff;border:0;border-radius:8px;padding:6px 14px;cursor:pointer">OK</button></div>';
    box.querySelector('button').onclick = () => box.remove();
    const ta = box.querySelector('textarea'); if (ta) { ta.focus(); ta.select(); }
  };
  document.body.appendChild(box);
  if (!L.length) return done(true);
  navigator.clipboard.writeText(t).then(() => done(true), () => done(false));
})();
