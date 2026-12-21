// Albero di Natale: email -> si accende -> palline con i contenuti -> stella = estrazione vera (fatta dal server Supabase).
'use strict';
const API = 'https://cnqsoavryeinmfgefvaq.supabase.co/rest/v1/rpc/';
const CHIAVE = 'sb_publishable_17ApFQcyM37KZ5WDUXha-A_MauwNc2r';   // chiave pubblica: può solo chiamare le due funzioni
const SALVA = 'natale26';                                         // gettone in localStorage, solo dopo che la persona ha lasciato l'email
const NS = 'http://www.w3.org/2000/svg';

const TIPI = {
  s: ['Cosa offro', '#c85cff'],
  a: ['Attestati', '#ffd27a'],
  q: ['Come lavoro', '#ff4fd8'],
  c: ['Ho lavorato con', '#6fd3ff'],
};
const PALLINE = [
  ['s', 'Foto per eventi e aziende', 'Convention, lanci, festival, matrimoni. Momenti veri, senza pose forzate, con immagini pronte per comunicazione e social.', '/luce/foto-video/'],
  ['c', 'Lorenzi Cleaning Service', 'Impresa di pulizie. Sito web su Wix.'],
  ['a', 'IRATA Livello 1 e Modulo A', 'Tecnico su fune certificato, con l\'abilitazione per lavorare in quota in Italia. Sicurlive Group, ottobre 2026.', '/quota/'],
  ['q', 'Osservare', 'Prima di agire guardo: la situazione, le persone, i rischi. Vale in quota e vale dietro la macchina fotografica.'],
  ['s', 'Video, spot e reel', 'Dalla ripresa al montaggio e al color grading. Una sola produzione consegnata in 9:16, 4:5, 1:1 e 16:9.', '/luce/foto-video/'],
  ['c', 'Alessio Burini', 'Artista circense. Sito web su Wix.'],
  ['a', 'ITRA Livello 2', 'Tecnico di soccorso con corde, International Technical Rescue Association. Prevent, novembre 2026.', '/quota/'],
  ['s', 'Siti web', 'Su Wix o su misura, con dominio intestato a te, pagine legali e manutenzione nel tempo.', '/luce/siti-web/'],
  ['q', 'Restare lucido', 'Sotto pressione conta la calma. Mi hanno insegnato a mantenerla.'],
  ['c', 'Michele Zoccari', 'Osteopata. Sito web su Wix e area clienti.'],
  ['a', 'Operatore Socio Sanitario', 'Qualifica da 1.010 ore, votazione 92/100. Dieci anni di assistenza.', '/cura/'],
  ['s', 'Riprese con il drone', 'Pilota con attestato europeo EASA A1/A3, categoria Open: immobili, cantieri, paesaggi, contenuti per brand.', '/luce/foto-video/'],
  ['c', 'Onoranze funebri La Luce', 'Servizi funebri. Sito web su Wix.'],
  ['q', 'Lavorare in squadra', 'Senza margine d\'errore, ognuno fa la sua parte e si fida dell\'altro.'],
  ['a', 'Croce Rossa e vigili del fuoco', 'Soccorritore in ambulanza con la Croce Rossa Italiana e vigile del fuoco volontario a Verona.', '/cura/'],
  ['c', 'Arked Partners', 'Dal 2025 al 2026 ho guidato la loro comunicazione: identità visiva, social, foto e video.'],
  ['s', 'Social e pubblicità', 'Grafiche, piano editoriale e campagne su Meta e Google, coerenti con il sito.', '/luce/'],
  ['a', 'Wix Partner', 'Partner Wix, livello Creativo.', '/luce/siti-web/'],
  ['q', 'Un referente solo', 'Sito, foto, video e social dalla stessa persona: nessuno da rincorrere.'],
  ['c', 'Festival della Missione', 'Contenuti visivi per un evento nazionale no-profit, dal 2022 al 2026.'],
];

