// The site moved from pinky-games.vercel.app to games.itaycode.com.
// Saved progress lives in localStorage, which belongs to one address, so a plain
// server redirect would wipe every album and sticker. On the old address this
// packs localStorage into the URL hash (never sent to a server) and moves on;
// on the new one it unpacks it without overwriting anything already there.
(function () {
  var OLD = 'pinky-games.vercel.app', NEW = 'https://games.itaycode.com';
  var hash = location.hash.slice(1);

  if (location.hostname === OLD) {
    var carry = '';
    try {
      var d = {}, keys = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); d[k] = localStorage.getItem(k); keys.push(k); }
      // keep the URL a sane size: drop the biggest entries (trained drawings) first
      keys.sort(function (a, b) { return d[b].length - d[a].length; });
      var s = JSON.stringify(d);
      while (s.length > 800000 && keys.length) { delete d[keys.shift()]; s = JSON.stringify(d); }
      if (s !== '{}') carry = 'carry=' + encodeURIComponent(btoa(unescape(encodeURIComponent(s))));
    } catch (e) { /* storage blocked: just move */ }
    var h = [hash, carry].filter(Boolean).join('&');
    location.replace(NEW + location.pathname + location.search + (h ? '#' + h : ''));
    return;
  }

  var m = hash.match(/(?:^|&)carry=([^&]*)/);
  if (!m) return;
  try {
    var o = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
    for (var key in o) if (localStorage.getItem(key) === null) localStorage.setItem(key, o[key]);
  } catch (e) { /* bad or blocked: start fresh */ }
  var rest = hash.split('&').filter(function (p) { return p.indexOf('carry=') !== 0; }).join('&');
  history.replaceState(null, '', location.pathname + location.search + (rest ? '#' + rest : ''));
})();
