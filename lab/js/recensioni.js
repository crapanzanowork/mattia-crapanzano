// Recensioni del laboratorio 3D: un riquadro che sale dal basso dopo 40 secondi di visita (stelle, nome, messaggio)
// e una bacheca da sfogliare con i messaggi di tutti. I dati stanno su Supabase (progetto laboratorio-recensioni, UE).
// Privacy: niente si collega a Supabase finché qualcuno non invia una recensione o apre la bacheca (un clic).
// Il filtro (link, parolacce, troppe recensioni al minuto) sta nel database: qui si mostra solo il messaggio d'errore.
const URL_DB = 'https://cnqsoavryeinmfgefvaq.supabase.co/rest/v1/recensioni';
const CHIAVE = 'sb_publishable_17ApFQcyM37KZ5WDUXha-A_MauwNc2r';   // chiave pubblica: fatta per stare nel sito
const ATTESA = 40;          // secondi di visita prima del riquadro
const PER_PAGINA = 6;

const T = {
  titolo: ['Com\'è stata la visita?', 'How was your visit?'],
  sotto: ['Lascia un voto e due parole: le leggono tutti nella bacheca dell\'atrio.', 'Leave a rating and a few words: everyone can read them on the board in the lobby.'],
  nome: ['Il tuo nome (facoltativo)', 'Your name (optional)'],
  lavoro: ['Che lavoro abbiamo fatto insieme? Tutto il resto è facoltativo, tranne stelle e messaggio.', 'What did we work on together? Everything except stars and message is optional.'],
  ruolo: ['Azienda o ruolo', 'Company or role'], citta: ['Città', 'City'],
  msg: ['Com\'è andata? Cosa ti è piaciuto, cosa miglioreresti', 'How did it go? What you liked, what you would improve'],
  invia: ['Invia', 'Send'], dopo: ['Non ora', 'Not now'], bacheca: ['Leggi le recensioni', 'Read the reviews'],
  grazie: ['Grazie. La tua recensione è nella bacheca.', 'Thank you. Your review is on the board.'],
  stelle: ['Scegli da 1 a 5 stelle', 'Choose from 1 to 5 stars'], corto: ['Scrivi almeno qualche parola', 'Write at least a few words'],
  err: { link_non_ammessi: ['Niente link o indirizzi email, per favore.', 'No links or email addresses, please.'], parole_non_ammesse: ['Il messaggio contiene parole che non posso pubblicare.', 'The message contains words I cannot publish.'], troppe_recensioni: ['Troppe recensioni in questo momento: riprova tra un minuto.', 'Too many reviews right now: try again in a minute.'], rete: ['Non sono riuscito a inviarla. Riprova.', 'I could not send it. Please try again.'] },
  tBacheca: ['Bacheca delle recensioni', 'Reviews board'], vuota: ['Ancora nessuna recensione. Scrivi tu la prima.', 'No reviews yet. Be the first to write one.'],
  scrivi: ['Scrivi la tua', 'Write yours'], chiudi: ['Chiudi', 'Close'], anonimo: ['Visitatore', 'Visitor'], prec: ['Precedenti', 'Previous'], succ: ['Successive', 'Next'],
  media: ['media', 'average'], su: ['su', 'out of'], rec: ['recensioni', 'reviews'], carica: ['Carico le recensioni…', 'Loading reviews…'], nonCarica: ['Non riesco a caricare le recensioni.', 'I cannot load the reviews.'],
  privacy: ['Nome e messaggio diventano pubblici. Dettagli nella', 'Name and message become public. Details in the'], pLink: ['privacy', 'privacy policy'],
};
let L = 0;   // 0 italiano, 1 inglese
const t = k => T[k][L];
// lavori tra cui scegliere (stessi valori ammessi dal database)
const LAVORI = { foto: ['Foto', 'Photo'], video: ['Video', 'Video'], sito: ['Sito web', 'Website'], fune: ['Lavori su fune', 'Rope access'], soccorso: ['Soccorso', 'Rescue'], assistenza: ['Assistenza', 'Care'], visita: ['Ho visitato il sito', 'I visited the website'] };
const el = (tag, attrs = {}, ...figli) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k in e && k !== 'style') e[k] = v; else e.setAttribute(k, v); } e.append(...figli.filter(f => f != null)); return e; };
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };

