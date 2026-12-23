// Formulář: demo režim neodesílá nic, ostrý režim posílá na endpoint ze site.json (data-endpoint).
(function () {
  document.querySelectorAll('form.formular').forEach(function (f) {
    var stav = f.querySelector('.formular-stav');
    f.addEventListener('submit', function (e) {
      var endpoint = f.getAttribute('data-endpoint');
      var demo = f.getAttribute('data-demo') === '1';
      if (f.querySelector('.past input').value) { e.preventDefault(); return; }   // robot
      if (demo || !endpoint) {
        e.preventDefault();
        stav.textContent = 'Ukázka formuláře: nic se neodesílá. Po spuštění webu bude zpráva doručena na e-mail firmy.';
        return;
      }
      e.preventDefault();
      stav.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.reset(); stav.textContent = 'Děkujeme, zpráva byla odeslána.'; })
        .catch(function () { stav.textContent = 'Odeslání se nepodařilo. Napište nám prosím e-mailem.'; });
    });
  });
})();
// Tlačítko „CHCI ODMĚNU“: předvyplní zprávu ve formuláři a skočí na kontakt.
(function () {
  document.querySelectorAll('a[data-zprava]').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = document.querySelector('#kontakt textarea');
      if (t && !t.value) t.value = a.getAttribute('data-zprava');
      setTimeout(function () { if (t) t.focus({ preventScroll: true }); }, 600);
    });
  });
})();

// Recenze: samy se přepínají po 8 s (delší podle počtu slov), čekají při najetí myší, při práci z klávesnice a mimo obrazovku.
(function () {
  document.querySelectorAll('[data-recenze]').forEach(function (k) {
    var karty = [].slice.call(k.querySelectorAll('.recenze-karta')), i = 0;
    if (karty.length < 2) return;
    var stav = k.querySelector('.recenze-stav'), pauza = k.querySelector('[data-pauza]');
    var stoji = matchMedia('(prefers-reduced-motion: reduce)').matches, mys = false, fokus = false, videt = false, cas;
    function ukaz(n) {
      i = (n + karty.length) % karty.length;
      karty.forEach(function (x, j) { x.classList.toggle('je', j === i); });
      stav.textContent = (i + 1) + ' / ' + karty.length;
    }
    function plan() {
      clearTimeout(cas);
      pauza.textContent = stoji ? 'Přepínat samo' : 'Zastavit';
      if (!stoji && !mys && !fokus && videt) cas = setTimeout(function () { ukaz(i + 1); plan(); }, Math.max(8000, karty[i].textContent.split(/\s+/).length * 330));
    }
    k.classList.add('bezi');
    k.querySelector('.recenze-ovl').hidden = false;
    k.querySelectorAll('[data-krok]').forEach(function (b) {
      b.addEventListener('click', function () { ukaz(i + Number(b.getAttribute('data-krok'))); plan(); });
    });
    pauza.addEventListener('click', function () { stoji = !stoji; plan(); });
    k.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { mys = true; plan(); } });
    k.addEventListener('pointerleave', function () { mys = false; plan(); });
    k.addEventListener('focusin', function (e) { fokus = e.target.matches(':focus-visible'); plan(); });
    k.addEventListener('focusout', function () { fokus = false; plan(); });
    new IntersectionObserver(function (z) { videt = z[z.length - 1].isIntersecting; plan(); }, { threshold: .3 }).observe(k);
    ukaz(0); plan();
  });
})();
