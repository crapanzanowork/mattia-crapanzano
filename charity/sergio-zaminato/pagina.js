// Pagina del libro di Sergio Zaminato: libro che si apre con lo scroll, volo dell'ape sulle 27 tappe, album da sfogliare
'use strict';

const VIDEO_YT = 'hiw1EckMIN4';

// [anno, pianta (= file in img/piante e album in img/foto), nome del fiore, attività, azione di maggior rilievo]
const TAPPE = [
  [1976, 'lavanda', 'Lavanda', 'Terremoto in Friuli, cantiere 1 a Magnano in Riviera', true],
  [1980, 'biancospino', 'Biancospino', 'ASPEA Padova, Associazione Sportiva Paraplegici ed Affiliati: allenatore', true],
  [1980, 'menta', 'Menta', 'Protezione Civile ANA e fondatore della Protezione Civile di Villa del Conte', true],
  [1985, 'calendula', 'Calendula', 'Notte di Natale: cioccolata e brulè', false],
  [1993, 'acacia', 'Acacia', 'Batterie usate, casa per casa', false],
  [1999, 'girasole', 'Girasole', 'Kosovo, «Missione Arcobaleno» per i profughi di guerra', true],
  [2000, 'crisantemo', 'Crisantemo', 'Auschwitz, la gita del millennio', false],
  [2002, 'coriandolo', 'Coriandolo', 'Befana e «Brusemo a vecia»', false],
  [2002, 'ciclamino', 'Ciclamino', 'Sul Monte Grappa coi ragazzi delle scuole', true],
  [2003, 'ciliegio', 'Ciliegio', 'Monumento alla solidarietà e al volontariato alpino', false],
  [2005, 'tiglio', 'Tiglio', 'Guerra nei Balcani, missioni di pace in Bosnia', true],
  [2008, 'verbena', 'Verbena', 'Pozzi a giostra in Camerun, raccolta tappi', false],
  [2009, 'erica', 'Erica', 'Terremoto a L’Aquila, campo di Rocca di Cambio', true],
  [2009, 'timo', 'Timo', 'Batimarso, la tradizione', false],
  [2009, 'rosa-selvatica', 'Rosa selvatica', 'Premio al seminatore, Villa Breda', true],
  [2012, 'rosmarino', 'Rosmarino', 'Strozega de Vilazan (Trento) e i palloncini di Santa Lucia', false],
  [2013, 'castagno', 'Castagno', 'Paralimpici, Coppa Italia di calciobalilla', false],
  [2015, 'malva', 'Malva', 'Albero solare e minieolico', false],
  [2016, 'melo', 'Melo', 'Terremoto nelle Marche, colletta per Arquata', false],
  [2017, 'borraggine', 'Borragine', 'Eccidio del 29 aprile ’45, marcia rievocativa', true],
  [2018, 'gelsomino', 'Gelsomino', 'Tempesta Vaia, colletta per il CBS di Sottoguda', false],
  [2019, 'salvia', 'Salvia', 'Auser, autista volontario', true],
  [2020, 'fiordaliso', 'Fiordaliso', 'La tettoia dell’asilo', false],
  [2021, 'papavero', 'Papavero', 'Monte Grappa, il cimitero della Grande Guerra ricostruito', false],
  [2022, 'viola', 'Viola del pensiero', 'Palio delle contrade', false],
  [2025, 'tarassaco', 'Tarassaco', 'Biblioasi, il biblioparco nell’Oasi Vallona', false],
  [2026, 'glicine', 'Glicine', 'Villa del Conte, il «Sentiero delle api»', true],
];
const ALTRI = ['altri', 'Oltre l’indice', 'I 100 anni di Vittorio, l’asilo di Genova, il gruppo di Villa del Conte'];

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attr = {}, ...figli) => { const e = document.createElement(tag); for (const k in attr) k === 'class' ? e.className = attr[k] : e.setAttribute(k, attr[k]); e.append(...figli); return e; };
const foto = (album, i, piccola) => `img/foto/${album}/${String(i + 1).padStart(2, '0')}${piccola ? '-p.avif' : '.jpg'}`;

let FOTO = {};

