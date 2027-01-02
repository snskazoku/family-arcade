/* Only a phone with an older saved copy of the online room still asks for this file. It fetches the newest room, then opens that. */
(function () {
  if (window.SNSFRESH) return;
  window.SNSFRESH = 1;
  var id = /^(id|ms|in)\b/i.test(navigator.language || ''), n = 0, box = document.createElement('div');
  try { var l = JSON.parse(localStorage.getItem('sns-lang')); if (l) id = l === 'id'; } catch (e) {}
  box.setAttribute('role', 'status');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#9ED8F0;color:#14284B;font:700 20px/1.4 "Baloo 2",system-ui,sans-serif;text-align:center';
  box.textContent = id ? 'Mengambil versi terbaru arcade…' : 'Getting the newest version of the arcade…';
  (document.body || document.documentElement).appendChild(box);
  function again() { if (++n < 40) setTimeout(get, 1200); else box.textContent = id ? 'Internet sedang lambat. Tutup arcade ini, lalu buka lagi.' : 'The internet is slow right now. Close the arcade, then open it again.'; }
  function get() {
    fetch('online.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      if (t.indexOf('self.SNSFILES=') > 0) location.reload(); else again();
    }).catch(again);
  }
  get();
})();
