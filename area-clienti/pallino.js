// Pallino dell'area clienti su tutte le pagine del sito. Anonimo per chi non è connesso; con la sua immagine per chi è entrato
// nell'area con «Resta connesso» spuntato (dati in sessionStorage, scritti da clienti.js). Un clic apre un piccolo pannello.
(function () {
  if (location.pathname.indexOf('/area-clienti') === 0 || document.querySelector('.pallino-cliente')) return;
  var en = document.documentElement.lang === 'en', d = null;
  try { d = sessionStorage.getItem('areaClienteChiave') && JSON.parse(sessionStorage.getItem('areaClientePallino') || 'null'); } catch (e) {}
  var T = en
    ? { aria: 'Client area', entra: 'Sign in to your personal area', apri: 'Open your area', esci: 'Exit', ciao: 'Hello', nota: 'No personal area? It means you are not a client yet.', chiedi: 'Ask for one', resto: ' and get your free personalised quote.', ogg: 'Free personalised quote request' }
    : { aria: 'Area clienti', entra: 'Accedi alla tua area personale', apri: 'Apri la tua area', esci: 'Esci', ciao: 'Ciao', nota: 'Non hai un\'area personale? Vuol dire che non sei ancora cliente.', chiedi: 'Richiedine una', resto: ' e ricevi il tuo preventivo personalizzato gratuito.', ogg: 'Richiesta preventivo personalizzato gratuito' };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };

  var l = el('link'); l.rel = 'stylesheet'; l.href = '/area-clienti/pallino.css'; document.head.appendChild(l);

  var b = el('button', 'pallino-cliente'); b.type = 'button';
  b.setAttribute('aria-label', T.aria + (d && d.nome ? ', ' + d.nome : '')); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
  if (d && d.img && /^data:image\/(jpeg|png|webp);base64,/.test(d.img)) { var i = el('img'); i.src = d.img; i.alt = ''; b.appendChild(i); }
  else if (d) b.textContent = String(d.iniziali || '').slice(0, 2);
  else {   // persona anonima
    var s = 'http://www.w3.org/2000/svg', v = document.createElementNS(s, 'svg'); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('aria-hidden', 'true');
    var c = document.createElementNS(s, 'circle'); c.setAttribute('cx', 12); c.setAttribute('cy', 9); c.setAttribute('r', 4.2);
    var p = document.createElementNS(s, 'path'); p.setAttribute('d', 'M3.8 21c.6-4.4 4-6.6 8.2-6.6s7.6 2.2 8.2 6.6z');
    v.appendChild(c); v.appendChild(p); b.appendChild(v);
  }

  var q = el('div', 'pallino-pannello'); q.setAttribute('role', 'dialog'); q.setAttribute('aria-label', T.aria); q.hidden = true;
  if (d) {
    q.appendChild(el('p', 'pallino-titolo', T.ciao + (d.nome ? ' ' + d.nome : '') + '.'));
    var a = el('a', 'pallino-voce', T.apri); a.href = '/area-clienti/'; q.appendChild(a);
    var x = el('button', 'pallino-esci', T.esci); x.type = 'button';
    x.addEventListener('click', function () { try { sessionStorage.removeItem('areaClienteChiave'); sessionStorage.removeItem('areaClientePallino'); } catch (e) {} location.reload(); });
    q.appendChild(x);
  } else {
    var e = el('a', 'pallino-voce', T.entra); e.href = '/area-clienti/'; q.appendChild(e);
    var n = el('p', 'pallino-nota', T.nota + ' '), m = el('a', '', T.chiedi);
    m.href = 'mailto:crapanzano.work@gmail.com?subject=' + encodeURIComponent(T.ogg);
    n.appendChild(m); n.appendChild(document.createTextNode(T.resto)); q.appendChild(n);
  }

  var chiudi = function () { q.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', function (ev) { ev.stopPropagation(); q.hidden = !q.hidden;
    if (testata) { var r = b.getBoundingClientRect(); q.style.position = 'absolute'; q.style.top = r.bottom + scrollY + 10 + 'px'; q.style.right = Math.max(14, document.documentElement.clientWidth - r.right) + 'px'; }
    b.setAttribute('aria-expanded', String(!q.hidden)); });
  q.addEventListener('click', function (ev) { ev.stopPropagation(); });
  document.addEventListener('click', chiudi);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { chiudi(); b.focus(); } });
  // dove c'è un'intestazione il pallino ne fa parte, così non copre lingua e menu; altrove resta fisso in alto a destra
  var testata = document.querySelector('.topbar__right, header.capo');
  if (testata) b.classList.add('in-testata');
  (testata || document.body).appendChild(b); document.body.appendChild(q);
})();