const CSS = `
.rec-velo{position:fixed;inset:0;background:#0006;opacity:0;transition:opacity .3s;z-index:60}
.rec-velo.su{opacity:1}
.rec-foglio{position:fixed;left:0;right:0;bottom:0;z-index:61;margin:0 auto;max-width:520px;max-height:min(88vh,640px);min-height:50vh;overflow:auto;
  background:#131417;color:#ece8e1;border:1px solid #2a2b30;border-bottom:0;border-radius:18px 18px 0 0;padding:14px 22px calc(22px + env(safe-area-inset-bottom));
  transform:translateY(105%);transition:transform .45s cubic-bezier(.2,.8,.2,1);font-family:Archivo,system-ui,sans-serif;box-sizing:border-box}
.rec-foglio.su{transform:none}
@media (min-width:700px){.rec-foglio{min-height:0}}
.rec-maniglia{width:44px;height:5px;border-radius:3px;background:#3a3b41;margin:0 auto 14px}
.rec-foglio h2{font-size:24px;margin:0 0 6px;font-weight:800}
.rec-foglio p{margin:0 0 14px;color:#a9a39a;font-size:15px;line-height:1.45}
.rec-stelle{display:flex;gap:6px;margin:6px 0 16px}
.rec-stelle button{background:none;border:0;padding:4px;cursor:pointer;font-size:38px;line-height:1;color:#3a3b41;transition:color .15s,transform .15s}
.rec-stelle button.on{color:#f6c443}
.rec-stelle button:hover{transform:scale(1.08)}
.rec-stelle button:focus-visible,.rec-foglio input:focus-visible,.rec-foglio textarea:focus-visible,.rec-azioni button:focus-visible{outline:2px solid #c45cff;outline-offset:2px}
.rec-foglio input,.rec-foglio textarea{width:100%;box-sizing:border-box;background:#0b0c0f;border:1px solid #2a2b30;border-radius:10px;color:#ece8e1;font:16px Archivo,system-ui,sans-serif;padding:12px 14px;margin:0 0 10px}
.rec-foglio textarea{min-height:110px;resize:vertical}
.rec-chip{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.rec-chip button{border:1px solid #3a3b41;background:none;color:#ece8e1;border-radius:999px;padding:8px 13px;font:500 14px Archivo,system-ui,sans-serif;cursor:pointer}.rec-chip button.on{background:#ece8e1;color:#131417;border-color:#ece8e1}
.rec-et{font-size:13px;color:#a9a39a;margin:2px 0 8px}.rec-riga{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.rec-card .l{display:inline-block;font:12px "JetBrains Mono",monospace;color:#c9a47a;margin-top:6px}
.rec-conta{font:12px "JetBrains Mono",monospace;color:#6f6a63;text-align:right;margin:-6px 0 8px}
.rec-errore{color:#ff8a7a;font-size:14px;min-height:20px;margin:0 0 8px}
.rec-azioni{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.rec-azioni button{border-radius:999px;padding:12px 20px;font:600 15px Archivo,system-ui,sans-serif;cursor:pointer;border:1px solid #3a3b41;background:none;color:#ece8e1}
.rec-azioni button.primo{background:#ece8e1;color:#131417;border-color:#ece8e1}
.rec-azioni button:disabled{opacity:.5;cursor:default}
.rec-nota{font-size:12px;color:#6f6a63;margin-top:14px}.rec-nota a{color:#a9a39a}
.rec-bacheca{max-width:760px;min-height:70vh}
.rec-media{font:13px "JetBrains Mono",monospace;color:#a9a39a;margin:0 0 14px}
.rec-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:0 0 16px}
.rec-card{background:#1b1c20;border:1px solid #2a2b30;border-radius:12px;padding:14px;transform:rotate(var(--r,0deg))}
.rec-card .s{color:#f6c443;font-size:16px;letter-spacing:2px}
.rec-card .m{margin:8px 0 10px;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.rec-card .n{font:12px "JetBrains Mono",monospace;color:#8a857d}
.rec-pagine{display:flex;justify-content:space-between;align-items:center;gap:10px;font:13px "JetBrains Mono",monospace;color:#8a857d;margin-bottom:14px}
`;

let foglio, velo, voto = 0;
function apri(contenuto, classe = '') {
  chiudi(true);
  if (!document.getElementById('rec-css')) document.head.append(el('style', { id: 'rec-css' }, CSS));
  velo = el('div', { class: 'rec-velo', on: { click: () => chiudi() } });
  foglio = el('section', { class: 'rec-foglio ' + classe, role: 'dialog', 'aria-modal': 'true' }, el('div', { class: 'rec-maniglia' }), ...contenuto);
  document.body.append(velo, foglio);
  requestAnimationFrame(() => requestAnimationFrame(() => { velo.classList.add('su'); foglio.classList.add('su'); }));
  const primo = foglio.querySelector('button, input, textarea'); if (primo) setTimeout(() => primo.focus({ preventScroll: true }), 350);
}
function chiudi(subito = false) {
  if (!foglio) return; const f = foglio, v = velo; foglio = velo = null;
  if (subito) { f.remove(); v.remove(); return; }
  f.classList.remove('su'); v.classList.remove('su'); setTimeout(() => { f.remove(); v.remove(); }, 450);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && foglio) chiudi(); });