/* ---------- apertura: il libro si apre e dalla pagina esce il video ---------- */
const apertura = $('#apertura'), palco = $('.palco'), scena = $('.scena'), libro = $('#libro'), copertina = $('#copertina');
const titolo = $('.titolo-apertura'), schermo = $('#schermo'), loop = $('.schermo-loop'), scorri = $('.scorri');
const mondo = $('#mondo'), guarda = $('#guarda');
const CARTA = [243, 236, 220], NOTTE = [18, 17, 13];
const rimbalzo = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);   // arriva con un piccolo rimbalzo, come un pop-up

function aggiornaApertura() {
  const vh = innerHeight, vw = innerWidth;
  const p = clamp(-apertura.getBoundingClientRect().top / (apertura.offsetHeight - vh));
  const a = ease(seg(p, 0, .2)), b = ease(seg(p, .18, .46)), su = rimbalzo(seg(p, .48, .64)), z = ease(seg(p, .64, .9));
  const L = scena.offsetWidth, H = scena.offsetHeight, cx = vw / 2, cy = scena.offsetTop;   // .scena è centrata su top

  titolo.style.opacity = 1 - seg(p, .04, .18);
  titolo.style.transform = `translateY(${-40 * seg(p, 0, .18)}px)`;
  scorri.style.setProperty('--so', 1 - seg(p, 0, .08));
  libro.style.transform = `translateX(${b * L / 2}px) rotateY(${(1 - a) * -26}deg) rotateX(${(1 - a) * 12 + b * 8}deg)`;
  copertina.style.transform = `rotateY(${-172 * b}deg)`;
  copertina.querySelector('.fronte').style.setProperty('--luce', `${lerp(-60, 130, a)}%`);

  // il pop-up: largo quanto le due pagine aperte, con la base sulla parte bassa delle pagine
  const W = Math.min(2 * L * .92, vw * .94), h = W * 9 / 16, base = cy + H * .3;
  schermo.style.width = W + 'px';
  schermo.style.left = cx - W / 2 + 'px';
  schermo.style.top = base - h + 'px';
  schermo.style.opacity = seg(p, .47, .5);
  schermo.style.transform = `perspective(${W * 2}px) rotateX(${lerp(88, 0, su)}deg)`;

  // poi la telecamera entra nel libro finché lo schermo riempie la finestra
  const wF = Math.min(vw * .92, 1280, vh * .76 * 16 / 9), k = lerp(1, wF / W, z), sc = base - h / 2;
  mondo.style.transformOrigin = `${cx}px ${sc}px`;
  mondo.style.transform = `translateY(${lerp(0, vh / 2 - sc, z)}px) scale(${k})`;
  libro.style.opacity = 1 - z;
  schermo.classList.toggle('attivo', z > .95);

  const gv = seg(p, .88, .95);
  guarda.style.setProperty('--gv', gv);
  guarda.style.setProperty('--gt', `${vh / 2 + wF * 9 / 32 - 74}px`);
  guarda.classList.toggle('attivo', gv > .5);

  const f = CARTA.map((v, i) => Math.round(lerp(v, NOTTE[i], z)));
  palco.style.setProperty('--fondo', `rgb(${f})`);
  document.body.classList.toggle('cinema', z > .5 && p < 1);

  if (p > .42 && p < 1 && loop.paused && !schermo.classList.contains('in-onda')) loop.play().catch(() => {});
  else if ((p <= .42 || p >= 1) && !loop.paused) loop.pause();
}

$('#guarda').addEventListener('click', () => {
  // YouTube si carica solo adesso, al clic, dalla versione senza cookie
  const f = el('iframe', { src: `https://www.youtube-nocookie.com/embed/${VIDEO_YT}?autoplay=1&rel=0&playsinline=1`,
    title: 'Credevo che il volontariato fosse… gratis, il video', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '' });
  schermo.append(f);
  schermo.classList.add('in-onda');
  guarda.hidden = true;
  loop.pause();
  f.focus();
});

/* ---------- il volo: tappe, filo e ape ---------- */
const tappe = $('#tappe'), filo = $('#filo'), ape = $('#ape-volo'), percorso = $('.volo-percorso');

function mazzo(album, titolo) {
  const n = (FOTO[album] || []).length;
  if (!n) return '';
  const b = el('button', { class: 'mazzo', type: 'button', 'data-album': album, 'data-titolo': titolo });
  const stampe = el('span', { class: 'mazzo-stampe', 'aria-hidden': 'true' });
  for (let i = Math.min(n, 3) - 1; i >= 0; i--) stampe.append(el('img', { src: foto(album, i, true), alt: '', loading: 'lazy', width: 74, height: 58 }));
  b.append(stampe, el('span', { class: 'mazzo-testo' }, n === 1 ? 'Guarda la foto' : `Sfoglia le ${n} foto`));
  return b;
}

