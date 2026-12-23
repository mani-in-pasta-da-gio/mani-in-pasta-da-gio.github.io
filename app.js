// Mani in Pasta da Giò. Ogni blocco è isolato: se uno si rompe, gli altri vanno avanti.
(function () {
  'use strict';
  function run(f) { try { f(); } catch (e) { console.error(e); } }
  var D = document, html = D.documentElement, MP = window.MP || {}, rm = matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || D).querySelectorAll(s)); }
  function calm() { return rm.matches || html.classList.contains('calm'); }
  function cl(x) { return Math.min(1, Math.max(0, x)); }
  var stretto = matchMedia('(max-width:899px)');

  // offerte: scegli la sera, i pannelli che valgono si aprono
  run(function () {
    var box = $('#mp-pan'); if (!box) return;
    var gg = $$('.mp-gg button'), pn = $$('.mp-pn', box), r = $('#mp-off-r'), G = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'], oggi = 0, base = '';
    function scegli(g) {
      var d = new Date(base + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + (g - oggi + 7) % 7); var ymd = d.toISOString().slice(0, 10), ferie = (MP.chiusure || []).indexOf(ymd) > -1, marg = false;
      pn.forEach(function (x) {
        var k = x.getAttribute('data-off'), fino = x.getAttribute('data-fino'); x.hidden = !!fino && base > fino;
        var si = !ferie && (k === 'ayce' ? g === 4 : k === 'settimana' ? g < 5 : ymd <= fino); if (k === 'margherita') marg = si;
        x.classList.toggle('is-no', !si); var b = $('.mp-pn-b', x); b.tabIndex = si ? -1 : 0; b.setAttribute('aria-hidden', si);
      });
      var viste = pn.filter(function (x) { return !x.hidden; }), su = viste.filter(function (x) { return !x.classList.contains('is-no'); }).length, chiuse = viste.length - su;
      box.style.gridTemplateColumns = viste.map(function (x) { return (su ? x.classList.contains('is-no') ? 1 : (7 - chiuse) / su : 7 / viste.length) + 'fr'; }).join(' '); box.classList.toggle('is-solo', su === 1);
      gg.forEach(function (b, i) { b.setAttribute('aria-pressed', i === g); b.classList.toggle('is-oggi', i === oggi); });
      var chi = g === oggi ? 'Stasera' : G[g], m = marg ? ', la Margherita 5 €' : '';
      if (MP.prezzi) MP.prezzi({ g: g, oggi: g === oggi, ferie: ferie, marg: marg, nome: G[g] });
      r.textContent = ferie ? chi + ' Giò è chiuso per ferie.' : g === 4 ? chi + ' ogni pizza 7,50 €' + m + '. Oppure 17 € e mangi quante pizze vuoi.' : g < 5 ? chi + ' ogni pizza 7,50 €' + m + '.' : chi + (marg ? ' la Margherita 5 €, le altre al prezzo del menu.' : ' valgono i prezzi del menu.');
    }
    MP.scegli = scegli;
    MP.settimana = function (g, ymd) { oggi = g; base = ymd; scegli(g); };
    gg.forEach(function (b, i) { b.addEventListener('click', function () { scegli(i); }); });
    pn.forEach(function (x) { $('.mp-pn-b', x).addEventListener('click', function () { var k = x.getAttribute('data-off'); scegli(k === 'ayce' ? 4 : oggi < 5 ? oggi : 0); }); });
  });

  // menu: il prezzo solito viene tagliato e sotto compare quello della sera scelta
  run(function () {
    var box = $('#mp-prezzi'); if (!box) return; var t = $('p', box), b = $('button', box), v = $$('.mp-voce > b[data-off-m],.mp-voce > b[data-off-s]'), prima = '';
    v.forEach(function (x) { x._p = x.textContent; });
    var io = 'IntersectionObserver' in window && !calm() ? new IntersectionObserver(function (e) { var n = 0; e.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); x.target.style.setProperty('--r', Math.min(n++, 9) * 70 + 'ms'); x.target.classList.add('is-tagliato'); }); }, { rootMargin: '-70px 0px -9% 0px' }) : null;
    MP.prezzi = function (s) {
      var sett = !s.ferie && s.g < 5, k = [sett, s.marg].join(), chi = s.oggi ? 'Stasera' : s.nome;
      box.hidden = false; t.innerHTML = s.ferie ? chi + ' Giò è chiuso per ferie.' : '<b>' + chi + (sett ? ' ogni pizza a 7,50 €' + (s.marg ? ', la Margherita a 5 €' : '') : s.marg ? ' la Margherita a 5 €' : ' valgono i prezzi del menu') + '.</b> ' + (s.g === 4 ? 'Oppure 17 € dalle 19 alle 21 e mangi quante pizze vuoi. ' : '') + (sett || s.marg ? 'Mangiando in sala.' : '');
      b.textContent = sett ? 'E nel weekend?' : 'E dal lunedì al venerdì?'; b.onclick = function () { MP.scegli(sett ? 5 : 0); };
      if (k === prima) return; prima = k;
      v.forEach(function (x) {
        var off = x.getAttribute('data-off-m') ? s.marg && x.getAttribute('data-off-m') : sett && x.getAttribute('data-off-s'); if (io) io.unobserve(x);
        x.classList.remove('is-tagliato'); x.classList.toggle('is-off', !!off); if (!off) { x.textContent = x._p; return; }
        x.innerHTML = '<s><span class="mp-sr">Prezzo solito </span>' + x._p + '</s><ins><span class="mp-sr">In offerta </span>' + off + ' €</ins>'; if (io) io.observe(x); else x.classList.add('is-tagliato');
      });
    };
  });

  // ora di Roma: aperto o chiuso, offerta di oggi
  run(function () {
    var APRE = 1050, CHIUDE = 1260, G = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
    function dipingi() {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      var g = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday), m = o.hour * 60 + +o.minute, ymd = o.year + '-' + o.month + '-' + o.day;
      var ferie = (MP.chiusure || []).indexOf(ymd) > -1, ap = !ferie && m >= APRE && m < CHIUDE;
      var t = ferie ? 'Oggi chiuso per ferie' : ap ? 'Aperto adesso, fino alle 21:00' : m < APRE ? 'Chiuso adesso, apre alle 17:30' : 'Chiuso adesso, apre domani alle 17:30';
      var a = $('#mp-stato'); if (a) { a.classList.toggle('is-open', ap); $('span', a).textContent = t; }
      var tra = $('#mp-tra'); if (tra) {
        var min = function (n) { var h = Math.floor(n / 60), r = n % 60; return (h ? h + (h === 1 ? ' ora' : ' ore') : '') + (h && r ? ' e ' : '') + (r || !h ? r + (h ? '' : r === 1 ? ' minuto' : ' minuti') : ''); };
        tra.textContent = ferie ? 'Oggi' : ap ? 'Aperti ancora' : m < APRE ? 'Si apre tra' : 'Si riapre domani'; $('#mp-tra2').textContent = ferie ? 'chiuso per ferie' : ap ? min(CHIUDE - m) : m < APRE ? min(APRE - m) : 'alle 17:30';
        $('#mp-serata').style.setProperty('--t', ap ? ((m - APRE) / (CHIUDE - APRE)).toFixed(3) : 0);
      }
      if (MP.oggi !== ymd) { MP.oggi = ymd; if (MP.settimana) MP.settimana(g, ymd); }
    }
    dipingi(); setInterval(dipingi, 30000);
  });

  // finestre: menu del sito e video
  run(function () {
    D.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-open]'), c = ev.target.closest('[data-close]');
      if (a) { var d = D.getElementById(a.getAttribute('data-open')); d.showModal(); var v = $('video', d); if (v) v.play().catch(function () {}); }
      if (c) c.closest('dialog').close();
      if (ev.target.classList && ev.target.classList.contains('mp-tv')) ev.target.close();
    });
    $$('dialog').forEach(function (d) { d.addEventListener('close', function () { var v = $('video', d); if (v) v.pause(); }); });
  });

  run(function () {
    var b = $('#mp-calm'); function dillo() { var on = html.classList.contains('calm'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Riattiva le animazioni' : 'Ferma le animazioni'; } dillo();
    b.addEventListener('click', function () { var on = html.classList.toggle('calm'); try { sessionStorage.setItem('mp-calm', on ? '1' : '0'); } catch (e) {} location.reload(); });
  });

  // comparse
  run(function () {
    var r = $$('[data-r]'); if (!('IntersectionObserver' in window)) return r.forEach(function (x) { x.classList.add('is-in'); });
    var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add('is-in'); io.unobserve(x.target); } }); }, { threshold: .15 }); r.forEach(function (x) { io.observe(x); });
  });

  // menu: categorie, voglie, ricerca
  run(function () {
    var box = $('#mp-cats'); if (!box) return;
    var cats = $$('.mp-cat', box), tabs = $$('.mp-tab'), q = $('#mp-q'), es = $('#mp-esito'), via = $('#mp-via'), vuoto = $('#mp-vuoto'), tutte = $('#mp-tutte'), chips = $$('button[data-voglia]'), S = { cat: 'classiche', v: [], q: '', aperto: false };
    function piano(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    var voci = $$('.mp-voce', box); voci.forEach(function (x) { x._q = piano(x.getAttribute('data-q')); x._t = x.getAttribute('data-t').split(' '); }); var ing = $$('[data-k]', box);
    function va(x, v, w) { return v.every(function (k) { return x._t.indexOf(k) > -1; }) && w.every(function (p) { return x._q.indexOf(p) > -1; }); }
    function dipingi() {
      var filtra = S.v.length || S.q, n = 0, w = piano(S.q).split(/\s+/).filter(Boolean), corto = stretto.matches && !filtra && !S.aperto;
      cats.forEach(function (c) {
        var mia = c.getAttribute('data-cat') === S.cat, k = 0;
        $$('.mp-voce', c).forEach(function (x, i) { var ok = filtra ? va(x, S.v, w) : mia && !(corto && i >= 8); x.hidden = !ok; if (ok) k++; });
        c.hidden = !k; n += k;
        if (mia && !filtra) { var tot = $$('.mp-voce', c).length; tutte.hidden = !(corto && tot > 8); $('span', tutte).textContent = 'Mostra tutte, ' + tot + ' voci'; }
      });
      if (filtra) tutte.hidden = true; vuoto.hidden = n > 0; es.textContent = filtra && n ? n + (n === 1 ? ' voce trovata' : ' voci trovate') : ''; via.hidden = !filtra;
      tabs.forEach(function (t) { t.setAttribute('aria-current', !filtra && t.getAttribute('data-cat') === S.cat); });
      chips.forEach(function (c) { var k = c.getAttribute('data-voglia'), su = S.v.indexOf(k) > -1, u = su ? S.v : S.v.concat(k), m = voci.filter(function (x) { return va(x, u, w); }).length; c.setAttribute('aria-pressed', su); c.disabled = !su && !m; $('sup', c).textContent = m; });
      ing.forEach(function (x) { x.classList.toggle('is-si', x.getAttribute('data-k').split(' ').some(function (k) { return S.v.indexOf(k) > -1; })); });
    }
    function pulisci() { S.v = []; S.q = q.value = ''; }
    tabs.forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); S.cat = t.getAttribute('data-cat'); pulisci(); S.aperto = false; dipingi(); if (stretto.matches) t.parentNode.scrollTo({ left: t.offsetLeft - 20, behavior: calm() ? 'auto' : 'smooth' }); var l = $('.mp-men').getBoundingClientRect(); if (l.top < 0) scrollTo({ top: l.top + scrollY - 62, behavior: 'instant' }); }); });
    chips.forEach(function (c) { c.addEventListener('click', function () { var k = c.getAttribute('data-voglia'), i = S.v.indexOf(k); if (i > -1) S.v.splice(i, 1); else S.v.push(k); dipingi(); }); });
    via.addEventListener('click', function () { pulisci(); dipingi(); q.focus({ preventScroll: true }); });
    $$('a[data-voglia]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); pulisci(); S.v = [a.getAttribute('data-voglia')]; dipingi(); var h = $('#mp-menu-t'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); scrollTo({ top: h.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); }); });
    q.addEventListener('input', function () { S.q = q.value.trim(); dipingi(); });
    tutte.addEventListener('click', function () { S.aperto = true; dipingi(); });
    stretto.addEventListener('change', dipingi); dipingi();
  });

  // Giò al lavoro: un gesto alla volta, quando finisce si apre il successivo
  run(function () {
    var box = $('#mp-clips'); if (!box) return; var li = $$('.mp-clip', box), ora = 0, visto = false;
    function apri(k, suona) {
      ora = k; box.style.gridTemplateColumns = li.map(function (x, i) { return i === k ? (stretto.matches ? '5fr' : '4fr') : '1fr'; }).join(' ');
      li.forEach(function (x, i) { var v = $('video', x), su = i === k; x.classList.toggle('is-su', su); $('button', x).setAttribute('aria-pressed', su); if (su && suona) { v.currentTime = 0; v.play().catch(function () {}); } else v.pause(); });
    }
    li.forEach(function (x, i) {
      var v = $('video', x); $('button', x).addEventListener('click', function () { if (i !== ora) apri(i, true); else if (v.paused) v.play().catch(function () {}); else v.pause(); });
      v.addEventListener('timeupdate', function () { x.style.setProperty('--t', (v.currentTime / (v.duration || 5)).toFixed(3)); });
      v.addEventListener('ended', function () { if (calm()) v.currentTime = 0; else if (visto) apri((i + 1) % 3, true); });
    });
    apri(0, false); if (calm()) return;
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting; var v = $('video', li[ora]); if (visto) v.play().catch(function () {}); else v.pause(); }, { threshold: .3 }).observe(box);
  });

  run(function () {
    var b = $('#mp-mappa-b'); if (!b) return; b.addEventListener('click', function () { var f = D.createElement('iframe'); f.title = 'Mappa: Via Ezio Tarantelli 43, Borello di Cesena'; f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Mani in Pasta da Giò, Via Ezio Tarantelli 43, Borello, Cesena') + '&output=embed'; $('#mp-mappa').append(f); b.remove(); });
  });

  // parole della recensione che si accendono
  var parole = [];
  run(function () { var p = $('[data-parole]'); if (!p || calm()) return; var t = p.textContent.split(' '); p.textContent = ''; t.forEach(function (w, i) { var s = D.createElement('span'); s.className = 'mp-par'; s.textContent = w; p.append(s, i < t.length - 1 ? ' ' : ''); parole.push(s); }); });

  // un solo ascoltatore di scorrimento per testata, barra, apertura, foto e clip
  run(function () {
    var h = $('#mp-hdr'), su = $('.mp-su'), barra = $('.mp-barra'), foto = $('#mp-foto'), giro = $('.mp-punti', h), met = $('#metro'), tick = 0;
    function muovi() {
      tick = 0; var y = scrollY, H = innerHeight; h.classList.toggle('is-giu', y > 30); barra.classList.toggle('is-su', y > H * .7 || !su);
      if (calm() || !su) return;
      giro.style.setProperty('--giro', (y * .05).toFixed(1) + 'deg');
      if (y < H * 1.3) su.style.setProperty('--p', cl(y / H).toFixed(4));
      var b = foto.getBoundingClientRect(); if (b.top < H && b.bottom > 0) foto.style.setProperty('--x', (-(foto.firstChild.offsetWidth - innerWidth) * cl((H - b.top) / (H + b.height))).toFixed(1));
      if (parole.length) { var p = parole[0].parentNode.getBoundingClientRect(), k = cl((H * .88 - p.top) / (H * .5)) * (parole.length + 1); parole.forEach(function (s, i) { s.style.setProperty('--v', cl(k - i).toFixed(2)); }); }
    }
    // profondità in apertura: il mouse sposta titolo, Giò e pizza a velocità diverse
    if (su && !calm() && matchMedia('(hover:hover)').matches) { var tx = 0, ty = 0, cx = 0, cy = 0, rm2 = 0; var passo = function () { rm2 = 0; cx += (tx - cx) * .09; cy += (ty - cy) * .09; su.style.setProperty('--mx', cx.toFixed(3)); su.style.setProperty('--my', cy.toFixed(3)); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .004) rm2 = requestAnimationFrame(passo); }; su.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!rm2) rm2 = requestAnimationFrame(passo); }); }
    function chiedi() { if (!tick) tick = requestAnimationFrame(muovi); } addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', chiedi); muovi();
  });

  // ---------- il conto della pizza al metro
  var M = { n: 4, tipo: 'margherita' };
  run(function () {
    var o = $('#mp-n'); if (!o) return; var a = $('#mp-meno'), b = $('#mp-piu'), f = $('#mp-frase'), r = $$('input[name=mp-tipo]'), nomi = { pomodoro: 'al pomodoro', margherita: 'margherita', farcita: 'farcita', super: 'super farcita' };
    function dipingi() {
      var x = r.filter(function (i) { return i.checked; })[0], mt = M.n / 2; M.tipo = x.value; o.textContent = M.n; a.disabled = M.n < 2; b.disabled = M.n > 11;
      f.innerHTML = (M.n === 1 ? 'Ti serve ' : mt <= 1 ? 'Vi serve ' : 'Vi servono ') + '<b>' + (mt === .5 ? 'mezzo metro' : String(mt).replace('.', ',') + (mt === 1 ? ' metro' : ' metri')) + '</b> di pizza ' + nomi[M.tipo] + ', circa <b>' + (M.n * x.getAttribute('data-p')) + ' €</b>.';
      M.sveglia && M.sveglia();
    }
    a.addEventListener('click', function () { M.n--; dipingi(); }); b.addEventListener('click', function () { M.n++; dipingi(); }); r.forEach(function (i) { i.addEventListener('change', dipingi); }); dipingi();
  });

  // ---------- la scena in 3D
  run(function () {
    var s1 = $('#scena'), s2 = $('#metro'); if (!s1 || calm()) return;
    var c = D.createElement('canvas'), ok = false; try { ok = !!c.getContext('webgl2'); } catch (e) {} if (!ok) return;
    s1.classList.add('is-viva'); s2.classList.add('is-viva');
    var t1 = $('#mp-tela-1'), t2 = $('#mp-tela-2'), passi = $$('.mp-passi li'), tac = $$('.mp-tacche i'), F = $('.mp-sc-f'), A = null, dove = null, p = 0, pt = 0, all = 0, raf = 0, prima = 0, fermo = 0, LIV = [1.25, 1.05, .9, .75], liv = 0, tempi = [], base = 0, basta = 0, dpr = Math.min(devicePixelRatio || 1, LIV[0]), via = $('#mp-via-sc');
    var SOGLIE = [0, .11, .32, .485, .61, .715, .90, 1.0001];
    function quanto(s) { var b = s.getBoundingClientRect(); return cl(-b.top / Math.max(1, b.height - innerHeight)); }
    function testi(v) { var k = 0; while (k < 6 && v >= SOGLIE[k + 1]) k++; passi.forEach(function (l, i) { l.classList.toggle('is-ora', i === k); l.classList.toggle('is-prima', i < k); }); tac.forEach(function (t, i) { t.style.setProperty('--t', cl((v - SOGLIE[i]) / (SOGLIE[i + 1] - SOGLIE[i])).toFixed(3)); }); via.classList.toggle('is-via', k === 6); F.style.setProperty('--fuoco', (cl((v - .70) / .06) * (1 - cl((v - .90) / .05))).toFixed(3)); }
    function monta(t) { if (dove !== t) { t.append(A.canvas); dove = t; } var w = t.clientWidth, h = t.clientHeight; if (A._w !== w || A._h !== h || A._d !== dpr) { A.misura(w, h, dpr); A._w = w; A._h = h; A._d = dpr; } }
    function inVista(t) { var b = t.getBoundingClientRect(); return b.bottom > -40 && b.top < innerHeight + 40; }
    // obiettivo 60 immagini al secondo: se il dispositivo non ci arriva scende la risoluzione; se non serve a niente torna com'era
    function ritmo(ms) {
      if (basta || tempi.push(ms) < 20) return; var m = tempi.sort(function (a, b) { return a - b; })[10]; tempi = []; if (m < 19) return; if (!base) base = m;
      if (liv < LIV.length - 1) liv++; else { basta = 1; if (m > base * .93) liv = 0; } dpr = Math.min(devicePixelRatio || 1, LIV[liv]);
    }
    via.addEventListener('click', function (e) { e.preventDefault(); var o = $('#offerte'), t = $('#mp-off-t'); scrollTo({ top: o.getBoundingClientRect().top + scrollY - 40, behavior: 'instant' }); t.tabIndex = -1; t.focus({ preventScroll: true }); });
    function giro(ora) {
      raf = 0; var ms = ora - prima, dt = Math.min(.05, ms / 1000 || .016); prima = ora; var vivo = false;
      if (inVista(t1.parentNode)) {
        pt = quanto(s1); p += (pt - p) * (1 - Math.pow(.0008, dt)); if (Math.abs(pt - p) < .0004) p = pt; testi(p);
        if (A) { monta(t1); A.tonda(p, ora / 1000, dt); var P = A.S.poke; vivo = p !== pt || p < .12 || (p > .7 && p < .96) || Math.abs(P.k - P.tk) > .004 || (P.tk && p < .36); }
        else vivo = p !== pt;
      } else if (A && inVista(t2)) {
        monta(t2); var b = t2.getBoundingClientRect(), v = stretto.matches ? cl((innerHeight * .75 - b.top) / (innerHeight * .5)) : cl((innerHeight * .25 - s2.getBoundingClientRect().top) / (innerHeight * .95));
        all += (v - all) * (1 - Math.pow(.002, dt)); if (Math.abs(v - all) < .002) all = v; var mosso = A.metro(M.n / 2, M.tipo, all, ora / 1000, dt); fermo = mosso || all !== v || M.tocco > ora ? 0 : fermo + 1; vivo = fermo < 40;
      }
      if (A && vivo && ms < 250) ritmo(ms);
      if (vivo) sveglia();
    }
    function sveglia() { if (!raf) { raf = requestAnimationFrame(giro); } }
    M.sveglia = function () { fermo = 0; M.tocco = performance.now() + 900; sveglia(); };
    addEventListener('scroll', sveglia, { passive: true }); addEventListener('resize', sveglia); sveglia();
    // la pasta affonda sotto il dito
    function punta(e, giu) { if (!A || p > .36) return; var b = t1.getBoundingClientRect(); A.tocca((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, giu); sveglia(); }
    t1.addEventListener('pointermove', function (e) { punta(e, e.buttons || e.pointerType !== 'mouse' ? 1 : .62); }); t1.addEventListener('pointerdown', function (e) { punta(e, 1); }); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { t1.addEventListener(n, function (e) { if (A) { if (n === 'pointerup' && e.pointerType === 'mouse') punta(e, .62); else A.lascia(); sveglia(); } }); });
    function statico() { s1.classList.remove('is-viva'); s2.classList.remove('is-viva'); A = null; }
    function carica() {
      if (carica.x) return; carica.x = 1; var s = D.createElement('script'); s.src = MP.scena;
      s.onload = function () { D.fonts.load('50px Bowlby').catch(function () {}).then(function () { try { var N = window.MipScena.avvia({ leggero: stretto.matches }); N.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); statico(); }); return N.scalda().then(function () { A = N; monta(t1); A.tonda(p, 0, .016); sveglia(); }); } catch (e) { console.error(e); statico(); } }).catch(function (e) { console.error(e); statico(); }); };
      s.onerror = statico; D.body.append(s);
    }
    if (D.readyState === 'complete') setTimeout(carica, 500); else addEventListener('load', function () { setTimeout(carica, 500); }); addEventListener('scroll', carica, { once: true, passive: true });
  });
})();