// foto vere nei bigliettini (si caricano solo quando apri la pallina)
const FOTO = {
  'Foto per eventi e aziende': '/assets/foto/luce/galleria/02.jpg',
  'Video, spot e reel': '/assets/foto/luce/sul-set.jpg',
  'Siti web': '/natale/siti/crapanzano.jpg',
  'Lorenzi Cleaning Service': '/assets/foto/luce/siti/lorenzi.jpg',
  'Alessio Burini': '/assets/foto/luce/siti/burini.jpg',
  'Michele Zoccari': '/natale/siti/zoccari.jpg',
  'Onoranze funebri La Luce': '/assets/foto/luce/siti/laluce.jpg',
  'Arked Partners': '/assets/foto/luce/siti/arked.jpg',
};
const URL_ALBERO = 'https://www.crapanzano.work/natale/';
const TESTO_INVIO = 'Ti mando un albero di Natale da accendere. In cima c\'è una stella: chi la tocca può vincere il 30% di sconto su uno shooting fotografico.';
const CHIUSURA = new Date('2027-01-06T23:59:59+01:00');

const $ = (s) => document.querySelector(s);
// le variabili CSS si impostano con setProperty: l'attributo style è bloccato dalla Content-Security-Policy
const el = (tag, attr, vars) => { const n = document.createElementNS(NS, tag); for (const k in attr) n.setAttribute(k, attr[k]); for (const v in vars || {}) n.style.setProperty(v, vars[v]); return n; };

// --- disegno dell'albero ---
const APICE = 92, BASE = 540, MEZZA = 165;            // triangolo: apice (200,92), base larga 330
const meta = (y) => (y - APICE) / (BASE - APICE) * MEZZA;
function disegna() {
  const sagoma = $('#sagoma'), luci = $('#luci'), pall = $('#palline');
  // tre balze: prima la più bassa, così quelle sopra la coprono
  [[270, 540, 1], [170, 400, .78], [92, 250, .55]].forEach(([t, b, k]) => {
    const w = MEZZA * k;
    sagoma.append(el('path', { d: `M200 ${t} L${200 + w} ${b} Q200 ${b + 18} ${200 - w} ${b} Z`, class: 'balza' }));
  });
  sagoma.append(el('rect', { x: 186, y: 548, width: 28, height: 34, rx: 4, class: 'tronco' }));
  // ghirlanda a zig-zag con le lucine
  let d = '', n = 0;
  for (let i = 0; i < 7; i++) {
    const y1 = 130 + i * 58, y2 = y1 + 40, s = i % 2 ? 1 : -1;
    const a = [200 + s * meta(y1) * .82, y1], b = [200 - s * meta(y2) * .82, y2];
    d += `${i ? 'L' : 'M'}${a[0]} ${a[1]} Q200 ${(a[1] + b[1]) / 2 + 22} ${b[0]} ${b[1]} `;
    for (let j = 1; j < 10; j++) {
      const t = j / 10, x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * 200 + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * ((a[1] + b[1]) / 2 + 22) + t * t * b[1];
      luci.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.2, class: 'luce' }, { '--r': `${((n++ % 7) * .37).toFixed(2)}s` }));
    }
  }
  luci.prepend(el('path', { d, class: 'filo' }));
  // palline in file
  const file = [1, 2, 3, 3, 4, 4, 3];
  let k = 0;
  file.forEach((q, r) => {
    const y = 150 + r * 58, w = meta(y + 14) * .72;
    for (let i = 0; i < q; i++) {
      const x = q === 1 ? 200 : 200 - w + (2 * w) * i / (q - 1);
      const [tipo, titolo] = PALLINE[k], col = TIPI[tipo][1];
      const g = el('g', { class: 'pallina', tabindex: 0, role: 'button', 'aria-label': `${TIPI[tipo][0]}: ${titolo}`, 'data-i': k }, { '--c': col, '--d': `${(k * .06).toFixed(2)}s` });
      g.append(el('line', { x1: x, y1: y - 22, x2: x, y2: y - 12, class: 'gancio' }));
      g.append(el('circle', { cx: x, cy: y, r: 12.5, class: 'sfera' }));
      g.append(el('circle', { cx: x - 4, cy: y - 4.5, r: 3.4, class: 'riflesso' }));
      pall.append(g); k++;
    }
  });
}

