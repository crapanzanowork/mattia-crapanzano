// Area clienti: il codice diventa una chiave qui nel browser e non viene mai inviato.
// Dal sito arrivano solo file cifrati (li prepara _privato/clienti/cifra.mjs, con gli stessi SALE e GIRI).
const SALE = 'crapanzano.work/clienti/v1', GIRI = 600000;
const subtle = crypto.subtle, te = new TextEncoder();
const $ = id => document.getElementById(id);
const norm = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');

async function derivaChiavi(m) {
  const hk = await subtle.importKey('raw', m, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const h = async t => new Uint8Array(await subtle.sign('HMAC', hk, te.encode(t)));
  return { id: hex((await h('id')).slice(0, 16)), key: await subtle.importKey('raw', await h('aes'), 'AES-GCM', false, ['decrypt']) };
}
async function chiavi(codice) {
  const base = await subtle.importKey('raw', te.encode(norm(codice)), 'PBKDF2', false, ['deriveBits']);
  const m = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(SALE), iterations: GIRI }, base, 256);
  return { ...(await derivaChiavi(m)), m };
}
// «Resta connesso»: solo se il cliente spunta la casella, e solo in sessionStorage (sparisce alla chiusura della scheda).
// Si tiene la chiave derivata, non il codice; il pallino sulle altre pagine del sito (pallino.js) legge solo SESSIONE_PALLINO.
const SESSIONE = 'areaClienteChiave', SESSIONE_PALLINO = 'areaClientePallino';
const dimentica = () => { try { sessionStorage.removeItem(SESSIONE); sessionStorage.removeItem(SESSIONE_PALLINO); } catch {} };
// miniatura del logo (o iniziali) per il pallino: piccola, perché pallino.js la mostra in 40 px su ogni pagina
async function miniaturaPallino(s) {
  const iniziali = (s.azienda || s.nome).split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  if (!s.logo) return { iniziali, nome: s.saluto };
  try {
    const i = new Image(); i.src = s.logo; await i.decode();
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 96, 96);
    const vettore = s.logo.startsWith('data:image/svg'), k = vettore ? 0.62 : 1, w = 96 * k;
    if (vettore) x.drawImage(i, (96 - w) / 2, (96 - w * i.height / i.width) / 2, w, w * i.height / i.width);
    else { const q = Math.min(i.width, i.height); x.drawImage(i, (i.width - q) / 2, (i.height - q) / 2, q, q, 0, 0, 96, 96); }
    return { img: c.toDataURL('image/jpeg', .85), nome: s.saluto };
  } catch { return { iniziali, nome: s.saluto }; }
}
// ogni file: 12 byte di iv, poi il contenuto cifrato con il suo sigillo
async function apri(nome, key) {
  const r = await fetch('/area-clienti/d/' + nome + '.bin', { cache: 'no-store' });
  if (!r.ok) throw new Error('assente');
  const b = new Uint8Array(await r.arrayBuffer());
  return subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12));
}

