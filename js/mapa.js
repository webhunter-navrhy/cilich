// Mapa obchodů: Leaflet + shlukování, filtr podle typu nemovitosti.
(function () {
  var el = document.getElementById('mapa-obchodu');
  var zdroj = document.getElementById('prodeje-data');
  if (!el || !zdroj || !window.L) return;
  var body = JSON.parse(zdroj.textContent);
  var mapa = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true, tap: true });
  var jadro = L.latLngBounds(body.filter(function (b) { return b.la > 50.4 && b.la < 50.95 && b.lo > 13.5 && b.lo < 14.4; }).map(function (b) { return [b.la, b.lo]; }));
  // pohled nastavit dřív než dlaždice, ať se nenačítají dvakrát
  if (jadro.isValid()) mapa.fitBounds(jadro, { padding: [24, 24], animate: false }); else mapa.setView([50.66, 13.92], 10, { animate: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(mapa);

  function ikonaShluku(sh) {
    var n = sh.getChildCount();
    var v = n < 10 ? 40 : n < 50 ? 44 : 56;
    return L.divIcon({ html: '<span>' + n + '</span>', className: 'shluk', iconSize: [v, v] });
  }
  var tecka = L.divIcon({ className: 'tecka', iconSize: [16, 16] });
  var vrstva = L.markerClusterGroup({ iconCreateFunction: ikonaShluku, showCoverageOnHover: false, maxClusterRadius: 46, spiderfyOnMaxZoom: true });

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var znacky = body.map(function (b) {
    var m = L.marker([b.la, b.lo], { icon: tecka, keyboard: false, title: b.t + ', ' + b.m });
    m.bindPopup('<strong>' + esc(b.t) + '</strong><br>' + esc(b.m) + (b.r ? '<br><span>' + esc(b.r) + '</span>' : ''));
    m._kat = b.k;
    return m;
  });

  function ukaz(kat) {
    vrstva.clearLayers();
    vrstva.addLayers(znacky.filter(function (m) { return !kat || m._kat === kat; }));
  }
  ukaz('');
  vrstva.addTo(mapa);

  // kolečko myši až po kliknutí do mapy (stránka se při scrollu nezasekne)
  mapa.on('click', function () { mapa.scrollWheelZoom.enable(); });
  mapa.on('mouseout', function () { mapa.scrollWheelZoom.disable(); });

  document.querySelectorAll('.mapa-filtr .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.mapa-filtr .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ukaz(b.getAttribute('data-typ'));
    });
  });
})();