// --- statistiche: Umami (anonimo, senza cookie, come il resto del sito) ---
const traccia = (nome, dati) => { try { if (window.umami) umami.track(nome, dati); } catch { /* statistiche: mai bloccare la pagina */ } };
let visibile = document.visibilityState === 'visible' ? Date.now() : 0, secondi = 0, uscita = false;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { visibile = Date.now(); return; }
  if (visibile) secondi += (Date.now() - visibile) / 1000; visibile = 0;
  if (!uscita) { uscita = true; traccia('natale-uscita', { secondi: Math.round(secondi), stella: document.body.classList.contains('stella-accesa') }); }   // una volta: il tempo passato sulla pagina
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a) return;
  traccia(a.id === 'e-wa' ? 'natale-whatsapp' : 'natale-sito', { dove: a.closest('[id]')?.id || '' });
});

// --- bigliettini ---
let ultimoFocus = null;
function apri(id) { ultimoFocus = document.activeElement; const b = $(id); b.hidden = false; b.querySelector('.chiudi').focus(); }
function chiudi(b) { b.hidden = true; ultimoFocus && ultimoFocus.focus && ultimoFocus.focus(); }
document.querySelectorAll('.bigliettino').forEach((b) => {
  b.addEventListener('click', (e) => { if (e.target === b || e.target.closest('.chiudi')) chiudi(b); });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.bigliettino:not([hidden])').forEach(chiudi); });

function mostraPallina(i) {
  const [tipo, titolo, testo] = PALLINE[i];
  $('#b-tipo').textContent = TIPI[tipo][0];
  $('#bigliettino .carta').style.setProperty('--c', TIPI[tipo][1]);
  $('#b-titolo').textContent = titolo;
  const f = $('#b-foto'); f.hidden = !FOTO[titolo]; if (FOTO[titolo]) { f.src = FOTO[titolo]; f.alt = titolo; }
  $('#b-testo').textContent = testo;
  apri('#bigliettino');
  traccia('natale-pallina', { n: i + 1, titolo });
}

// --- chiamate al server ---
// Newsletter con doppia conferma: la mail parte dal Gmail di Mattia (Apps Script), chi conferma entra nel gruppo MailerLite «Natale 2026».
const POSTA = 'https://script.google.com/macros/s/AKfycby-7g5Uq-MVi1PPjg5UH0jfM1ewYlZ5vmt4kKG6Qu038PWzPlV-VbiMZae-ylMOuveN/exec';
const posta = (corpo) => fetch(POSTA, { method: 'POST', body: JSON.stringify(corpo) }).then((r) => r.json());   // text/plain: niente preflight
async function rpc(nome, corpo) {
  const r = await fetch(API + nome, { method: 'POST', headers: { apikey: CHIAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && j.message) || 'rete');
  return j;
}

function accendi(animato) {
  document.body.classList.remove('spento');
  document.body.classList.add(animato ? 'accensione' : 'acceso');
  document.querySelectorAll('.pallina').forEach((p) => {
    p.addEventListener('click', () => mostraPallina(+p.dataset.i));
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostraPallina(+p.dataset.i); } });
  });
  const st = $('#stella'); st.setAttribute('tabindex', 0);
  const vai = () => {
    const s = salvato(), dentro = !!(s && s.gettone);
    if (Date.now() > CHIUSURA && !(s && s.esito)) return;   // estrazione chiusa: chi ha vinto ritrova comunque il suo codice
    traccia('natale-stella');
    $('#e-email').hidden = dentro; $('#e-prima').hidden = !dentro || !!(s && s.esito);
    apri('#estrazione');
    if (!dentro) $('#email').focus(); else if (s.esito) esito(s.esito, true);
  };
  st.addEventListener('click', vai);
  $('#vai-stella').addEventListener('click', vai);
  $('#fisso').addEventListener('click', vai);
  rinomina();
  st.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vai(); } });
}