function el(tag, cls, testo) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (testo) e.textContent = testo;
  return e;
}
function bottone(cls, testo, fai) {
  const b = el('button', cls, testo);
  b.type = 'button';
  b.addEventListener('click', fai);
  return b;
}
const fuori = (a, link) => { a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
const peso = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const giorno = s => s ? s.split('-').reverse().join('/') : '';
const euro = n => '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const recenti = l => [...l].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
function titolo(testo, em) {
  const h = el('h2', '', testo + ' ');
  h.append(el('em', '', em));
  return h;
}
const vuoto = testo => el('p', 'vuoto', testo);
function lista(voci, fai, seVuota) {
  if (!voci.length) return vuoto(seVuota);
  const l = el('div', 'lista');
  voci.forEach(v => l.append(fai(v)));
  return l;
}
// linguette (Recenti, Inviati da Mattia…): ognuna ridisegna il contenuto sotto
function schede(nomi, disegna) {
  const box = el('div', 'linguette'), barra = el('div', 'schede'), corpo = el('div');
  barra.setAttribute('role', 'tablist');
  nomi.forEach((n, i) => {
    const b = bottone('scheda', n, () => {
      for (const x of barra.children) x.setAttribute('aria-selected', x === b);
      corpo.replaceChildren(disegna(i));
    });
    b.setAttribute('role', 'tab');
    barra.append(b);
  });
  box.append(barra, corpo);
  barra.firstChild.click();
  return box;
}

// caricamento del documento firmato: web app Google (clienti/caricamento/Codice.gs) che salva su Drive e manda le mail
const CARICA_URL = 'https://script.google.com/macros/s/AKfycby-7g5Uq-MVi1PPjg5UH0jfM1ewYlZ5vmt4kKG6Qu038PWzPlV-VbiMZae-ylMOuveN/exec';
const TIPI_OK = 'application/pdf,image/jpeg,image/png,image/heic';
let suCaricati = null;   // mostra() la imposta: ridisegna i file quando arriva un caricamento nuovo
const invia = corpo => fetch(CARICA_URL, { method: 'POST', body: JSON.stringify(corpo) }).then(r => r.json());   // text/plain: niente preflight
// chiave = quella del cliente; titolo = nome del documento (null: il nome del file scelto) che finisce nelle mail e su Drive
function caricaFile(chiave, titolo, v, stato, etichetta) {
  const msg = el('p', 'caricato'), input = el('input');
  input.type = 'file'; input.accept = TIPI_OK; input.hidden = true;
  const b = bottone('pill pieno', etichetta, () => input.click());
  const ricevuto = (l, t) => { const x = l.filter(c => c.titolo === t).pop(); if (x) { msg.textContent = 'Ricevuto il ' + x.quando + '. Ora è in revisione: gli aggiornamenti li trovi qui nella tua area.'; if (stato) stato.textContent = 'In revisione'; } };
  if (titolo) invia({ azione: 'stato', chiave }).then(r => r.ok && ricevuto(r.caricati, titolo)).catch(() => {});
  input.addEventListener('change', () => {
    const file = input.files[0]; input.value = '';
    if (!file) return;
    if (!TIPI_OK.split(',').includes(file.type)) { msg.textContent = 'Carica un PDF oppure una foto (JPG, PNG o HEIC).'; return; }
    if (file.size > 15 * 1048576) { msg.textContent = 'Il file pesa ' + peso(file.size) + ': il massimo è 15 MB.'; return; }
    const t = titolo || file.name.replace(/\.[^.]+$/, '');
    b.disabled = true; msg.textContent = 'Invio ' + file.name + '…';
    const lettore = new FileReader();
    lettore.onload = () => invia({ chiave, titolo: t, firmato: !!titolo, tipo: file.type, dati: lettore.result.split(',')[1] })
      .then(r => { if (!r.ok) throw r.errore; ricevuto(r.caricati, t); if (suCaricati) suCaricati(r.caricati); })
      .catch(e => { msg.textContent = e === 'troppi' ? 'Oggi hai già caricato molti file: riprova domani o scrivimi.' : 'Non è arrivato. Riprova, oppure mandamelo per email.'; })
      .finally(() => { b.disabled = false; });
    lettore.readAsDataURL(file);
  });
  v.append(b, input, msg);
}

function rigaFile(f, key) {
  const v = el('div', 'voce'), t = el(f.web ? 'button' : 'div', 'testo');
  // copertina: la prima pagina del PDF, oppure il tipo di file
  const cop = el(f.web || f.id ? 'button' : 'span', 'cop');
  if (f.img) { const i = el('img'); i.src = f.img; i.alt = ''; cop.append(i); }
  else cop.append(el('span', '', f.id ? f.nome.split('.').pop() : f.link ? 'Link' : f.web ? 'Pagina' : '—'));
  const et = el('div', 'etichette');
  et.append(el('span', 'chi ' + f.da, f.da === 'te' ? 'Da te' : 'Da Mattia'));
  if (f.nuovo) et.append(el('span', 'nuovo', 'Nuovo'));
  t.append(et, el('b', '', f.titolo),
           el('span', '', [f.progetto, giorno(f.data), f.dettaglio].filter(Boolean).join(' · ')));
  v.append(cop, t);
  if (f.stato) v.append(el('span', 'stato', f.stato));
  let b;
  if (f.id) {
    b = bottone(f.web ? 'pill' : 'pill pieno', 'Scarica', () => f.scelte ? guarda(f, key, b) : scarica(f, key, b));   // con le scelte si sceglie prima, nella vista
    b.title = f.nome + ' · ' + peso(f.peso);
  }
  if (f.web) {
    const g = bottone('pill pieno', 'Guarda', () => guarda(f, key, g));
    t.type = 'button';
    t.addEventListener('click', () => guarda(f, key, g));
    v.append(g);
  }
  if (b) v.append(b);
  if (f.link) v.append(fuori(el('a', 'pill', 'Apri'), f.link));
  if (f.carica) caricaFile(f.carica, f.titolo, v, v.querySelector('.stato'), 'Carica firmato');
  if (cop.tagName === 'BUTTON') {
    cop.type = 'button';
    cop.setAttribute('aria-label', (f.web ? 'Guarda ' : 'Scarica ') + f.titolo);
    cop.addEventListener('click', () => f.web ? guarda(f, key, cop) : scarica(f, key, b));
  }
  return v;
}
function rigaCaricato(f, chiave) {
  const v = el('div', 'voce'), t = el('div', 'testo'), cop = el('button', 'cop'), et = el('div', 'etichette');
  cop.type = 'button'; cop.setAttribute('aria-label', 'Scarica ' + f.titolo);
  cop.append(el('span', '', f.nome.split('.').pop()));
  et.append(el('span', 'chi te', 'Da te'));
  t.append(et, el('b', '', f.titolo), el('span', '', 'Caricato il ' + f.quando));
  const b = bottone('pill pieno', 'Scarica', () => riscarica(f, chiave, b));
  cop.addEventListener('click', () => riscarica(f, chiave, b));
  v.append(cop, t, b);
  return v;
}
async function riscarica(f, chiave, b) {
  const prima = b.textContent;
  b.disabled = true; b.textContent = 'Apro…';
  try {
    const r = await invia({ azione: 'scarica', chiave, id: f.fileCaricato });
    if (!r.ok) throw r.errore;
    salva(new Blob([Uint8Array.from(atob(r.dati), c => c.charCodeAt(0))], { type: r.tipo }), r.nome);
    b.textContent = prima;
  } catch { b.textContent = 'Riprova'; }
  b.disabled = false;
}
function rigaFattura(x, key) {
  const v = el('div', 'voce fattura'), t = el('div', 'testo');
  t.append(el('b', '', 'Fattura n. ' + x.numero),
           el('span', '', [x.progetto, 'del ' + giorno(x.data), !x.saldata && x.scadenza ? 'scade il ' + giorno(x.scadenza) : ''].filter(Boolean).join(' · ')));
  v.append(t, el('b', 'importo', euro(x.importo)), el('span', 'stato ' + (x.saldata ? 'ok' : 'attesa'), x.saldata ? 'Saldata' : 'Da saldare'));
  if (x.id) { const b = bottone('pill', 'PDF', () => scarica(x, key, b)); v.append(b); }
  return v;
}

// questionario: le risposte si salvano online (Supabase) mentre il cliente scrive, con la chiave che arriva dentro l'area cifrata
async function rpc(q, nome, corpo) {
  const r = await fetch(q.url + '/rest/v1/rpc/' + nome, { method: 'POST', cache: 'no-store', keepalive: true,
    headers: { apikey: q.apikey, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error('rete');
  return r.json();
}
const ora = t => new Date(t).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
function questionario(q) {
  const box = el('div', 'questionario'), stato = el('p', 'salvataggio', 'Carico le risposte…'), conta = el('span', 'k');
  let risposte = {}, timer = 0, inVolo = null;
  const tutte = q.sezioni.flatMap(s => s.domande);
  const piena = v => Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim());
  const aggiornaConta = () => { conta.textContent = tutte.filter(d => piena(risposte[d.id]) || piena(risposte[d.id + '_altro'])).length + ' di ' + tutte.length + ' risposte'; };
  async function salva() {
    clearTimeout(timer);
    stato.textContent = 'Salvo…';
    const invio = inVolo = rpc(q, 'questionario_salva', { chiave: q.chiave, risposte });
    try { const t = await invio; if (invio === inVolo) stato.textContent = 'Salvato il ' + ora(t); }
    catch { if (invio === inVolo) { stato.textContent = 'Non riesco a salvare. Controlla la connessione: riprovo tra poco.'; timer = setTimeout(salva, 8000); } }
  }
  const cambia = (id, v) => { risposte[id] = v; aggiornaConta(); stato.textContent = 'Modifiche da salvare…'; clearTimeout(timer); timer = setTimeout(salva, 1200); };
  addEventListener('beforeunload', e => { if (stato.textContent.startsWith('Modifiche')) { salva(); e.preventDefault(); } });

  const testa = el('div', 'qtesta');
  if (q.intro) testa.append(el('p', '', q.intro));
  const info = el('p', 'qinfo');
  if (q.scadenza) info.append(el('span', 'stato', 'Da completare entro il ' + giorno(q.scadenza)));
  info.append(conta);
  testa.append(info, stato);
  box.append(testa);

  const campi = [];
  q.sezioni.forEach((s, i) => {
    const f = el('fieldset', 'qsez');
    f.append(el('legend', '', String(i + 1).padStart(2, '0') + ' · ' + s.titolo));
    for (const d of s.domande) {
      const w = el('div', 'domanda'), idc = 'q-' + d.id;
      const et = el(d.tipo === 'scelta' || d.tipo === 'multi' ? 'p' : 'label', 'dt', d.testo);
      if (et.tagName === 'LABEL') et.htmlFor = idc;
      w.append(et);
      if (d.aiuto) w.append(el('p', 'aiuto', d.aiuto));
      if (d.tipo === 'scelta' || d.tipo === 'multi') {
        const g = el('div', 'opzioni'), multi = d.tipo === 'multi';
        g.setAttribute('role', multi ? 'group' : 'radiogroup');
        g.setAttribute('aria-label', d.testo);
        for (const o of d.opzioni) {
          const l = el('label', 'opz'), x = el('input');
          x.type = multi ? 'checkbox' : 'radio'; x.name = idc; x.value = o;
          x.addEventListener('change', () => cambia(d.id, multi ? [...g.querySelectorAll('input:checked')].map(y => y.value) : o));
          l.append(x, el('span', '', o));
          g.append(l);
          campi.push(() => { const v = risposte[d.id]; x.checked = multi ? Array.isArray(v) && v.includes(o) : v === o; });
        }
        w.append(g);
        if (d.altro) {
          const a = el('input', 'altro'); a.type = 'text'; a.placeholder = 'Altro…'; a.setAttribute('aria-label', d.testo + ' · altro');
          a.addEventListener('input', () => cambia(d.id + '_altro', a.value));
          campi.push(() => { a.value = risposte[d.id + '_altro'] || ''; });
          w.append(a);
        }
      } else {
        const x = el(d.tipo === 'lungo' ? 'textarea' : 'input');
        if (x.tagName === 'INPUT') x.type = 'text'; else x.rows = 3;
        x.id = idc;
        x.addEventListener('input', () => cambia(d.id, x.value));
        campi.push(() => { x.value = risposte[d.id] || ''; });
        w.append(x);
      }
      f.append(w);
    }
    box.append(f);
  });
  box.querySelectorAll('input, textarea').forEach(x => { x.disabled = true; });
  rpc(q, 'questionario_leggi', { chiave: q.chiave }).then(r => {
    risposte = (r && r.risposte) || {};
    campi.forEach(f => f());
    box.querySelectorAll('input, textarea').forEach(x => { x.disabled = false; });
    aggiornaConta();
    stato.textContent = r && r.aggiornato ? 'Ultimo salvataggio il ' + ora(r.aggiornato) : 'Le risposte si salvano da sole mentre scrivi.';
  }).catch(() => { stato.textContent = 'Non riesco a caricare le risposte. Ricarica la pagina tra poco.'; });
  aggiornaConta();
  return box;
}

// riquadro in cima (solo se la scheda ha "avviso"): un percorso in tre passi (scegli, scarica, carica firmato) e le voci che si aprono con un tocco
function caricaScelta(chiave, scelto, b, msg) {
  const input = el('input');
  input.type = 'file'; input.accept = TIPI_OK; input.hidden = true;
  b.addEventListener('click', () => { if (scelto()) input.click(); });
  input.addEventListener('change', () => {
    const f = scelto(), file = input.files[0]; input.value = '';
    if (!f || !file) return;
    if (!TIPI_OK.split(',').includes(file.type)) { msg.textContent = 'Carica un PDF oppure una foto (JPG, PNG o HEIC).'; return; }
    if (file.size > 15 * 1048576) { msg.textContent = 'Il file pesa ' + peso(file.size) + ': il massimo è 15 MB.'; return; }
    b.disabled = true; msg.textContent = 'Invio ' + file.name + '…';
    const lettore = new FileReader();
    lettore.onload = () => invia({ chiave, titolo: f.titolo, firmato: true, tipo: file.type, dati: lettore.result.split(',')[1] })
      .then(r => { if (!r.ok) throw r.errore; if (suCaricati) suCaricati(r.caricati); statoScelta(r.caricati, f, msg); })
      .catch(e => { msg.textContent = e === 'troppi' ? 'Oggi hai già caricato molti file: riprova domani o scrivimi.' : 'Non è arrivato. Riprova, oppure mandamelo per email.'; })
      .finally(() => { b.disabled = !scelto(); });
    lettore.readAsDataURL(file);
  });
  return input;
}
function statoScelta(caricati, f, msg) {
  const x = caricati.filter(c => c.titolo === f.titolo).pop();
  if (x) msg.textContent = 'Ricevuto il ' + x.quando + '. Ora è in revisione: gli aggiornamenti li trovi qui nella tua area.';
}
function riquadro(s, v, key) {
  const c = el('section', 'avviso');
  c.append(el('p', 'k', v.etichetta || 'Da leggere'), titolo(...v.titolo));
  (v.testo || []).forEach(t => c.append(el('p', '', t)));
  const docs = (v.scelte || []).map(x => ({ x, f: [...s.file, ...s.nascosti].find(y => y.titolo === x.titolo) })).filter(d => d.f);
  if (docs.length) {
    let scelto = null;
    const passi = el('ol', 'passi'), passo = (n, corpo) => { const li = el('li', 'passo'); li.append(el('span', 'n', String(n)), corpo); passi.append(li); return corpo; };
    // 1 · scelta (nessuna preselezionata)
    const fs = el('fieldset', 'scelte-doc'), lg = el('legend', '', 'Scegli cosa firmare');
    fs.append(lg);
    const scarica1 = bottone('pill pieno', 'Scarica PDF', () => scelto && scarica(scelto, key, scarica1)),
          guarda1 = bottone('pill', 'Guarda', () => scelto && scelto.web && guarda(scelto, key, guarda1)),
          carica1 = el('button', 'pill pieno'), msg = el('p', 'caricato', 'I due pulsanti si attivano dopo la scelta.');
    carica1.type = 'button'; carica1.textContent = 'Carica firmato';
    [scarica1, guarda1, carica1].forEach(b => { b.disabled = true; });
    docs.forEach(({ x, f }) => {
      const l = el('label', 'scelta'), r = el('input'), t = el('span', 'scelta-t');
      r.type = 'radio'; r.name = 'documento';
      t.append(el('b', '', x.etichetta), el('span', '', x.nota || ''));
      r.addEventListener('change', () => {
        scelto = f; msg.textContent = '';
        scarica1.disabled = false; carica1.disabled = false; guarda1.disabled = !f.web;
        invia({ azione: 'stato', chiave: s.carica }).then(q => q.ok && scelto === f && statoScelta(q.caricati, f, msg)).catch(() => {});
      });
      l.append(r, t); fs.append(l);
    });
    passo(1, fs);
    // 2 · scarica
    const p2 = el('div', 'corpo'), r2 = el('div', 'riga-az');
    r2.append(scarica1, guarda1);
    p2.append(el('b', '', 'Scarica, stampa e firma'), r2, el('span', 'nota', 'Firma dove indicato, anche a mano, poi fotografa o scansiona.'));
    passo(2, p2);
    // 3 · carica firmato (arriva a me con il nome del documento scelto)
    if (s.carica) {
      const p3 = el('div', 'corpo'), r3 = el('div', 'riga-az');
      r3.append(carica1, caricaScelta(s.carica, () => scelto, carica1, msg));
      p3.append(el('b', '', 'Carica il documento firmato'), r3, msg);
      passo(3, p3);
    }
    c.append(passi);
  }
  if ((v.voci || []).length) {
    c.append(el('p', 'k voci-t', v.vociTitolo || 'Cosa si aggiunge'));
    const l = el('div', 'voci');
    v.voci.forEach(x => {
      const d = el('details'), r = el('summary', '', x.titolo);
      if (x.tag) r.append(el('span', 'tag', x.tag));
      d.append(r, el('p', '', x.testo));
      l.append(d);
    });
    c.append(l);
  }
  if (v.chiusa) c.append(el('p', 'chiusa', v.chiusa));
  return c;
}

function mostra(s, key) {
  const a = $('area');
  a.replaceChildren();
  if (!s.listini) { s.listini = s.file.filter(f => f.listino); s.file = s.file.filter(f => !f.listino); }   // i listini si consultano a parte, non sono file scambiati
  if (!s.nascosti) { s.nascosti = s.file.filter(f => f.nascosto); s.file = s.file.filter(f => !f.nascosto); }   // documenti che vivono solo nel riquadro in cima
  if (!s.firmati) { s.firmati = s.file.filter(f => f.firmato); s.file = s.file.filter(f => !f.firmato); }   // i contratti firmati stanno in una sezione a parte
  const daSaldare = s.fatture.filter(x => !x.saldata), totale = daSaldare.reduce((n, x) => n + Number(x.importo || 0), 0);

  // benvenuto
  const testa = el('div', 'saluto');
  if (s.logo) { const i = el('img', 'avatar'); i.src = s.logo; i.alt = s.azienda || s.nome; testa.append(i); }
  const nomi = el('div');
  nomi.append(el('p', 'k', s.azienda || s.nome));
  const h = el('h1', '', 'Ciao ');
  h.append(el('em', '', s.saluto + '.'));
  nomi.append(h);
  testa.append(nomi);
  a.append(testa);
  if (s.benvenuto) a.append(el('p', 'lead', s.benvenuto));
  a.append(el('p', 'agg', 'Aggiornata il ' + s.aggiornata));
  if (s.avviso) a.append(riquadro(s, s.avviso, key));
  const numeri = el('div', 'numeri');
  for (const [n, t] of [[s.progetti.length, s.progetti.length === 1 ? 'progetto' : 'progetti'], [s.file.length + s.listini.length + s.firmati.length, 'file'],
                        [daSaldare.length ? euro(totale) : '0', 'da saldare']]) {
    const c = el('div', 'numero');
    c.append(el('b', '', String(n)), el('span', '', t));
    numeri.append(c);
  }
  a.append(numeri);

  if (s.questionario) {
    a.append(titolo('Il nostro', 'questionario.'));
    a.append(questionario(s.questionario));
  }

  // progetti
  a.append(titolo('I nostri', 'progetti.'));
  if (s.schede) {
    a.append(lista(s.progetti, p => schedaProgetto(s, p, key), 'Qui compariranno i progetti che facciamo insieme.'));
    const altri = s.file.filter(f => !s.progetti.some(p => p.nome === f.progetto));   // file senza progetto: restano visibili qui
    if (altri.length) { a.append(titolo('Altri', 'file.')); a.append(lista(recenti(altri), f => rigaFile(f, key), '')); }
  } else {
    a.append(lista(s.progetti, p => {
      const c = el(p.questionario ? 'button' : 'div', p.questionario ? 'progetto aprire' : 'progetto'), top = el('div', 'top');
      top.append(el('span', 'k', p.per || ''), el('span', 'stato', p.stato || ''));
      c.append(top, el('b', '', p.nome), el('p', '', p.dettaglio || ''));
      if (p.prossimo) { const n = el('p', 'prossimo'); n.append(el('span', 'k', 'Prossimo passo'), el('span', '', p.prossimo)); c.append(n); }
      if (p.questionario) { c.type = 'button'; c.append(el('span', 'apri', p.cta || 'Compila il questionario →')); c.addEventListener('click', () => apriProgetto(s, p, key)); }
      return c;
    }, 'Qui compariranno i progetti che facciamo insieme.'));

    if (s.listini.length) { a.append(titolo('Il nostro', 'contratto.'), lista(s.listini, f => rigaFile(f, key), '')); }

    // preventivi: quelli in attesa e quelli passati (accettati, rifiutati o scaduti)
    const prev = s.file.filter(f => f.preventivo), nuoviP = prev.filter(f => !f.passato), passatiP = prev.filter(f => f.passato);
    a.append(titolo('I nostri', 'preventivi.'));
    a.append(schede(['Nuovi preventivi · ' + nuoviP.length, 'Preventivi passati · ' + passatiP.length], i => i === 0
      ? lista(recenti(nuoviP), f => rigaFile(f, key), 'Nessun preventivo in attesa.')
      : lista(recenti(passatiP), f => rigaFile(f, key), 'Qui restano i preventivi già chiusi.')));

    // file
    a.append(titolo('I nostri', 'file.'));
    let caricati = [];   // i file caricati da qui: la lista arriva dalla web app, dopo
    const blocco = el('div');
    const disegnaFile = () => {
      const tutti = [...s.file, ...caricati];
      const mie = s.file.filter(f => f.da !== 'te'), tue = tutti.filter(f => f.da === 'te');
      const novitaMie = mie.filter(f => !f.passato); if (novitaMie.length) recenti(novitaMie)[0].nuovo = true;   // l'ultimo file che ho mandato porta l'etichetta "Nuovo"
      blocco.replaceChildren(schede(['Recenti', 'Inviati da Mattia · ' + mie.length, 'Inviati da te · ' + tue.length, 'Archivio · ' + tutti.length], i => {
        const r = f => f.fileCaricato ? rigaCaricato(f, s.carica) : rigaFile(f, key);
        if (i === 0) return lista(recenti(tutti).slice(0, 5), r, 'Ancora nessun file.');
        if (i === 1) return lista(recenti(mie), r, 'Qui trovi quello che ti mando: preventivi, anteprime e consegne.');
        if (i === 2) return lista(recenti(tue), r, 'Qui trovi quello che mi mandi tu: brief, loghi, font e materiali.');
        if (!tutti.length) return vuoto("L'archivio si riempie progetto dopo progetto.");
        const box = el('div');   // archivio: tutto, diviso per progetto
        for (const p of [...new Set(tutti.map(f => f.progetto || 'Altro'))]) {
          box.append(el('h3', 'gruppo', p), lista(recenti(tutti.filter(f => (f.progetto || 'Altro') === p)), r, ''));
        }
        return box;
      }));
    };
    disegnaFile();
    a.append(blocco);
    suCaricati = l => { caricati = l.map(x => ({ titolo: x.titolo, data: x.giorno, quando: x.quando, nome: x.nome || x.titolo, fileCaricato: x.id, da: 'te', progetto: 'Caricati da te' })).filter(x => x.fileCaricato); disegnaFile(); };
    if (s.carica && CARICA_URL.startsWith('https:')) invia({ azione: 'accesso', chiave: s.carica }).catch(() => {});   // avviso a Mattia: solo chi ha il codice arriva qui
    if (s.carica && CARICA_URL.startsWith('https:')) invia({ azione: 'stato', chiave: s.carica }).then(r => r.ok && suCaricati(r.caricati)).catch(() => {});

    if (s.carica) {   // qualsiasi file per me: brief, loghi, documenti
      const v = el('div', 'voce invio'), t = el('div', 'testo');
      t.append(el('b', '', 'Carica il tuo file'), el('span', '', 'PDF o foto, fino a 15 MB.'));
      v.append(t);
      caricaFile(s.carica, null, v, null, 'Carica file');
      a.append(v);
    }
  }

  if (s.firmati.length) a.append(titolo('Contratti', 'firmati.'), lista(recenti(s.firmati), f => rigaFile(f, key), ''));

  // fatture
  a.append(titolo('Le', 'fatture.'));
  const saldate = s.fatture.filter(x => x.saldata), rf = x => rigaFattura(x, key);
  a.append(schede(['Da saldare · ' + daSaldare.length, 'Saldate · ' + saldate.length], i => i === 0
    ? lista(recenti(daSaldare), rf, 'Nessuna fattura da saldare.')
    : lista(recenti(saldate), rf, 'Le fatture saldate restano qui, in archivio.')));
  const pg = s.pagamento, paga = el('div', 'paga'), kv = el('div', 'kv');
  paga.append(el('span', 'k', 'Pagamento con bonifico'));
  for (const [k, v] of [['Intestatario', pg.intestatario], ['IBAN', pg.iban.replace(/(.{4})/g, '$1 ').trim()], ['Banca', pg.banca], ['BIC', pg.bic], ['Causale', 'il numero della fattura']]) {
    const r = el('div', 'riga');
    r.append(el('span', 'k', k), el('span', '', v));
    if (k === 'IBAN') r.append(bottone('pill', 'Copia', async e => { await navigator.clipboard.writeText(pg.iban); e.target.textContent = 'Copiato'; }));
    kv.append(r);
  }
  paga.append(kv);
  a.append(paga);

  // contatti
  a.append(titolo('Per qualsiasi', 'cosa.'));
  const p = el('div', 'contatti'), mail = el('a', 'pill', 'crapanzano.work@gmail.com');
  mail.href = 'mailto:crapanzano.work@gmail.com';
  p.append(mail, fuori(el('a', 'pill', 'WhatsApp · 351 465 8810'), 'https://wa.me/393514658810'),
    fuori(el('a', 'pill', 'Instagram · @crapanzano.work'), 'https://www.instagram.com/crapanzano.work/'),
    fuori(el('a', 'pill', 'LinkedIn · mattia-crapanzano'), 'https://www.linkedin.com/in/mattia-crapanzano/'));
  a.append(p);

  $('accesso').hidden = true;
  a.hidden = false;
  document.body.classList.add('dentro');
  $('esci').hidden = false;
  document.title = 'Area clienti · ' + (s.azienda || s.nome);
  window.scrollTo(0, 0);
}

// scheda di un progetto nella landing: anteprima corta, il dettaglio si apre al clic
function schedaProgetto(s, p, key) {
  const c = el('button', 'progetto aprire'), top = el('div', 'top'), mio = f => f.progetto === p.nome;
  c.type = 'button';
  top.append(el('span', 'k', p.per || ''), el('span', 'stato', p.stato || ''));
  const nf = s.file.filter(mio).length, nfat = s.fatture.filter(x => x.progetto === p.nome).length;
  c.append(top, el('b', '', p.nome), el('p', '', p.dettaglio || ''),
           el('span', 'apri', [nf + ' file', nfat ? nfat + (nfat === 1 ? ' fattura' : ' fatture') : '', 'Apri il progetto →'].filter(Boolean).join(' · ')));
  c.addEventListener('click', () => apriProgetto(s, p, key));
  return c;
}
// video di presentazione: si decifra solo al clic e si guarda qui, senza scaricarlo
async function riproduci(f, key, box, b) {
  b.disabled = true; b.textContent = 'Carico…';
  try {
    const v = el('video');
    v.src = URL.createObjectURL(new Blob([await apri(f.id, key)], { type: f.tipo }));
    v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute('aria-label', f.titolo);
    box.replaceChildren(v);
  } catch { b.textContent = 'Riprova'; b.disabled = false; }
}
function apriProgetto(s, p, key) {
  const mio = f => f.progetto === p.nome, file = s.file.filter(mio).map(f => ({ ...f, progetto: '' })), fat = s.fatture.filter(x => x.progetto === p.nome);
  const corpo = el('div', 'dettaglio'), barra = el('div', 'barra'), t = el('div', 'testo');
  t.append(el('b', '', p.nome), el('span', '', [p.per, p.stato].filter(Boolean).join(' · ')));
  barra.append(bottone('pill', '← Area', () => history.back()), t);

  const testa = el('div', 'progetto'), top = el('div', 'top');
  top.append(el('span', 'k', p.per || ''), el('span', 'stato', p.stato || ''));
  testa.append(top, el('b', '', p.nome), el('p', '', p.dettaglio || ''));
  if (p.prossimo) { const n = el('p', 'prossimo'); n.append(el('span', 'k', 'Prossimo passo'), el('span', '', p.prossimo)); testa.append(n); }
  corpo.append(testa);
  if (p.questionario) corpo.append(titolo(...(p.intestazione || ['Il nostro', 'questionario.'])), questionario(p.questionario));
  if (p.approfondimento) corpo.append(titolo('Per', 'approfondire.'), questionario(p.approfondimento));

  const pres = file.find(f => f.video);   // la presentazione del lavoro: un video breve con grafiche animate
  if (pres) {
    const box = el('div', 'presentazione'), cop = el('button', 'poster');
    cop.type = 'button'; cop.setAttribute('aria-label', 'Guarda ' + pres.titolo);
    if (pres.poster) { const i = el('img'); i.src = pres.poster; i.alt = ''; cop.append(i); }
    const play = el('span', 'play', '▶ Guarda il video · ' + peso(pres.peso));
    cop.append(play);
    cop.addEventListener('click', () => riproduci(pres, key, box, cop));
    box.append(cop);
    corpo.append(el('p', 'k sez', pres.titolo), box);
  }
  if (p.fasi && p.fasi.length) {
    corpo.append(titolo('Come è', 'andata.'));
    const l = el('ol', 'fasi');
    for (const x of p.fasi) {
      const li = el('li');
      li.append(el('span', 'k', x.data || ''), el('b', '', x.titolo), el('p', '', x.testo || ''));
      l.append(li);
    }
    corpo.append(l);
  }
  const prev = file.filter(f => f.preventivo), validi = prev.filter(f => !f.passato), superati = prev.filter(f => f.passato);
  if (prev.length) {
    corpo.append(titolo('Preventivi e', 'contratti.'));
    corpo.append(schede(['Contratti · ' + validi.length, 'Preventivi superati · ' + superati.length], i => i === 0
      ? lista(recenti(validi), f => rigaFile(f, key), 'Nessun contratto in corso.')
      : lista(recenti(superati), f => rigaFile(f, key), 'Qui restano le versioni sostituite.')));
  }
  const altri = file.filter(f => !f.preventivo && !f.video);
  if (altri.length) {
    corpo.append(titolo('Tutti i', 'file.'));
    const gruppi = [...new Set(altri.map(f => f.gruppo || 'Altro'))];
    for (const g of gruppi) {   // un gruppo per volta: si apre quello che serve
      const d = el('details', 'gruppo'), q = altri.filter(f => (f.gruppo || 'Altro') === g);
      d.append(el('summary', '', g + ' · ' + q.length), lista(recenti(q), f => rigaFile(f, key), ''));
      corpo.append(d);
    }
  }
  if (fat.length) {
    corpo.append(titolo('Le', 'fatture.'));
    const ok = fat.filter(x => x.saldata), da = fat.filter(x => !x.saldata), rf = x => rigaFattura(x, key);
    corpo.append(schede(['Da saldare · ' + da.length, 'Saldate · ' + ok.length], i => i === 0
      ? lista(recenti(da), rf, 'Nessuna fattura da saldare.')
      : lista(recenti(ok), rf, 'Le fatture saldate restano qui, in archivio.')));
  }
  const v = $('vista');
  v.replaceChildren(barra, corpo);
  torna = scrollY;
  $('area').hidden = true; v.hidden = false;
  history.pushState({ vista: 1 }, '');
  scrollTo(0, 0);
}

function salva(blob, nome) {
  const url = URL.createObjectURL(blob), x = el('a');
  x.href = url; x.download = nome; document.body.append(x); x.click(); x.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function scarica(d, key, b) {
  const prima = b.textContent;
  b.disabled = true; b.textContent = 'Apro…';
  try {
    salva(new Blob([await apri(d.id, key)], { type: d.tipo || 'application/pdf' }), d.nome);
    b.textContent = prima;
  } catch { b.textContent = 'Riprova'; }
  b.disabled = false;
}

// il documento come pagina del sito: dalla versione web tengo solo il contenuto (niente stili, script, testate e firme del PDF)
// e lo ridisegno con clienti.css
let torna = 0;
async function guarda(d, key, b) {
  b.disabled = true;
  try {
    const doc = new DOMParser().parseFromString(new TextDecoder().decode(await apri(d.web, key)), 'text/html');
    doc.querySelectorAll('script, style, link, .hd, .ft, .wm, body > svg').forEach(e => e.remove());
    const firma = doc.querySelector('.sign');
    doc.querySelectorAll('.fill').forEach(e => (e.closest('.row') || e).remove());
    doc.querySelectorAll('.sign').forEach(e => e.remove());
    doc.querySelectorAll('[style]').forEach(e => e.removeAttribute('style'));
    doc.querySelectorAll('a[href]').forEach(x => { x.target = '_blank'; x.rel = 'noopener noreferrer'; });
    const prev = el('article', 'prev');
    prev.append(...[...doc.body.children].map(n => document.importNode(n, true)));
    const pagine = prev.querySelectorAll('section.page');
    pagine.forEach(p => { if (/segue/i.test(p.querySelector('.sec')?.textContent || '')) p.classList.add('segue'); });
    // indice in copertina: ogni riga porta alla sua parte
    for (const r of prev.querySelectorAll('.index .row')) {
      const n = parseInt((r.textContent.match(/pag\.\s*(\d+)/i) || [])[1], 10), p = pagine[n - 1];
      if (!p) continue;
      r.lastElementChild.textContent = '→';
      r.addEventListener('click', () => p.scrollIntoView({ behavior: 'smooth' }));
    }
    if (d.scelte) {
      // prima la scelta (es. il modo di pagare), poi il PDF con la casella già segnata
      const f = el('div', 'firma'), op = el('div', 'scelte'), caselle = prev.querySelectorAll('.cb');
      let sc = null;
      f.append(el('p', '', 'Scegli come vuoi pagare, poi scarica il PDF con la scelta già segnata, firmalo dove indicato e ' + (d.carica ? 'caricalo nell\'area con «Carica firmato».' : 'rimandamelo per email.')));
      const pdf = bottone('pill pieno', 'Scarica PDF', () => sc && scarica(sc, key, pdf));
      pdf.disabled = true;
      d.scelte.forEach((s, i) => {
        const o = bottone('scelta', s.etichetta, () => {
          sc = s; pdf.disabled = false;
          op.querySelectorAll('.scelta').forEach(x => x.setAttribute('aria-pressed', x === o));
          caselle.forEach((c, j) => c.classList.toggle('on', j === i));
        });
        o.setAttribute('aria-pressed', 'false');
        op.append(o);
      });
      f.append(op, pdf);
      prev.append(f);
    } else if (firma) {
      const f = el('div', 'firma');
      f.append(el('p', '', 'Per accettare scarica il PDF, firmalo dove indicato e ' + (d.carica ? 'caricalo nell\'area con «Carica firmato».' : 'rimandamelo per email.')));
      const pdf = bottone('pill pieno', 'Scarica PDF', () => scarica(d, key, pdf));
      f.append(pdf);
      prev.append(f);
    }
    const v = $('vista'), barra = el('div', 'barra'), t = el('div', 'testo');
    t.append(el('b', '', d.titolo), el('span', '', [d.progetto, d.dettaglio].filter(Boolean).join(' · ')));
    const pdf = bottone('pill pieno', 'Scarica PDF', () => d.scelte ? prev.querySelector('.firma').scrollIntoView({ behavior: 'smooth', block: 'center' }) : scarica(d, key, pdf));
    barra.append(bottone('pill', '← Area', () => history.back()), t);
    if (d.id) barra.append(pdf);
    v.replaceChildren(barra, prev);
    torna = scrollY;
    $('area').hidden = true; v.hidden = false; document.body.classList.add('largo');
    history.pushState({ vista: 1 }, '');
    scrollTo(0, 0);
  } catch { b.textContent = 'Riprova'; }
  b.disabled = false;
}
function chiudi() {
  $('vista').hidden = true; $('vista').replaceChildren();
  $('area').hidden = false; document.body.classList.remove('largo');
  scrollTo(0, torna);
}
addEventListener('popstate', () => { if (!$('vista').hidden) chiudi(); });

const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function entra(codice, memoria) {
  const msg = $('msg'), btn = $('vai');
  if (!memoria && norm(codice).length !== 20) { msg.textContent = 'Il codice ha 5 blocchi da 4 caratteri: controlla di averlo scritto per intero.'; return; }
  btn.disabled = true; btn.textContent = 'Apro…'; msg.textContent = '';
  try {
    const { id, key, m } = memoria ? await derivaChiavi(Uint8Array.from(memoria.match(/../g), x => parseInt(x, 16))) : await chiavi(codice);
    const s = JSON.parse(new TextDecoder().decode(await apri(id, key)));
    mostra(s, key);
    if (!memoria && $('resta').checked) {
      try { sessionStorage.setItem(SESSIONE, hex(new Uint8Array(m))); sessionStorage.setItem(SESSIONE_PALLINO, JSON.stringify(await miniaturaPallino(s))); } catch {}
    }
    // link dalle mail: …/?apri=<titolo-del-documento> apre subito quel documento dopo il codice
    // (niente #: Gmail sul telefono mostra l'avviso di reindirizzamento e lo perde)
    const vai = new URLSearchParams(location.search).get('apri') || decodeURIComponent((location.hash.match(/^#apri=(.+)/) || [])[1] || '');
    const d = vai && s.file.find(f => f.web && slug(f.titolo) === vai);
    if (d) guarda(d, key, document.createElement('button'));
  } catch {
    if (memoria) dimentica();   // chiave della sessione non più valida (codice cambiato): si torna al modulo
    msg.textContent = memoria ? '' : 'Codice non riconosciuto. Controlla di averlo scritto per intero.';
  }
  btn.disabled = false; btn.textContent = 'Entra';
}

$('modulo').addEventListener('submit', e => { e.preventDefault(); entra($('codice').value); });
$('esci').addEventListener('click', () => { dimentica(); location.replace(location.pathname); });
// chi aveva spuntato «Resta connesso» in questa scheda rientra senza ridigitare il codice
try { const m = sessionStorage.getItem(SESSIONE); if (m && /^[0-9a-f]{64}$/.test(m)) entra('', m); } catch {}
