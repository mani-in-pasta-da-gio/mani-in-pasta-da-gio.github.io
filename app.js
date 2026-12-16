/* Mani in Pasta da Giò · comportamento della pagina */
(function () {
  'use strict';
  function run(fn) { try { fn(); } catch (e) { console.error(e); } }
  var html = document.documentElement;
  var rm = matchMedia('(prefers-reduced-motion: reduce)');
  function calm() { return rm.matches || html.classList.contains('calm'); }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  var APRE = 17 * 60 + 30, CHIUDE = 21 * 60;
  var CHIUSURE = window.MIP_CHIUSURE || [];

  function roma() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { g: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday), m: (+o.hour) * 60 + (+o.minute), ymd: o.year + '-' + o.month + '-' + o.day };
  }

  // Ferma le animazioni
  run(function () {
    var b = $('#mip-calm');
    try { if (sessionStorage.getItem('mip-calm') === '1') html.classList.add('calm'); } catch (e) {}
    if (!b) return;
    b.setAttribute('aria-pressed', html.classList.contains('calm') ? 'true' : 'false');
    b.textContent = html.classList.contains('calm') ? 'Riattiva le animazioni' : 'Ferma le animazioni';
    b.addEventListener('click', function () {
      var on = html.classList.toggle('calm');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'Riattiva le animazioni' : 'Ferma le animazioni';
      try { sessionStorage.setItem('mip-calm', on ? '1' : '0'); } catch (e) {}
      $$('[data-r]').forEach(function (el) { el.classList.add('is-in'); });
      $$('.mip-w').forEach(function (w) { w.classList.add('is-on'); });
    });
  });

  // Aperto ora / chiuso ora, sull'ora di Roma
  run(function () {
    var el = $('#mip-stato'); if (!el) return;
    var t = el.querySelector('span');
    function paint() {
      var r = roma(), chiuso = CHIUSURE.indexOf(r.ymd) > -1, aperto = !chiuso && r.m >= APRE && r.m < CHIUDE;
      el.classList.toggle('is-open', aperto);
      if (chiuso) t.textContent = 'Oggi chiuso per ferie';
      else if (aperto) t.textContent = 'Aperto ora · fino alle 21:00';
      else if (r.m < APRE) t.textContent = 'Chiuso ora · oggi apriamo alle 17:30';
      else t.textContent = 'Chiuso ora · domani apriamo alle 17:30';
      $$('.mip-orari tr').forEach(function (tr) { tr.classList.toggle('is-oggi', +tr.getAttribute('data-g') === r.g); });
    }
    paint(); setInterval(paint, 60000);
  });

  // Offerte: bollino nei giorni giusti, Margherita a 5 € sparisce dopo il 31/12
  run(function () {
    var r = roma(), wk = r.g >= 0 && r.g <= 4, ven = r.g === 4;
    $$('[data-off]').forEach(function (a) {
      var k = a.getAttribute('data-off'), b = a.querySelector('.mip-bollo'), fino = a.getAttribute('data-fino');
      if (fino && r.ymd > fino) { a.hidden = true; return; }
      if (b) b.hidden = !(k === 'ayce' ? ven : k === 'settimana' ? wk : true);
    });
  });

  // La parola che cambia nell'apertura
  run(function () {
    var rot = $('.mip-rot'); if (!rot) return;
    var ws = $$('.mip-rw', rot), i = 0, busy = false;
    if (ws.length < 2) return;
    function next() {
      if (calm() || document.hidden || busy) return;
      var a = ws[i], b = ws[(i + 1) % ws.length];
      i = (i + 1) % ws.length; busy = true;
      ws.forEach(function (w) { if (w !== a) { w.getAnimations().forEach(function (x) { x.cancel(); }); w.classList.remove('is-on'); } });
      if (!a.animate) { a.classList.remove('is-on'); b.classList.add('is-on'); busy = false; return; }
      a.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-45%) rotate(-3deg)' }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })
        .onfinish = function () {
          a.classList.remove('is-on'); a.getAnimations().forEach(function (x) { x.cancel(); });
          b.classList.add('is-on');
          b.animate([{ opacity: 0, transform: 'translateY(45%) rotate(3deg)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = function () { busy = false; };
        };
    }
    setInterval(next, 2600);
  });

  // Un solo ascoltatore di scorrimento: logo, barra di avanzamento, barra in basso, parallasse, parole che si riempiono
  run(function () {
    var lg = $('.mip-brand .mip-lg'), prog = $('#mip-prog'), bar = $('.mip-bar'), hero = $('.mip-hero');
    var par = $$('[data-par]'), fill = $('[data-fill]'), words = fill ? $$('.mip-w', fill) : [];
    var nativeProg = CSS.supports && CSS.supports('animation-timeline: scroll()') && !rm.matches;
    var tick = false;
    function upd() {
      tick = false;
      var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if (lg && !calm()) lg.style.setProperty('--rot', (y * .12 % 360) + 'deg');
      if (prog && !nativeProg) prog.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
      if (bar && hero) bar.classList.toggle('is-on', y > hero.offsetHeight * .5);
      if (!calm()) par.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        var c = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.getAttribute('data-par'));
        el.style.translate = '0 ' + c.toFixed(1) + 'px';
      });
      if (words.length) {
        if (calm()) { words.forEach(function (w) { w.classList.add('is-on'); }); }
        else {
          var r = fill.getBoundingClientRect(), p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .35);
          var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
          words.forEach(function (w, k) { w.classList.toggle('is-on', k < n); });
        }
      }
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
  });

  // Comparse, con rete di sicurezza
  run(function () {
    var els = $$('[data-r]');
    if (!('IntersectionObserver' in window) || calm()) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
    function rete() { els.forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('is-in'); }); }
    addEventListener('load', function () { setTimeout(rete, 1200); });
    var t; addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(rete, 250); }, { passive: true });
  });

  // Finestre: menu del sito e "Ordina o prenota"
  run(function () {
    function chiudi(d) {
      if (!d.open) return;
      if (calm()) { d.close(); return; }
      d.classList.add('is-closing');
      setTimeout(function () { d.classList.remove('is-closing'); d.close(); }, 200);
    }
    $$('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () { var d = document.getElementById(b.getAttribute('data-open')); if (d && d.showModal) d.showModal(); });
    });
    $$('dialog.mip-dlg').forEach(function (d) {
      d.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(d); });
      d.addEventListener('click', function (e) {
        var c = e.target.closest('[data-close]');
        if (c) {
          var href = c.getAttribute('href');
          if (href && href.charAt(0) === '#') { e.preventDefault(); d.close(); var t = document.querySelector(href); if (t) t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); }
          else chiudi(d);
        }
      });
    });
  });

  // Pizza al metro: mezzo metro a testa, tocca un pezzo per cambiarne il gusto
  run(function () {
    var pz = $('#mip-pz'); if (!pz) return;
    var pala = $('#mip-pala'), rul = $('#mip-rul'), out = $('#mip-pp'), lst = $('#mip-sc-l'), tot = $('#mip-sc-tot'), mt = $('#mip-sc-m'), sc = $('#mip-sc'), hint = $('#mip-mt-hint');
    var tipi = {}, nomi = {}, ordine = [];
    $$('.mip-tipo').forEach(function (b) { var k = b.getAttribute('data-k'); tipi[k] = +b.getAttribute('data-p'); nomi[k] = b.querySelector('b').textContent; ordine.push(k); });
    var cur = 'margherita', segs = ['margherita', 'margherita', 'margherita', 'margherita'], MAX = 12, first = true, seme = [11, 23, 37, 41, 53, 67, 71, 83, 97, 101, 113, 127];
    // condimenti disegnati: ogni mezzo metro ha la sua disposizione, sempre la stessa
    function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function cond(k, sd, W, H) {
      var r = rng(sd), o = '', n = 0, i, x, y;
      function R(a, b) { return a + r() * (b - a); }
      function F(v) { return v.toFixed(1); }
      function N(c) { return Math.max(1, Math.round(c * W / 100)); }
      function tp(sv) { n++; return '<g class="tp" style="--i:' + n + '">' + sv + '</g>'; }
      o += '<rect width="' + W + '" height="' + H + '" fill="#C8341A"/>';
      for (i = 0; i < N(6); i++) o += '<circle cx="' + F(R(0, W)) + '" cy="' + F(R(0, H)) + '" r="' + F(R(6, 14)) + '" fill="#A92A13" opacity=".35"/>';
      if (k !== 'pomodoro') {
        var nb = N(k === 'margherita' ? 7 : 10);
        for (i = 0; i < nb; i++) {
          x = R(6, W - 6); y = R(6, H - 6);
          o += tp('<ellipse cx="' + F(x) + '" cy="' + F(y) + '" rx="' + F(R(7, 12)) + '" ry="' + F(R(6, 10)) + '" fill="' + (k === 'margherita' ? '#F6E8C3' : '#F3D27A') + '"/><circle cx="' + F(x + R(-3, 3)) + '" cy="' + F(y + R(-3, 3)) + '" r="2" fill="#D9963F" opacity=".55"/>');
        }
      }
      if (k === 'pomodoro') {
        for (i = 0; i < N(26); i++) o += '<circle cx="' + F(R(2, W - 2)) + '" cy="' + F(R(2, H - 2)) + '" r="' + F(R(.7, 1.3)) + '" fill="' + (r() > .5 ? '#3d6b2a' : '#5b4a23') + '"/>';
        for (i = 0; i < N(5); i++) { x = R(6, W - 6); y = R(6, H - 6); o += tp('<ellipse cx="' + F(x) + '" cy="' + F(y) + '" rx="3" ry="1.4" fill="#F4EEE3" opacity=".9" transform="rotate(' + R(0, 180).toFixed(0) + ' ' + F(x) + ' ' + F(y) + ')"/>'); }
        for (i = 0; i < N(4); i++) o += '<ellipse cx="' + F(R(8, W - 8)) + '" cy="' + F(R(8, H - 8)) + '" rx="' + F(R(5, 9)) + '" ry="2.5" fill="#fff" opacity=".14"/>';
      }
      if (k === 'margherita') {
        for (i = 0; i < N(3); i++) { x = R(10, W - 10); y = R(10, H - 10); o += tp('<g transform="translate(' + F(x) + ' ' + F(y) + ') rotate(' + R(0, 360).toFixed(0) + ')"><path d="M-8 0C-4-6 4-6 8 0C4 6-4 6-8 0Z" fill="#2f7a34"/><path d="M-7 0H7" stroke="#5aa05a" stroke-width=".8"/></g>'); }
      }
      if (k === 'farcita' || k === 'super') {
        var nh = N(k === 'farcita' ? 4 : 3);
        for (i = 0; i < nh; i++) { x = R(4, W - 26); y = R(8, H - 8); o += tp('<path d="M' + F(x) + ' ' + F(y) + 'q5-5 10 0t10 0" fill="none" stroke="#E7A1A0" stroke-width="5" stroke-linecap="round"/>'); }
        var nm = N(k === 'farcita' ? 4 : 3);
        for (i = 0; i < nm; i++) { x = R(8, W - 8); y = R(8, H - 8); o += tp('<g transform="translate(' + F(x) + ' ' + F(y) + ') rotate(' + R(-40, 40).toFixed(0) + ')"><path d="M-6 0A6 5 0 0 1 6 0Z" fill="#C9A77A"/><rect x="-2" y="0" width="4" height="5" rx="1.5" fill="#E2CBA4"/></g>'); }
      }
      if (k === 'super') {
        for (i = 0; i < N(5); i++) { x = R(7, W - 7); y = R(7, H - 7); o += tp('<circle cx="' + F(x) + '" cy="' + F(y) + '" r="6.5" fill="#A6301F"/><circle cx="' + F(x - 2) + '" cy="' + F(y - 1.5) + '" r="1.1" fill="#EFB9A8"/><circle cx="' + F(x + 2) + '" cy="' + F(y + 2) + '" r="1" fill="#EFB9A8"/>'); }
        for (i = 0; i < N(4); i++) o += tp('<circle cx="' + F(R(5, W - 5)) + '" cy="' + F(R(5, H - 5)) + '" r="3" fill="none" stroke="#1a1714" stroke-width="2.2"/>');
        for (i = 0; i < N(3); i++) { x = R(6, W - 18); y = R(6, H - 6); o += tp('<path d="M' + F(x) + ' ' + F(y) + 'q6 -3 12 1" fill="none" stroke="' + (i % 2 ? '#F2B705' : '#3f8a3a') + '" stroke-width="3" stroke-linecap="round"/>'); }
      }
      return o;
    }
    function icona(k) {
      return '<svg class="mip-tipo-i" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="mip-c-' + k + '"><circle cx="24" cy="24" r="18.5"/></clipPath></defs><circle cx="24" cy="24" r="23" fill="#D9963F"/><circle cx="24" cy="24" r="20.5" fill="none" stroke="#B7652A" stroke-width="1.2" opacity=".55"/><g clip-path="url(#mip-c-' + k + ')"><g transform="translate(5 5) scale(.38)">' + cond(k, 7, 100, 100) + '</g></g></svg>';
    }
    $$('.mip-tipo').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icona(b.getAttribute('data-k'))); });
    function eur(n) { return n.toLocaleString('it-IT') + ' €'; }
    function metri(n) { var m = n / 2; return (m % 1 ? m.toFixed(1).replace('.', ',') : m) + (m === 1 ? ' metro' : ' metri'); }
    function suggerisci() { if (hint) hint.innerHTML = 'Tocca un pezzo della pala per farlo <b>' + nomi[cur] + '</b>'; }
    function draw(nuovo, cambiati) {
      pz.innerHTML = '';
      var wpx = pala.parentNode.clientWidth, perSeg = Math.max(78, Math.min(150, (wpx - 28) / Math.max(4, segs.length)));
      pz.classList.toggle('is-str', perSeg < 112);
      segs.forEach(function (k, i) {
        var b = document.createElement('button'), chg = (nuovo && i === segs.length - 1) || (cambiati && cambiati.indexOf(i) > -1);
        b.type = 'button'; b.className = 'mip-seg' + (nuovo && i === segs.length - 1 ? ' is-new' : '') + (chg ? ' is-chg' : '');
        b.setAttribute('data-k', k); b.setAttribute('data-i', i);
        b.setAttribute('aria-label', 'Pezzo ' + (i + 1) + ', mezzo metro ' + nomi[k] + ': tocca per cambiare gusto');
        var vw = Math.round(100 * perSeg / 126);
        b.innerHTML = '<svg viewBox="0 0 ' + vw + ' 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + cond(k, seme[i % seme.length] + i * 7, vw, 100) + '</svg><span>' + (perSeg < 112 ? nomi[k].split(' ')[0] : nomi[k]) + '</span>';
        pz.appendChild(b);
      });
      pala.style.setProperty('--w', (segs.length * perSeg + 28) + 'px');
      rul.style.setProperty('--w', (segs.length * perSeg + 28) + 'px');
      rul.innerHTML = '';
      for (var i = 0; i <= segs.length; i++) {
        var t = document.createElement('span'); t.style.left = (14 + i * perSeg) + 'px';
        if (i % 2 === 0 || segs.length <= 6) { var bb = document.createElement('b'); bb.textContent = (i * 50) + ' cm'; t.appendChild(bb); }
        rul.appendChild(t);
      }
      out.value = segs.length; out.textContent = segs.length;
      var cnt = {}, sum = 0;
      segs.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; sum += tipi[k]; });
      lst.innerHTML = '';
      ordine.forEach(function (k) {
        if (!cnt[k]) return;
        var li = document.createElement('li'), a = document.createElement('span'), b2 = document.createElement('b');
        a.textContent = cnt[k] + ' × ½ m ' + nomi[k]; b2.textContent = eur(cnt[k] * tipi[k]);
        li.appendChild(a); li.appendChild(b2); lst.appendChild(li);
      });
      tot.textContent = eur(sum); mt.textContent = metri(segs.length);
      if (!first && !calm()) { sc.classList.remove('is-print'); void sc.offsetWidth; sc.classList.add('is-print'); }
      first = false;
    }
    $('#mip-piu').addEventListener('click', function () { if (segs.length < MAX) { segs.push(cur); draw(true); } });
    $('#mip-meno').addEventListener('click', function () { if (segs.length > 1) { segs.pop(); draw(); } });
    $$('.mip-tipo').forEach(function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-k');
        $$('.mip-tipo').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        suggerisci();
        var tutti = segs.every(function (k) { return k === segs[0]; });
        if (tutti && segs[0] !== cur) { segs = segs.map(function () { return cur; }); draw(false, segs.map(function (_, i) { return i; })); }
      });
    });
    pz.addEventListener('click', function (e) {
      var s = e.target.closest('.mip-seg'); if (!s) return;
      var i = +s.getAttribute('data-i'), k = segs[i];
      segs[i] = k === cur ? ordine[(ordine.indexOf(k) + 1) % ordine.length] : cur;
      draw(false, [i]);
      var nb = pz.querySelector('[data-i="' + i + '"]'); if (nb) nb.focus();
    });
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { first = true; draw(); }, 150); });
    suggerisci(); draw();
  });

  // Menu: apri, chiudi, cerca, indice che segue la categoria
  run(function () {
    var carta = $('#mip-carta'); if (!carta) return;
    var apri = $('#mip-apri'), chiudi = $('#mip-chiudi'), q = $('#mip-q'), x = $('.mip-q-x'), st = $('#mip-q-st'), vuoto = $('#mip-q-vuoto');
    var its = $$('.mip-it', carta), cats = $$('.mip-cat', carta), ixs = $$('.mip-ix', carta);
    function open(v) { carta.classList.toggle('is-open', v); apri.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    apri.addEventListener('click', function () { open(true); });
    chiudi.addEventListener('click', function () { open(false); q.value = ''; cerca(); $('#menu').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); });
    function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function cerca() {
      var v = norm(q.value.trim()); x.hidden = !v;
      var n = 0;
      its.forEach(function (li) { var ok = !v || norm(li.getAttribute('data-q')).indexOf(v) > -1; li.hidden = !ok; li.classList.toggle('is-hit', !!v && ok); if (ok) n++; });
      cats.forEach(function (c) { c.hidden = !c.querySelector('.mip-it:not([hidden])'); });
      ixs.forEach(function (a) { var c = $(a.getAttribute('href')); a.hidden = !!(c && c.hidden); });
      vuoto.hidden = !v || n > 0;
      st.textContent = v ? (n ? n + (n === 1 ? ' pizza trovata' : ' voci trovate') : 'Nessuna voce trovata') : '';
      if (v) open(true);
    }
    q.addEventListener('input', cerca);
    x.addEventListener('click', function () { q.value = ''; cerca(); q.focus(); });
    $$('.mip-chip').forEach(function (c) { c.addEventListener('click', function () { q.value = c.getAttribute('data-q'); cerca(); }); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          ixs.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('is-on', on);
            if (on && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' });
          });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      cats.forEach(function (c) { io.observe(c); });
    }
  });

  // Video di Giò
  run(function () {
    var v = $('#mip-v'); if (!v) return;
    var tv = v.closest('.mip-tv');
    function play() { tv.classList.add('is-play'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    $('.mip-tv-play').addEventListener('click', play);
    $('#mip-vplay').addEventListener('click', function () { play(); tv.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); });
    v.addEventListener('play', function () { tv.classList.add('is-play'); });
  });

  // Mappa di Google solo al clic
  run(function () {
    var b = $('#mip-mappa-b'); if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Mani in Pasta da Giò, Via Ezio Tarantelli 43, Borello di Cesena') + '&output=embed';
      f.title = 'Mappa di Mani in Pasta da Giò'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      $('#mip-mappa').appendChild(f); b.hidden = true;
    });
  });
})();