const salvato = () => { try { return JSON.parse(localStorage.getItem(SALVA)); } catch { return null; } };
const salva = (o) => { try { localStorage.setItem(SALVA, JSON.stringify(o)); } catch { /* navigazione privata: pazienza */ } };

const REGOLAMENTO = 'v1-2026-12-21';   // uguale a REG_VER in _privato/legale/genera.py
$('#modulo').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#email').value.trim(), err = $('#errore'), btn = e.submitter || $('#modulo button');
  err.textContent = '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Controlla l\'email: sembra incompleta.'; return; }
  if (!$('#termini').checked) { err.textContent = 'Per accendere l\'albero spunta la casella del regolamento.'; return; }
  btn.disabled = true; btn.textContent = 'Un attimo';
  try {
    const gettone = await rpc('natale_iscriviti', { p_email: email, p_newsletter: $('#newsletter').checked, p_termini: REGOLAMENTO });
    salva({ gettone });
    if ($('#newsletter').checked) posta({ azione: 'newsletter', email, fonte: 'natale' }).catch(() => {});   // mail di conferma: se fallisce, l'albero si accende lo stesso
    traccia('natale-email', { newsletter: $('#newsletter').checked });
    document.body.classList.remove('stella-spenta'); document.body.classList.add('stella-accesa');
    $('#e-email').hidden = true; $('#estrai').click();   // esito subito dopo l'email, senza secondo tocco
  } catch (x) {
    err.textContent = x.message === 'chiuso' ? 'L\'albero è chiuso: si poteva giocare fino al 6 gennaio 2027.' : 'Non riesco a collegarmi. Riprova tra poco.';
  } finally { btn.disabled = false; btn.textContent = 'Accendi'; }
});

function esito(r, gia) {
  $('#e-email').hidden = true; $('#e-prima').hidden = true; $('#e-attesa').hidden = true; $('#e-esito').hidden = false;
  const wa = $('#e-wa'), cod = $('#e-codice');
  const invia = $('#e-esito .condividi');
  invia.classList.toggle('secondario', !!r.vinto);   // chi vince prenota prima, poi passa l'albero
  if (r.vinto) cod.after(wa); else invia.after(wa);
  if (r.vinto) {
    $('#e-k').textContent = gia ? 'Avevi già vinto' : 'Hai vinto';
    $('#e-h').innerHTML = 'Il 30% è <em>tuo.</em>';
    $('#e-p').textContent = 'Conserva questo codice: vale una volta, per la tua email, su uno shooting fotografico confermato entro il 31 marzo 2027.';
    cod.hidden = false; cod.textContent = r.codice;
    wa.hidden = false; wa.className = 'bottone'; wa.textContent = 'Prenota su WhatsApp';
    wa.href = 'https://wa.me/393514658810?text=' + encodeURIComponent('Ciao Mattia, ho vinto il 30% su uno shooting fotografico: ' + r.codice);
    document.body.classList.add('vittoria');
  } else {
    $('#e-k').textContent = gia ? 'Hai già partecipato' : 'Estrazione fatta';
    $('#e-h').innerHTML = 'Questa volta <em>no.</em>';
    $('#e-p').textContent = 'La stella però resta accesa. Manda l\'albero a qualcuno: ha la sua possibilità fino al 6 gennaio.';
    cod.hidden = true; wa.hidden = false; wa.className = 'altro'; wa.textContent = 'Hai un progetto per il 2027? Scrivimi su WhatsApp';
    wa.href = 'https://wa.me/393514658810';
  }
}