function costruisciTappe() {
  for (const [anno, pianta, fiore, cosa, rilievo] of TAPPE) {
    const li = el('li', { class: 'tappa' + (rilievo ? ' rilievo' : '') },
      el('div', { class: 'tappa-pianta' }, el('img', { src: `img/piante/${pianta}.avif`, alt: fiore, loading: 'lazy' })),
      el('div', { class: 'tappa-testo' },
        el('div', { class: 'tappa-anno' }, String(anno)),
        el('p', { class: 'tappa-fiore' }, fiore),
        el('p', { class: 'tappa-cosa' }, cosa),
        el('div', { class: 'tappa-azioni' }, mazzo(pianta, `${anno} · ${cosa}`))));
    tappe.append(li);
  }
  const altri = mazzo(ALTRI[0], `${ALTRI[1]} · ${ALTRI[2]}`);
  if (altri) $('#altri').append(el('p', { class: 'occhiello' }, ALTRI[1]), el('p', {}, ALTRI[2]), altri);

  const io = new IntersectionObserver(v => v.forEach(x => x.isIntersecting && (x.target.classList.add('vista'), io.unobserve(x.target))),
    { rootMargin: '0px 0px -18% 0px' });
  tappe.querySelectorAll('.tappa').forEach(t => calmo ? t.classList.add('vista') : io.observe(t));
}

let ultimoY = scrollY;
function aggiornaVolo() {
  const r = percorso.getBoundingClientRect();
  filo.parentElement.style.setProperty('--fp', `${clamp((innerHeight * .42 - r.top) / r.height) * 100}%`);
  const y = scrollY, giu = y >= ultimoY;
  ape.style.setProperty('--ax', `${Math.sin(y / 95) * 16}px`);
  ape.style.setProperty('--ar', `${Math.sin(y / 140) * 9 + (giu ? 6 : -6)}deg`);
  ape.style.setProperty('--as', giu ? 1 : -1);
  ultimoY = y;
}

/* ---------- l'album: le foto si sfogliano come pagine ---------- */
const album = $('#album'), tavolo = $('#tavolo'), striscia = $('#striscia'), prima = $('.album-freccia.prima'), dopo = $('.album-freccia.dopo');
let corrente = null, indice = 0, stampa = null, occupato = false, daDove = null;

function nuovaStampa(i) {
  const s = el('figure', { class: 'stampa' }, el('img', { src: foto(corrente, i), alt: `${album.dataset.titolo}, foto ${i + 1}`, decoding: 'async' }),
    el('figcaption', { class: 'stampa-n' }, `${i + 1} / ${FOTO[corrente].length}`));
  const [w, h] = FOTO[corrente][i];
  s.firstChild.width = w; s.firstChild.height = h;
  return s;
}

function segna() {
  const n = FOTO[corrente].length;
  prima.disabled = indice === 0; dopo.disabled = indice === n - 1;
  prima.hidden = dopo.hidden = n === 1;
  striscia.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === indice));
  striscia.children[indice]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' });
  if (indice + 1 < n) new Image().src = foto(corrente, indice + 1);
}