// ---------------------------------------------------------------- il riquadro per scrivere
export function scrivi(o = {}) {   // o.titolo, o.sotto: testi diversi (es. la pagina /recensione/)
  voto = 0;
  const stelle = el('div', { class: 'rec-stelle', role: 'radiogroup', 'aria-label': t('stelle') });
  for (let i = 1; i <= 5; i++) stelle.append(el('button', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': `${i}/5`, textContent: '★', on: { click: () => { voto = i; [...stelle.children].forEach((b, j) => { b.classList.toggle('on', j < i); b.setAttribute('aria-checked', String(j === i - 1)); }); } } }));
  let lavoro = null;
  const chip = el('div', { class: 'rec-chip', role: 'group', 'aria-label': t('lavoro') });
  for (const [k, v] of Object.entries(LAVORI)) chip.append(el('button', { type: 'button', 'aria-pressed': 'false', textContent: v[L], on: { click: e => { lavoro = lavoro === k ? null : k; [...chip.children].forEach(b => { const on = b === e.currentTarget && lavoro; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); }); } } }));
  const nome = el('input', { type: 'text', maxLength: 40, placeholder: t('nome'), autocomplete: 'name', 'aria-label': t('nome') });
  const ruolo = el('input', { type: 'text', maxLength: 60, placeholder: t('ruolo'), autocomplete: 'organization', 'aria-label': t('ruolo') });
  const citta = el('input', { type: 'text', maxLength: 40, placeholder: t('citta'), autocomplete: 'address-level2', 'aria-label': t('citta') });
  const msg = el('textarea', { maxLength: 600, placeholder: t('msg'), 'aria-label': t('msg') });
  const conta = el('div', { class: 'rec-conta', textContent: '0/600' }); msg.addEventListener('input', () => conta.textContent = msg.value.length + '/600');
  const errore = el('div', { class: 'rec-errore', role: 'alert' });
  const invia = el('button', { type: 'button', class: 'primo', textContent: t('invia') });
  invia.onclick = async () => {
    errore.textContent = '';
    if (!voto) { errore.textContent = t('stelle'); return; }
    if (msg.value.trim().length < 3) { errore.textContent = t('corto'); return; }
    invia.disabled = true;
    try {
      const r = await fetch(URL_DB, { method: 'POST', headers: { apikey: CHIAVE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ stelle: voto, nome: nome.value.trim() || null, messaggio: msg.value.trim(), lingua: L ? 'en' : 'it', lavoro, ruolo: ruolo.value.trim() || null, citta: citta.value.trim() || null }) });
      if (!r.ok) { const j = await r.json().catch(() => ({})); errore.textContent = (T.err[j.message] || (j.code === '23514' ? T.err.link_non_ammessi : T.err.rete))[L]; invia.disabled = false; return; }
      ss.set('rec-fatto', '1');
      apri([el('h2', { textContent: t('grazie') }), el('div', { class: 'rec-azioni' }, el('button', { type: 'button', class: 'primo', textContent: t('bacheca'), on: { click: () => bacheca() } }), el('button', { type: 'button', textContent: t('chiudi'), on: { click: () => chiudi() } }))]);
    } catch { errore.textContent = T.err.rete[L]; invia.disabled = false; }
  };
  apri([el('h2', { textContent: o.titolo?.[L] || t('titolo') }), el('p', { textContent: o.sotto?.[L] || t('sotto') }), stelle, el('div', { class: 'rec-et', textContent: t('lavoro') }), chip, nome, el('div', { class: 'rec-riga' }, ruolo, citta), msg, conta, errore,
    el('div', { class: 'rec-azioni' }, invia, el('button', { type: 'button', textContent: t('dopo'), on: { click: () => chiudi() } }), el('button', { type: 'button', textContent: t('bacheca'), on: { click: () => bacheca() } })),
    el('div', { class: 'rec-nota' }, t('privacy') + ' ', el('a', { href: '/privacy/', textContent: t('pLink') }), '.')]);
}