$('#estrai').addEventListener('click', async () => {
  const s = salvato(); if (!s || !s.gettone) return;
  $('#e-prima').hidden = true; $('#e-attesa').hidden = false;
  const attesa = new Promise((ok) => setTimeout(ok, 1800));   // il tempo della suspense, il risultato è già deciso dal server
  try {
    const [r] = await Promise.all([rpc('natale_estrai', { p_token: s.gettone }), attesa]);
    salva({ ...s, esito: r });
    if (r.vinto && !r.gia) posta({ azione: 'natale-vincita', gettone: s.gettone }).catch(() => {});   // shortcut: se la chiamata fallisce la mail non parte; il codice resta sullo schermo e sul server
    rinomina();
    traccia('natale-estrazione', { vinto: !!r.vinto, gia: !!r.gia });
    esito(r, r.gia);
  } catch (x) {
    $('#e-attesa').hidden = true; $('#e-prima').hidden = false;
    $('#estrai').textContent = x.message === 'chiuso' ? 'Estrazione chiusa' : 'Riprova';
  }
});

// intro: il video sale dalla base alla stella con tre frasi, in cima gli auguri e il pulsante per l'albero
const intro = $('#intro'), film = $('#intro-video'), frasi = [...intro.querySelectorAll('.frase')], salta = $('#salta');
const fineIntro = () => {
  if (!intro.isConnected || intro.classList.contains('via')) return;
  intro.classList.add('via'); document.body.classList.add('dopo-intro');
  setTimeout(() => intro.remove(), 1200);
};
const auguri = () => {
  if (intro.classList.contains('fine')) return;
  traccia(film.ended ? 'natale-intro-vista' : 'natale-intro-saltata', { secondo: Math.round(film.currentTime) });
  if (!film.ended) { film.pause(); intro.classList.add('saltato'); }   // «Salta»: al posto del video l'ultimo fotogramma, con la stella accesa
  frasi.forEach((f) => f.classList.remove('vista'));
  intro.classList.remove('buio'); intro.classList.add('fine');
  $('#auguri').hidden = false; $('#entra').focus({ preventScroll: true });
};
const tick = () => {
  if (intro.classList.contains('fine')) return;   // un fotogramma già in coda non deve riaccendere le frasi dopo «Salta»
  const t = film.currentTime; let buio = false;
  frasi.forEach((f) => { const v = t >= +f.dataset.da && t < +f.dataset.a; f.classList.toggle('vista', v); buio = buio || v; });
  if (t >= +frasi[2].dataset.da && !salta.classList.contains('bottone')) { salta.className = 'salta bottone presto'; salta.textContent = 'Prova a vincere il 30%'; }
  intro.classList.toggle('buio', buio);
  if (!film.paused && !film.ended) requestAnimationFrame(tick);
};
if (matchMedia('(prefers-reduced-motion: reduce)').matches || Date.now() > CHIUSURA) intro.remove();   // a estrazione chiusa gli auguri col 30% non hanno senso
else {
  film.addEventListener('play', () => requestAnimationFrame(tick));
  film.addEventListener('ended', auguri);
  film.addEventListener('error', fineIntro, true);
  salta.addEventListener('click', () => { if (salta.classList.contains('presto')) { traccia('natale-entra', { presto: true }); fineIntro(); } else auguri(); });
  $('#entra').addEventListener('click', () => { traccia('natale-entra'); fineIntro(); });
  const p = film.play(); if (p) p.catch(fineIntro);   // autoplay bloccato: si entra subito nella pagina
  setTimeout(auguri, 25000);                          // rete lenta: non tenere nessuno fermo
}

