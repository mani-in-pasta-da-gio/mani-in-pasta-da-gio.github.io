/* Mani in Pasta da Giò · comportamento della pagina */
(function () {
  'use strict';
  function run(f) { try { f(); } catch (e) { console.error(e); } }
  var html = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)');
  function calm() { return rm.matches || html.classList.contains('calm'); }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function vai(t) { if (t) t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }
  var APRE = 17 * 60 + 30, CHIUDE = 21 * 60, CHIUSURE = window.MG_CHIUSURE || [];

  function roma() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { g: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday), m: (+o.hour) * 60 + (+o.minute), ymd: o.year + '-' + o.month + '-' + o.day };
  }

  // Ferma le animazioni
  run(function () {
    var b = $('#mg-calm'); if (!b) return;
    function dillo() { var on = html.classList.contains('calm'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Riattiva le animazioni' : 'Ferma le animazioni'; }
    dillo();
    b.addEventListener('click', function () {
      var on = html.classList.toggle('calm');
      try { sessionStorage.setItem('mg-calm', on ? '1' : '0'); } catch (e) {}
      $$('[data-r]').forEach(function (x) { x.classList.add('is-in'); });
      dillo(); dispatchEvent(new Event('mg-calm'));
    });
  });

  // Aperto o chiuso adesso, sull'ora di Roma. Le offerte seguono il giorno.
  run(function () {
    var a = $('#mg-stato'), t2 = $('#mg-stato2');
    function dipingi() {
      var r = roma(), ferie = CHIUSURE.indexOf(r.ymd) > -1, ap = !ferie && r.m >= APRE && r.m < CHIUDE;
      var t = ferie ? 'Oggi chiuso per ferie' : ap ? 'Aperto adesso, fino alle 21:00' : r.m < APRE ? 'Chiuso adesso, apre alle 17:30' : 'Chiuso adesso, apre domani alle 17:30';
      a.classList.toggle('is-open', ap); a.querySelector('span').textContent = t;
      if (t2) t2.textContent = t + '.';
      var sera = $('#mg-sera'), qui = sera && $('em', sera), p = (r.m - 17 * 60) / 3;   // il metro va dalle 17 alle 22
      if (qui) { qui.hidden = ferie || p < 0 || p > 100; sera.style.setProperty('--ora', p + '%'); }
      $$('[data-off]').forEach(function (o) {
        var k = o.getAttribute('data-off'), b = $('.mg-bollo', o), fino = o.getAttribute('data-fino');
        if (fino && r.ymd > fino) { o.hidden = true; return; }
        $$('[data-g]', o).forEach(function (g) { g.classList.toggle('is-oggi', +g.getAttribute('data-g') === r.g); });
        b.hidden = !(k === 'ayce' ? r.g === 4 : k === 'settimana' ? r.g <= 4 : r.ymd.slice(5, 7) === '12');
      });
    }
    dipingi(); setInterval(dipingi, 30000);
  });

  // Parallasse leggera sulle foto grandi: la foto è più alta del 12% e scorre dentro la sua finestra
  run(function () {
    var fs = $$('[data-px]'), tick = false; if (!fs.length) return;
    function muovi() {
      tick = false; var c = calm(), H = innerHeight;
      fs.forEach(function (f) {
        var i = $('img', f); if (!i) return; if (c) { i.style.transform = ''; return; }
        var b = f.getBoundingClientRect(); if (b.bottom < -80 || b.top > H + 80) return;
        var p = Math.max(0, Math.min(1, (H - b.top) / (H + b.height)));
        i.style.transform = 'translate3d(0,' + (-(1 - p) * (i.offsetHeight - b.height)).toFixed(1) + 'px,0)';
      });
    }
    function chiedi() { if (!tick) { tick = true; requestAnimationFrame(muovi); } }
    addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', chiedi); addEventListener('mg-calm', chiedi); muovi();
  });

  // Il metro della pagina: dove il browser non lo lega da solo allo scorrimento, o con le animazioni ferme, lo muove lo script
  run(function () {
    var i = $('.mg-corso i'), tick = false; if (!i) return;
    function muovi() { tick = false; i.style.setProperty('--c', Math.min(1, scrollY / Math.max(1, html.scrollHeight - innerHeight)).toFixed(4)); }
    function chiedi() { if (!tick) { tick = true; requestAnimationFrame(muovi); } }
    addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', chiedi); muovi();
  });

  // Le lettere di pasta si schiacciano sotto il dito e tornano su
  run(function () {
    $$('.mg-pasta i').forEach(function (l) {
      function premi() { if (calm() || !l.animate) return; l.animate([{ transform: 'none' }, { transform: 'scale(1.12,.62)', offset: .3 }, { transform: 'scale(.95,1.07)', offset: .65 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); }
      l.addEventListener('pointerenter', premi); l.addEventListener('pointerdown', premi);
    });
  });

  // Comparse, con rete di sicurezza
  run(function () {
    var els = $$('[data-r]');
    function tutti() { els.forEach(function (e) { e.classList.add('is-in'); }); }
    if (!('IntersectionObserver' in window) || calm()) { tutti(); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
    // le immagini che entrano con un taglio vanno scaricate prima, altrimenti la comparsa scopre un vuoto
    var pre = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { $$('img', x.target).forEach(function (i) { i.loading = 'eager'; }); pre.unobserve(x.target); } }); }, { rootMargin: '1400px 0px' });
    els.forEach(function (e) { pre.observe(e); });
    function rete() { els.forEach(function (e) { var b = e.getBoundingClientRect(); if (b.top < innerHeight * .8) e.classList.add('is-in'); }); }
    addEventListener('load', function () { setTimeout(rete, 900); });
    var t; addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(rete, 200); }, { passive: true });
    addEventListener('beforeprint', tutti);
  });

  // Finestra del menu del sito
  run(function () {
    var d = $('#mg-nav'); if (!d) return;
    function chiudi() {
      if (!d.open) return; if (calm()) { d.close(); return; }
      d.classList.add('is-via'); setTimeout(function () { d.classList.remove('is-via'); d.close(); }, 190);
    }
    $$('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () { d.showModal(); });
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(); });
    d.addEventListener('click', function (e) {
      if (e.target === d) { chiudi(); return; }
      var c = e.target.closest('[data-close]'); if (!c) return;
      var h = c.getAttribute('href');
      if (h && h.charAt(0) === '#') { e.preventDefault(); d.close(); vai($(h)); history.replaceState(null, '', h); } else if (!h) chiudi();
    });
  });

  // ------------------------------------------------------------------ Quanti siete?
  // Mezzo metro a testa. Il nastro parte dal bordo della pagina, il cursore in fondo dice i centimetri.
  run(function () {
    var banco = $('#mg-banco'); if (!banco) return;
    var ap = $('.mg-ap'), corsia = $('#mg-corsia'), str = $('#mg-striscia'), gancio = $('#mg-gancio'), ombra = $('#mg-ombra'), cv = $('#mg-nastro'), cx = cv.getContext('2d');
    var sonda = document.createElement('div'); sonda.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:var(--alto)'; ap.appendChild(sonda);
    var num = $('#mg-n'), frase = $('#mg-frase'), cmL = $('#mg-cm'), meno = $('#mg-meno'), piu = $('#mg-piu');
    var MIN = 1, MAX = 12, ORD = [], prezzo = {}, DI = { pomodoro: 'pizza al pomodoro', margherita: 'margherita', farcita: 'farcita a 2 gusti', 'super': 'super farcita' }, NOMI = { pomodoro: 'pomodoro', margherita: 'margherita', farcita: 'farcita', 'super': 'super farcita' };
    $$('input[name=mg-tipo]').forEach(function (i) { ORD.push(i.value); prezzo[i.value] = +i.getAttribute('data-p'); });
    var n = 4, u = 4, cur = 'margherita', pezzi = [], G = {}, anim = 0, trascina = null;
    var FR = [0, .26, .52, .72, .88, .895, .91, .925, .94, .955, .97, .985, 1];   // dove si ferma il gancio, frazione di corsa
    $$('.mg-pz', str).forEach(function (b, i) { pezzi[i] = { el: b, k: cur }; });

    function sorgente(img, k, i) {
      var p = 'img/pizza/' + k + '-' + (i === 0 ? 'fine' : 'abc'.charAt((i - 1) % 3)) + '-';
      img.srcset = p + '440.webp 440w, ' + p + '800.webp 800w'; img.src = p + '440.webp';
    }
    function crea(i) {
      var b = pezzi[0].el.cloneNode(true);
      b.setAttribute('data-i', i); b.style.setProperty('--i', i);
      $$('img', b).slice(1).forEach(function (x) { x.remove(); });
      var im = $('img', b); im.removeAttribute('fetchpriority'); sorgente(im, cur, i);
      str.appendChild(b); pezzi[i] = { el: b, k: cur }; nome(i);
    }
    function nome(i) { pezzi[i].el.setAttribute('data-k', pezzi[i].k); pezzi[i].el.setAttribute('aria-label', 'Pezzo ' + (i + 1) + ', mezzo metro di ' + NOMI[pezzi[i].k] + ': tocca per cambiare gusto'); }
    function cambia(i, k, rit) {
      var p = pezzi[i]; if (!p || p.k === k) return; p.k = k; nome(i);
      var im = $('img', p.el).cloneNode(); sorgente(im, k, i); p.im = im;
      function via() { while (im.previousElementSibling) im.previousElementSibling.remove(); }   // solo quelle sotto: sopra può esserci già un gusto più nuovo
      function posa() {
        if (p.im !== im) return; p.el.appendChild(im);
        if (calm() || !im.animate) { via(); return; }
        im.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 240, delay: rit || 0, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'backwards' }).onfinish = via;
      }
      if (im.decode) im.decode().then(posa, posa); else im.onload = posa;
    }

    function fraz(x) { var a = Math.floor(x); return x <= 0 ? 0 : x >= MAX ? 1 : FR[a] + (FR[a + 1] - FR[a]) * (x - a); }
    function passo(x) { return x <= 0 ? G.P0 : Math.min(G.P0, G.A * fraz(x) / x); }     // px per mezzo metro
    function dove(x) { return passo(x) * x; }

    function misura() {
      var st = getComputedStyle(ap), v = innerWidth < 900, hk = parseFloat(st.getPropertyValue('--hk'));
      G.v = v; G.th = parseFloat(st.getPropertyValue('--th')); G.gap = parseFloat(st.getPropertyValue('--gap'));
      if (v) {
        G.A = Math.min(banco.offsetHeight, sonda.offsetHeight || 1e4) - hk;
        G.P0 = Math.min(G.A * .26, (banco.offsetWidth - G.th - G.gap) / .64);
      } else {
        G.A = banco.offsetWidth - hk;
        G.P0 = Math.min(G.A * .26, innerHeight * .37);
      }
      banco.style.setProperty('--A', G.A + 'px'); banco.style.setProperty('--P0', G.P0 + 'px');
      var w = G.A + hk, d = Math.min(3, devicePixelRatio || 1);
      cv.width = Math.round(w * d); cv.height = Math.round(G.th * d); cv.style.width = w + 'px'; cv.style.height = G.th + 'px'; G.w = w; G.d = d;
    }

    // il nastro: tacche e cifre vere, che diradano quando la scala si stringe
    function nastro(pos, P) {
      var pc = P / 50, H = G.th, c = cx, k = G.v ? .6 : 1;
      c.setTransform(G.d, 0, 0, G.d, 0, 0); c.clearRect(0, 0, G.w, H);
      c.fillStyle = '#F5C518'; c.fillRect(0, 0, pos, H);
      c.fillStyle = '#141210'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var tot = pos / pc, ogni = pc >= 3.4 ? 1 : pc >= 1.5 ? 5 : 10, cifra = pc * 10 >= (G.v ? 30 : 44) ? 10 : pc * 50 >= 40 ? 50 : 100;
      for (var q = ogni; q <= tot; q += ogni) { var h = q % 10 === 0 ? 14 : q % 5 === 0 ? 10 : 6; c.fillRect(q * pc - .5, H - h * k, 1, h * k); }
      for (q = cifra; q * pc < pos - (G.v ? 12 : 22); q += cifra) {
        c.font = (q % 50 === 0 ? 700 : 450) + ' ' + (G.v ? 13 : 15) + 'px Figtree, Arial, sans-serif';
        c.save(); c.translate(q * pc, (H - 14 * k) / 2 + (G.v ? 0 : 1)); if (G.v) c.rotate(-Math.PI / 2); c.fillText(q, 0, 0); c.restore();
      }
    }
    function disegna() {
      var P = passo(u), pos = P * u, sc = (P / G.P0).toFixed(5);
      str.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0) scale(' + sc + ')';
      ombra.style.transform = 'translate3d(' + (pos - G.A).toFixed(2) + 'px,0,0) scaleY(' + sc + ')';
      gancio.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0)';
      nastro(pos, P);
      cmL.textContent = Math.round(u * 50);
    }

    // corsa veloce, poi l'ultimo tratto entra nella tacca con uno scatto secco
    function corri(verso, dur) {
      cancelAnimationFrame(anim); var da = u, t0 = 0;
      if (calm() || Math.abs(verso - da) < .002) { u = verso; disegna(); return; }
      var seg = verso > da ? 1 : -1, resto = Math.min(.09, Math.abs(verso - da) * .3), quasi = verso - seg * resto;
      dur = dur || Math.min(620, 250 + 70 * Math.abs(verso - da));
      function f(t) {
        if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur);
        if (p < .8) { var q = p / .8; u = da + (quasi - da) * (1 - Math.pow(1 - q, 3)); }
        else if (p < .9) u = quasi;
        else u = quasi + (verso - quasi) * Math.min(1, (p - .9) / .1);
        if (p >= 1) u = verso;
        disegna(); if (p < 1) anim = requestAnimationFrame(f);
      }
      anim = requestAnimationFrame(f);
    }

    function metri(k) { var i = Math.floor(k / 2), m = k % 2; return i === 0 ? 'mezzo metro' : i + (i === 1 ? '\u00a0metro' : '\u00a0metri') + (m ? ' e mezzo' : ''); }
    function racconta() {
      var tot = 0, c = {}, dic;
      for (var i = 0; i < n; i++) { c[pezzi[i].k] = (c[pezzi[i].k] || 0) + 1; tot += prezzo[pezzi[i].k]; }
      var ks = ORD.filter(function (k) { return c[k]; });
      dic = ks.length === 1 ? 'circa <b>' + tot + '\u00a0€</b> di ' + DI[ks[0]] + '.' : 'circa <b>' + tot + '\u00a0€</b>: ' + ks.map(function (k) { return metri(c[k]).replace(' e mezzo', ' e ½').replace(/^mezzo metro/, '½ metro') + ' ' + NOMI[k]; }).join(', ') + '.';
      frase.innerHTML = (n === 1 ? 'Per 1 persona basta <b>mezzo metro</b>, ' : 'In\u00a0' + n + (n < 4 ? ' vi serve <b>' : ' vi servono <b>') + metri(n) + '</b>, ') + dic;
      num.setAttribute('aria-valuenow', n); num.setAttribute('aria-valuetext', (n === 1 ? '1 persona, ' : n + ' persone, ') + metri(n));
      meno.disabled = n <= MIN; piu.disabled = n >= MAX;
    }
    function cifra(giu, fermo) {
      var v = $$('span', num), s = document.createElement('span'); s.textContent = n; num.classList.toggle('is-2', n > 9);
      v.forEach(function (x) { x.remove(); }); num.appendChild(s);
      if (fermo || calm() || !s.animate) return;
      s.animate([{ transform: 'translateY(' + (giu ? '-' : '') + '26%)', opacity: .0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
    function quanti(k, opz) {
      opz = opz || {}; k = Math.max(MIN, Math.min(MAX, Math.round(k)));
      var prima = n; for (var i = pezzi.length; i < k; i++) crea(i);
      n = k; pezzi.forEach(function (p, j) { p.el.tabIndex = j < n ? 0 : -1; if (j >= n) p.el.setAttribute('aria-hidden', 'true'); else p.el.removeAttribute('aria-hidden'); });
      if (prima !== n) { cifra(n < prima, opz.tasti); racconta(); }
      if (!opz.mano) corri(n);
    }
    meno.addEventListener('click', function () { quanti(n - 1); });
    piu.addEventListener('click', function () { quanti(n + 1); });
    var buf = '', bt;
    num.addEventListener('keydown', function (e) {
      var k = e.key, v = { ArrowUp: n + 1, ArrowRight: n + 1, ArrowDown: n - 1, ArrowLeft: n - 1, Home: MIN, End: MAX, PageUp: n + 2, PageDown: n - 2 }[k];
      if (v !== undefined) { e.preventDefault(); quanti(v, { tasti: 1 }); return; }
      if (/^\d$/.test(k)) { clearTimeout(bt); buf += k; bt = setTimeout(function () { buf = ''; }, 800); var x = +buf; if (x > MAX) { buf = k; x = +k; } if (x >= MIN) quanti(x, { tasti: 1 }); }
    });

    // il gancio si trascina, il nastro lo segue e si ferma sulla tacca più vicina
    function inverso(px) { var a = 0, b = MAX, i; for (i = 0; i < 22; i++) { var m = (a + b) / 2; if (dove(m) < px) a = m; else b = m; } return (a + b) / 2; }
    function lungo(e) { return G.v ? e.clientY : e.clientX; }
    gancio.addEventListener('pointerdown', function (e) {
      if (e.button) return; e.preventDefault(); cancelAnimationFrame(anim);
      trascina = { x: lungo(e), pos: dove(u) }; gancio.setPointerCapture(e.pointerId); gancio.classList.add('is-giu');
    });
    gancio.addEventListener('pointermove', function (e) {
      if (!trascina) return; var px = trascina.pos + lungo(e) - trascina.x;
      u = Math.max(.55, Math.min(MAX, inverso(Math.max(1, Math.min(G.A, px)))));
      if (Math.ceil(u) > pezzi.length) for (var i = pezzi.length; i < Math.ceil(u); i++) crea(i);
      disegna(); quanti(Math.max(1, u), { mano: 1 });
    });
    function lascia() { if (!trascina) return; trascina = null; gancio.classList.remove('is-giu'); corri(n, 220); }
    gancio.addEventListener('pointerup', lascia); gancio.addEventListener('pointercancel', lascia);

    $$('input[name=mg-tipo]').forEach(function (i) {
      i.addEventListener('change', function () { cur = i.value; pezzi.forEach(function (p, j) { cambia(j, cur, j < n ? j * 28 : 0); }); racconta(); });
      i.parentNode.addEventListener('pointerenter', function () { ['fine', 'a', 'b', 'c'].forEach(function (v) { new Image().src = 'img/pizza/' + i.value + '-' + v + (devicePixelRatio > 1.6 && innerWidth > 899 ? '-800' : '-440') + '.webp'; }); }, { once: true });
    });
    str.addEventListener('click', function (e) {
      var b = e.target.closest('.mg-pz'); if (!b) return; var i = +b.getAttribute('data-i');
      cambia(i, ORD[(ORD.indexOf(pezzi[i].k) + 1) % ORD.length]); racconta();
      var tutti = pezzi.slice(0, n).every(function (p) { return p.k === pezzi[0].k; });
      $$('input[name=mg-tipo]').forEach(function (x) { x.checked = tutti && x.value === pezzi[0].k; }); if (tutti) cur = pezzi[0].k;
    });

    var fermo = 0;
    function rifai() { cancelAnimationFrame(anim); if (!trascina) u = n; misura(); disegna(); }
    addEventListener('resize', function () { cancelAnimationFrame(fermo); fermo = requestAnimationFrame(rifai); });
    if ('ResizeObserver' in window) { var primo = true; new ResizeObserver(function () { if (primo) { primo = false; return; } rifai(); }).observe(banco); }
    misura(); racconta(); quanti(4, { mano: 1 });
    // la pizza si srotola quando la sezione arriva sullo schermo
    if (calm() || !('IntersectionObserver' in window)) disegna();
    else {
      u = .35; disegna();
      var srotola = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { srotola.disconnect(); if (!trascina) corri(n, 1150); } }, { threshold: .35 });
      srotola.observe(banco);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { disegna(); });
  });

  // Menu: apri, chiudi, cerca, indice che segue la categoria
  run(function () {
    var carta = $('#mg-carta'); if (!carta) return;
    var apri = $('#mg-apri'), chiudi = $('#mg-chiudi'), q = $('#mg-q'), x = $('.mg-q-x'), st = $('#mg-q-st'), vuoto = $('#mg-vuoto');
    var its = $$('.mg-voce', carta), cats = $$('.mg-cat', carta), ixs = $$('.mg-ix', carta), prove = [];
    function open(v) { carta.classList.toggle('is-open', v); apri.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    apri.addEventListener('click', function () { open(true); var a = ixs[0]; if (a) a.focus({ preventScroll: true }); });
    chiudi.addEventListener('click', function () { q.value = ''; cerca(); open(false); vai($('#menu')); apri.focus({ preventScroll: true }); });
    function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function cerca() {
      var v = norm(q.value.trim()), n = 0; x.hidden = !v;
      its.forEach(function (li) { var ok = !v || norm(li.getAttribute('data-q')).indexOf(v) > -1; li.hidden = !ok; if (ok) n++; });
      cats.forEach(function (c) { c.hidden = !$('.mg-voce:not([hidden])', c); });
      ixs.forEach(function (a) { var c = $(a.getAttribute('href')); a.hidden = !!(c && c.hidden); });
      prove.forEach(function (p) { p.setAttribute('aria-pressed', p.getAttribute('data-q') === v ? 'true' : 'false'); });
      vuoto.hidden = !v || n > 0;
      st.textContent = v ? (n ? n + (n === 1 ? ' voce trovata' : ' voci trovate') : 'Nessuna voce trovata') : '';
      if (v) open(true);
    }
    q.addEventListener('input', cerca);
    x.addEventListener('click', function () { q.value = ''; cerca(); q.focus(); });
    prove.forEach(function (c) { c.addEventListener('click', function () { var g = c.getAttribute('data-q'); q.value = norm(q.value) === g ? '' : g; cerca(); }); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          ixs.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + e.target.id, p = a.parentNode; a.classList.toggle('is-on', on);
            if (on && p.scrollWidth > p.clientWidth) p.scrollTo({ left: a.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' });
          });
        });
      }, { rootMargin: '-25% 0px -65% 0px' });
      cats.forEach(function (c) { io.observe(c); });
    }
    if (location.hash.indexOf('#m-') === 0) { open(true); vai($(location.hash)); }
  });

  // Video di Giò: si scarica solo al clic
  run(function () {
    var b = $('#mg-vplay'); if (!b) return;
    b.addEventListener('click', function () {
      var tv = $('#mg-tv'), v = document.createElement('video');
      v.src = b.getAttribute('data-src'); v.poster = $('img', tv).getAttribute('src'); v.controls = true; v.playsInline = true; v.setAttribute('aria-label', 'Video: Giò si presenta'); v.tabIndex = 0;
      tv.innerHTML = ''; tv.appendChild(v); v.focus({ preventScroll: true });
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });

  // Mappa di Google solo al clic
  run(function () {
    var b = $('#mg-mappa-b'); if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe'), m = $('#mg-mappa');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Mani in Pasta da Giò, Via Ezio Tarantelli 43, Borello di Cesena') + '&output=embed';
      f.title = 'Mappa di Mani in Pasta da Giò'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.innerHTML = ''; m.appendChild(f);
    });
  });
})();