function apri(chiave, titolo, origine) {
  corrente = chiave; indice = 0; daDove = origine;
  album.dataset.titolo = titolo;
  const [anno, ...resto] = titolo.split(' · ');
  $('#album-titolo').replaceChildren(resto.length ? el('small', {}, anno) : '', resto.join(' · ') || anno);
  striscia.replaceChildren(...FOTO[chiave].map((_, i) => {
    const b = el('button', { type: 'button', 'aria-label': `Foto ${i + 1}` }, el('img', { src: foto(chiave, i, true), alt: '', loading: 'lazy' }));
    b.addEventListener('click', () => vai(i));
    return b;
  }));
  striscia.hidden = FOTO[chiave].length < 2;
  tavolo.querySelectorAll('.stampa').forEach(s => s.remove());
  stampa = nuovaStampa(0);
  tavolo.append(stampa);
  album.hidden = false;
  document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    album.classList.add('aperto');
    // la foto parte dal mazzetto cliccato e si posa al centro
    const da = origine.querySelector('.mazzo-stampe')?.getBoundingClientRect(), a = stampa.getBoundingClientRect();
    if (da && !calmo) stampa.animate([
      { transform: `translate(${da.left + da.width / 2 - a.left - a.width / 2}px, ${da.top + da.height / 2 - a.top - a.height / 2}px) scale(${da.width / a.width}) rotate(-8deg)` },
      { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  segna();
  $('[data-chiudi]', album).focus();
}

function chiudi() {
  album.classList.remove('aperto');
  document.documentElement.style.overflow = '';
  setTimeout(() => { album.hidden = true; tavolo.querySelectorAll('.stampa').forEach(s => s.remove()); }, 350);
  daDove?.focus();
}

function vai(i) {
  const n = FOTO[corrente].length;
  if (occupato || i === indice || i < 0 || i >= n) return;
  const avanti = i > indice, vecchia = stampa;
  stampa = nuovaStampa(i);
  indice = i;
  segna();
  if (calmo) { vecchia.replaceWith(stampa); return; }
  occupato = true;
  const fine = () => { occupato = false; };
  if (avanti) {
    // la foto di sopra gira come una pagina sul lato sinistro e scopre la prossima
    tavolo.insertBefore(stampa, vecchia);
    stampa.animate([{ transform: 'scale(.92) translateY(14px)', filter: 'brightness(.6)' }, { transform: 'none', filter: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
    vecchia.style.zIndex = 2;
    vecchia.animate([{ transform: 'none' }, { transform: 'translateX(-6%) rotateY(-108deg)', opacity: .9, offset: .8 }, { transform: 'translateX(-8%) rotateY(-120deg)', opacity: 0 }],
      { duration: 700, easing: 'cubic-bezier(.45,.05,.3,1)' }).onfinish = () => { vecchia.remove(); fine(); };
  } else {
    // si torna indietro: la pagina rientra da sinistra e si posa sopra
    tavolo.append(stampa);
    stampa.style.zIndex = 2;
    stampa.animate([{ transform: 'translateX(-8%) rotateY(-120deg)', opacity: 0 }, { transform: 'translateX(-6%) rotateY(-108deg)', opacity: .9, offset: .2 }, { transform: 'none', opacity: 1 }],
      { duration: 700, easing: 'cubic-bezier(.45,.05,.3,1)' });
    vecchia.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(.92) translateY(14px)', filter: 'brightness(.6)' }], { duration: 700, easing: 'ease' })
      .onfinish = () => { vecchia.remove(); stampa.style.zIndex = ''; fine(); };
  }
}

document.addEventListener('click', e => {
  const m = e.target.closest('.mazzo');
  if (m) apri(m.dataset.album, m.dataset.titolo, m);
});
$('[data-chiudi]', album).addEventListener('click', chiudi);
album.addEventListener('click', e => { if (e.target === album || e.target === tavolo) chiudi(); });
prima.addEventListener('click', () => vai(indice - 1));
dopo.addEventListener('click', () => vai(indice + 1));
document.addEventListener('keydown', e => {
  if (album.hidden) return;
  if (e.key === 'Escape') chiudi();
  else if (e.key === 'ArrowRight') vai(indice + 1);
  else if (e.key === 'ArrowLeft') vai(indice - 1);
  else if (e.key === 'Tab') {   // il focus resta dentro l'album
    const f = [...album.querySelectorAll('button:not([disabled]):not([hidden])')].filter(b => b.offsetParent);
    if (e.shiftKey && document.activeElement === f[0]) { f.at(-1).focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); }
  }
});
let x0 = null;
tavolo.addEventListener('pointerdown', e => { x0 = e.clientX; });
tavolo.addEventListener('pointerup', e => {
  if (x0 === null) return;
  const dx = e.clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) vai(indice + (dx < 0 ? 1 : -1));
});

/* ---------- avvio ---------- */
let inCoda = false;
function ridisegna() { inCoda = false; if (!calmo) aggiornaApertura(); aggiornaVolo(); }
addEventListener('scroll', () => { if (!inCoda) { inCoda = true; requestAnimationFrame(ridisegna); } }, { passive: true });
addEventListener('resize', ridisegna);

fetch('foto.json').then(r => r.json()).catch(() => ({})).then(d => { FOTO = d; costruisciTappe(); ridisegna(); });
if (calmo) schermo.classList.add('attivo');
ridisegna();