// chi ha già giocato rivede il risultato; sul telefono il pulsante resta in basso finché quello vero non è sullo schermo
function rinomina() {
  const s = salvato(), t = s && s.esito ? 'Rivedi il tuo risultato' : 'Accendi la stella';
  $('#vai-stella').textContent = t; const f = $('#fisso'); if (f) f.textContent = t;
}
new IntersectionObserver(([e]) => { const f = $('#fisso'); if (f) f.hidden = e.isIntersecting; }).observe($('#acceso .azioni'));

// condividere: il menu del telefono, altrimenti WhatsApp (un link, nessun caricamento di terzi)
document.querySelectorAll('.condividi').forEach((b) => b.addEventListener('click', async () => {
  const dove = b.closest('[id]')?.id || '';
  if (navigator.share) {
    try { await navigator.share({ title: 'Manca una luce: la tua', text: TESTO_INVIO, url: URL_ALBERO }); traccia('natale-condividi', { dove, come: 'menu' }); } catch { /* annullato */ }
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(TESTO_INVIO + ' ' + URL_ALBERO), '_blank', 'noopener');
    traccia('natale-condividi', { dove, come: 'whatsapp' });
  }
}));

// conto alla rovescia: una luce per giorno dal 20 dicembre al 6 gennaio, quella di oggi cala con le ore
const INIZIO = new Date('2026-12-20T00:00:00+01:00');
const lampadine = Array.from({ length: Math.round((CHIUSURA - INIZIO) / 864e5) }, (_, i) => {
  const b = document.createElement('span'); b.className = 'bulbo';
  b.style.setProperty('--c', Object.values(TIPI)[i % 4][1]); $('#giorni').append(b); return b;
});
const due = (n) => String(n).padStart(2, '0');
function tempo() {
  const ora = Date.now(), resto = CHIUSURA - ora, oggi = (ora - INIZIO) / 864e5;
  lampadine.forEach((b, i) => {
    b.classList.toggle('spenta', resto <= 0 || i < Math.floor(oggi));
    b.classList.toggle('oggi', resto > 0 && i === Math.floor(oggi));
    if (i === Math.floor(oggi)) b.style.setProperty('--v', (1 - (oggi % 1)).toFixed(3));
  });
  if (resto <= 0) { spegni(); return; }
  const s = Math.floor(resto / 1000), parti = [[Math.floor(s / 86400), 'giorni'], [Math.floor(s / 3600) % 24, 'ore'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']];
  $('#orologio').replaceChildren(...parti.map(([n, u]) => { const x = document.createElement('span'); x.append(due(n)); const m = document.createElement('small'); m.textContent = u; x.append(m); return x; }));
}
// dopo il 6 gennaio la pagina resta come saluto: albero spento, niente estrazione, fuori da Google
function spegni() {
  if (document.body.classList.contains('chiusa')) return;
  document.body.classList.add('chiusa', 'spento');
  $('#conto').textContent = 'Natale 2026';
  $('#acceso > .k').textContent = 'Estrazione chiusa';
  $('#acceso h1').innerHTML = 'L\'albero si è <em>spento.</em>';
  $('#acceso > p:not(.k):not(.nota)').textContent = 'L\'estrazione si è chiusa il 6 gennaio. Grazie a chi ha acceso la stella: ci vediamo il prossimo Natale. Le palline restano, se vuoi guardarci dentro.';
  $('.tempo > .k').textContent = 'Tutte le luci si sono spente';
  $('#orologio').hidden = true;
  $('.azioni').replaceChildren(Object.assign(document.createElement('a'), { className: 'bottone', href: '/', textContent: 'Guarda i miei lavori' }));
  $('#acceso .nota').hidden = true;
  $('#fisso').remove();
  const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.append(m);
}
tempo(); setInterval(tempo, 1000);

disegna();
const prima = salvato();
document.body.classList.add(prima && prima.gettone ? 'stella-accesa' : 'stella-spenta');
accendi(!(prima && prima.gettone));
if (prima && prima.gettone) traccia('natale-ritorno');