// ---------------------------------------------------------------- la bacheca da sfogliare (si aggiorna da sola ogni 30 secondi mentre è aperta)
const chi = r => [r.nome || t('anonimo'), [r.ruolo, r.citta].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
export async function bacheca() {
  let pagina = 0, tutte = [], timer = 0;
  const media = el('div', { class: 'rec-media', textContent: t('carica') }), lista = el('div', { class: 'rec-lista' });
  const info = el('span'), prec = el('button', { type: 'button', textContent: '← ' + t('prec') }), succ = el('button', { type: 'button', textContent: t('succ') + ' →' });
  const nav = el('div', { class: 'rec-pagine' }, el('div', { class: 'rec-azioni' }, prec), info, el('div', { class: 'rec-azioni' }, succ));
  const disegna = () => {
    const n = tutte.length, pag = Math.max(1, Math.ceil(n / PER_PAGINA)); pagina = Math.min(pagina, pag - 1);
    if (n) { const m = tutte.reduce((s, r) => s + r.stelle, 0) / n; media.textContent = `★ ${m.toFixed(1).replace('.', L ? '.' : ',')} ${t('media')} · ${n} ${n === 1 ? (L ? 'review' : 'recensione') : t('rec')}`; } else media.textContent = '';
    lista.replaceChildren(...(n ? tutte.slice(pagina * PER_PAGINA, (pagina + 1) * PER_PAGINA).map((r, i) => {
      const d = new Date(r.creato).toLocaleDateString(L ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
      return el('article', { class: 'rec-card', style: `--r:${((r.id * 37) % 5 - 2) * .4}deg` }, el('div', { class: 's', textContent: '★'.repeat(r.stelle) + '☆'.repeat(5 - r.stelle), 'aria-label': `${r.stelle}/5` }), el('p', { class: 'm', textContent: r.messaggio }), el('div', { class: 'n', textContent: chi(r) + ` · ${d}` }), LAVORI[r.lavoro] ? el('span', { class: 'l', textContent: r.lavoro === 'visita' ? (L ? 'Visited the website' : 'Ha visitato il sito') : LAVORI[r.lavoro][L] }) : null);
    }) : [el('p', { textContent: t('vuota') })]));
    info.textContent = `${pagina + 1} / ${pag}`; prec.disabled = pagina === 0; succ.disabled = pagina >= pag - 1; nav.style.display = pag > 1 ? '' : 'none';
  };
  const carica = async () => {
    try { const r = await fetch(URL_DB + '?select=id,creato,stelle,nome,messaggio,lavoro,ruolo,citta&order=creato.desc&limit=500', { headers: { apikey: CHIAVE } }); if (!r.ok) throw 0; tutte = await r.json(); disegna(); }
    catch { if (!tutte.length) media.textContent = t('nonCarica'); }
  };
  prec.onclick = () => { pagina--; disegna(); }; succ.onclick = () => { pagina++; disegna(); };
  apri([el('h2', { textContent: t('tBacheca') }), media, lista, nav,
    el('div', { class: 'rec-azioni' }, el('button', { type: 'button', class: 'primo', textContent: t('scrivi'), on: { click: () => { clearInterval(timer); scrivi(); } } }), el('button', { type: 'button', textContent: t('chiudi'), on: { click: () => { clearInterval(timer); chiudi(); } } }))], 'rec-bacheca');
  const f = foglio; await carica();
  timer = setInterval(() => { if (foglio !== f) return clearInterval(timer); carica(); }, 30000);
}

// ---------------------------------------------------------------- avvio: conta i secondi di visita (solo con la pagina in primo piano) e apre il riquadro una volta per sessione
export function avviaRecensioni({ lingua = 0 } = {}) {
  L = lingua;
  let s = +(ss.get('rec-secondi') || 0);
  const tick = setInterval(() => {
    if (document.hidden) return;
    s++; ss.set('rec-secondi', String(s));
    if (s >= ATTESA) { clearInterval(tick); if (!ss.get('rec-visto') && !ss.get('rec-fatto') && !foglio) { ss.set('rec-visto', '1'); scrivi(); } }
  }, 1000);
  return { lingua: n => { L = n; }, scrivi, bacheca };
}

// ultime n recensioni visibili (per la lavagna dell'atrio)
export async function ultime(n = 4) {
  const r = await fetch(URL_DB + `?select=id,creato,stelle,nome,messaggio,lavoro,ruolo,citta&order=creato.desc&limit=${n}`, { headers: { apikey: CHIAVE } });
  if (!r.ok) throw new Error('recensioni'); return r.json();
}
