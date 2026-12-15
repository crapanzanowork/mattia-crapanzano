// Testi, punti cliccabili e inquadrature del laboratorio.
import { NUOVA, sposta, spostaVista, areaDi } from './pianta-nuova.js';
// Coordinate in metri: x da -20 (sinistra) a 20 (destra), z da -16 (fondo) a 16 (portone), y in alto.

export const BASE = '/';                    // radice del sito (per CV e pagine): vale sia in anteprima sia online
export const CV = f => BASE + 'assets/cv/' + f;
// età calcolata dalla data di nascita (12/08/1996), così il testo non invecchia
export const ETA = (() => { const o = new Date(); return o.getFullYear() - 1996 - (o.getMonth() < 7 || (o.getMonth() === 7 && o.getDate() < 12) ? 1 : 0); })();
export const CONTATTI = {
  tel: '+393514658810', telTxt: '+39 351 465 8810', mail: 'crapanzano.work@gmail.com',
  wa: t => 'https://wa.me/393514658810?text=' + encodeURIComponent(t),
  linkedin: 'https://www.linkedin.com/in/mattia-crapanzano/', instagram: 'https://www.instagram.com/crapanzano.work/',
};

export const COLORI = { quota: '#ff5b1f', luce: '#c45cff', cura: '#ff4d6a', base: '#ece8e1', live: '#3fe07c' };

// Inquadrature, in metri reali (x -17..17, z -13.6 fondo .. 13.6 portone): pos = dove sta la camera, look = dove guarda, fov = moltiplicatore dell'angolo
// la panoramica sta al centro, sopra il salottino: da lì si gira tutto attorno
export const VISTE = {
  fuori:     { pos: [0, 2.0, 34], look: [0, 4.6, 13.6] },
  casa:      { pos: [0, 5.6, 1.6], look: [0, 1.3, -9], fov: 1.25, portrait: { pos: [0, 5.4, 2.4], look: [0, 1.1, -8], fov: 1.3 } },
  salottino: { pos: [0, 1.7, 12.4], look: [0, .8, 7.7] },
  faq:       { pos: [.25, 1.25, 9.15], look: [-.05, .4, 8.15] },
  attestati: { pos: [0, 1.7, 8.9], look: [0, 2.0, 3.1] },
  bacheca:   { pos: [4.25, 1.7, 10.2], look: [6.3, 1.35, 8.8] },
  sup:       { pos: [-12.9, 1.9, 7.0], look: [-16.6, 1.6, 8.6] },
  boulder:   { pos: [-10.4, 2.5, 8.4], look: [-16.5, 2.1, 2.9] },
  quota:     { pos: [-9.2, 1.7, -1.5], look: [-10.2, 2.8, -10.5], fov: 1.25 },
  struttura: { pos: [-5.6, 1.7, -4.6], look: [-10.2, 4.4, -10.9], fov: 1.1 },
  tripode:   { pos: [-6.6, 2.0, -2.2], look: [-9.4, 1.0, -5.0] },
  polaroid:  { pos: [-11.2, 1.6, -.2], look: [-12.8, .9, -2.5] },
  videoquota:{ pos: [-5.1, 1.65, -1.9], look: [-6.3, 1.55, -3.4] },
  luce:      { pos: [3.8, 1.7, -2.2], look: [-.4, 2.3, -12.5], fov: 1.2 },
  macchina:  { pos: [-2.3, 1.42, -8.2], look: [-3.0, 1.12, -9.25] },
  scrivania: { pos: [-.5, 1.25, -9.05], look: [.2, 1.0, -10.9], fov: 1.15 },   // seduto alla scrivania: a destra si vede la stampante
  telefono:  { pos: [.06, 1.04, -9.6], look: [-.05, .76, -9.93] },
  tv:        { pos: [4.2, 1.15, -8.5], look: [5.0, 2.1, -13.5], fov: 1.0 },   // seduto in poltrona davanti al telo
  consulenza:{ pos: [2.2, 1.2, -3.5], look: [2.9, .85, -4.8], fov: 1.1 },   // seduto al tavolo
  set:       { pos: [8.0, 1.7, -5.2], look: [12.2, 1.35, -10.8], fov: 1.15 },
  cura:      { pos: [6.5, 1.7, 6.0], look: [15.0, 1.6, 7.2], fov: 1.25 },
  divise:    { pos: [9.6, 1.6, .75], look: [9.6, 1.45, 3.0], fov: 1.3 },
  finestra:  { pos: [10.8, 1.7, 5.0], look: [21.0, 1.5, 3.4], fov: 1.1 },
  barella:   { pos: [8.9, 2.1, 5.2], look: [12.0, .8, 8.4] },
  radio:     { pos: [8.4, 1.7, 9.6], look: [7.3, 1.2, 13.4] },
  borsone:   { pos: [13.4, 1.5, 11.0], look: [13.4, .7, 13.3] },
  vvf:       { pos: [10.2, 1.85, 9.2], look: [10.2, 1.3, 13.4], portrait: { pos: [10.3, 2.2, 6.6], look: [10.3, 1.15, 13.4], fov: 1.15 } },
};

// Punti cliccabili. zona = a quale zona appartiene ('' = sempre visibile dalla panoramica)
// at = posizione del pallino. livello 1 = si vede dalla panoramica, 2 = solo dentro la sua zona
const PUNTI_TUTTI = [
  { id: 'quota', zona: '', livello: 1, colore: 'quota', at: [-10.2, 6.9, -10.9] },
  { id: 'luce', zona: '', livello: 1, colore: 'luce', at: [-.5, 3.6, -12.6] },
  { id: 'cura', zona: '', livello: 1, colore: 'cura', at: [9.0, 3.4, 9.6] },
  { id: 'salottino', zona: '', livello: 1, colore: 'base', at: [0, 1.3, 7.6] },
  { id: 'bacheca', zona: '', livello: 1, colore: 'base', at: [6.3, 2.3, 8.8] },
  { id: 'sup', zona: '', livello: 1, colore: 'base', at: [-16.0, 2.6, 8.4] },
  { id: 'attestati', zona: '', livello: 1, colore: 'base', at: [0, 3.2, 3.2] },
  { id: 'faq', zona: '', livello: 1, colore: 'base', at: [-.05, .75, 8.19] },

  { id: 'boulder', zona: 'quota', livello: 2, colore: 'quota', at: [-14.6, 3.4, 3.4] },
  { id: 'struttura', zona: 'quota', livello: 2, colore: 'quota', at: [-8.2, 4.6, -8.6] },
  { id: 'tripode', zona: 'quota', livello: 2, colore: 'quota', at: [-9.4, 2.2, -5.0] },
  { id: 'polaroid', zona: 'quota', livello: 2, colore: 'quota', at: [-12.8, 1.0, -2.4] },
  { id: 'videoquota', zona: 'quota', livello: 2, colore: 'quota', at: [-6.3, 2.5, -3.4] },

  { id: 'macchina', zona: 'luce', livello: 2, colore: 'luce', at: [-3.0, 1.45, -9.2] },
  { id: 'scrivania', zona: 'luce', livello: 2, colore: 'luce', at: [-.6, 1.45, -10.4] },
  { id: 'telefono', zona: 'luce', livello: 2, colore: 'live', at: [-.05, .92, -9.93] },
  { id: 'tv', zona: 'luce', livello: 2, colore: 'luce', at: [5.0, 3.6, -13.4] },
  { id: 'stampante', zona: 'luce', livello: 2, colore: 'luce', at: [.96, 1.4, -10.98] },
  { id: 'set', zona: 'luce', livello: 2, colore: 'luce', at: [13.6, 2.4, -12.4] },
  { id: 'consulenza', zona: 'luce', livello: 2, colore: 'luce', at: [2.8, 1.35, -4.7] },

  { id: 'divise', zona: 'cura', livello: 2, colore: 'cura', at: [9.6, 2.5, 3.0] },
  { id: 'finestra', zona: 'cura', livello: 2, colore: 'cura', at: [16.5, 5.4, 6.8] },
  { id: 'barella', zona: 'cura', livello: 2, colore: 'cura', at: [11.9, 1.4, 8.7] },
  { id: 'radio', zona: 'cura', livello: 2, colore: 'cura', at: [6.6, 2.1, 13.3] },
  { id: 'borsone', zona: 'cura', livello: 2, colore: 'cura', at: [13.4, 1.2, 13.2] },
  { id: 'vvf', zona: 'cura', livello: 2, colore: 'cura', at: [10.38, 2.45, 13.2] },
];
// a quale zona porta ogni punto (per la barra in basso e per mostrare i pallini interni)
export const ZONA_DI = Object.fromEntries(PUNTI_TUTTI.map(p => [p.id, p.zona || (['quota', 'luce', 'cura'].includes(p.id) ? p.id : '')]));

// Il laboratorio si carica a pezzi: l'atrio con le due porte, l'ala In luce e l'ala In soccorso. Quale, lo dicono ?ala= o il punto nell'indirizzo (#punto).
let QUI = '';   // l'ala caricata: la stampante c'è nell'atrio e in In luce
const alaDi = id => {
  if (id === 'stampante') return QUI === 'luce' ? 'luce' : 'atrio';
  if (/^porta-/.test(id)) return '';
  if (['salottino', 'faq', 'attestati', 'bacheca'].includes(id)) return 'atrio';
  const p = PUNTI_TUTTI.find(x => x.id === id); if (!p) return '';
  if (id === 'luce' || p.zona === 'luce') return 'luce';
  if (['quota', 'cura', 'sup'].includes(id) || ['quota', 'cura'].includes(p.zona)) return 'soccorso';
  return 'atrio';
};
// nella nuova pianta l'edificio è uno solo: tutto è caricato insieme, niente passaggi da un'ala all'altra
export const ALA_DI = id => NUOVA ? 'tutti' : alaDi(id);
export const ALA = (() => {
  if (NUOVA) return 'tutti';
  if (typeof location === 'undefined') return 'tutti';   // gli script di pubblicazione leggono tutto
  const q = new URLSearchParams(location.search).get('ala'); if (['atrio', 'luce', 'soccorso'].includes(q)) return q;
  const h = location.hash.slice(1); return (h && alaDi(h)) || 'atrio';
})();
QUI = ALA;
// In soccorso tutto il blocco di sinistra (In quota e fuori orario) è accostato a In cura: le sue inquadrature e i suoi pallini si spostano di DXS metri
export const DXS = 10;
if (!NUOVA) for (const k of ['quota', 'struttura', 'tripode', 'polaroid', 'videoquota', 'boulder', 'sup']) {
  for (const v of [VISTE[k], VISTE[k] && VISTE[k].portrait]) if (v) { v.pos[0] += DXS; v.look[0] += DXS; }
  const p = PUNTI_TUTTI.find(p => p.id === k); if (p) p.at[0] += DXS; }
if (!NUOVA) PUNTI_TUTTI.find(p => p.id === 'quota').at = [.25, 2.9, -.2];   // i pallini delle due stanze stanno sui passaggi
if (!NUOVA) PUNTI_TUTTI.find(p => p.id === 'cura').at = [5.8, 2.9, 6.0];
// Nuova pianta: inquadrature e pallini seguono gli arredi nella loro nuova posizione (pianta-nuova.js)
if (NUOVA) {
  const LATO = ['quota', 'struttura', 'tripode', 'polaroid', 'videoquota', 'boulder', 'sup'];
  for (const p of PUNTI_TUTTI) { if (p.id === 'stampante') continue; const a = alaDi(p.id) || 'atrio', l = LATO.includes(p.id) ? 1 : 0;
    spostaVista(a, VISTE[p.id], l); const k = areaDi(a, p.at[0], p.at[2], l); if (k) { const [x, z] = sposta(k, p.at[0], p.at[2]); p.at = [x, p.at[1], z]; } }
  VISTE.boulder = { pos: [11.4, 1.7, 6.4], look: [5.6, 1.7, 6.2] };   // il boulder sta sulla parete verso l'atrio: lo si guarda di fronte
  if (VISTE.fuori) { VISTE.fuori.pos = [VISTE.fuori.pos[0], VISTE.fuori.pos[1], VISTE.fuori.pos[2] - 3.6]; VISTE.fuori.look = [VISTE.fuori.look[0], VISTE.fuori.look[1], VISTE.fuori.look[2] - 3.6]; }
}
// La stampante: in In luce accanto alla scrivania, in In soccorso nella base operativa. p = dove sta (x, z), ry = verso cui è girata (gradi)
export const STAMPA = NUOVA ? { p: sposta('stampanteA', -7.527, 7.838), ry: 72 + 180 } : ALA === 'luce' ? { p: [.96, -10.98], ry: -18 } : { p: [-7.527, 7.838], ry: 72 };
{ const [sx, sz] = STAMPA.p, a = STAMPA.ry * Math.PI / 180, fx = Math.sin(a), fz = Math.cos(a);
  VISTE.stampante = { pos: [sx + 1.2 * fx, 1.5, sz + 1.2 * fz], look: [sx, .98, sz] };
  VISTE.foglio = { pos: [sx + .683 * fx, 1.4, sz + .683 * fz], look: [sx + .326 * fx, .97, sz + .326 * fz] };   // primo piano sul CV appena stampato
  const ps = PUNTI_TUTTI.find(p => p.id === 'stampante'); ps.at = [sx, 1.4, sz]; if (ALA !== 'luce') { ps.zona = ''; ps.livello = 1; ps.colore = 'base'; } }   // nell'atrio il pallino si vede subito
if (NUOVA) VISTE.mappa = { pos: [-3.3, 1.7, 4.4], look: [-5.38, 1.68, 4.4], portrait: { pos: [-1.2, 1.7, 4.4], look: [-5.38, 1.68, 4.4] } };   // la mappa "Sei qui" dell'atrio, da vicino
if (NUOVA) PUNTI_TUTTI.push({ id: 'recensioni', zona: '', livello: 1, colore: 'base', at: [-5.2, 2.75, -8.2] });   // bacheca delle recensioni nell'atrio
export const PUNTI = ALA === 'tutti' ? PUNTI_TUTTI : PUNTI_TUTTI.filter(p => ALA_DI(p.id) === ALA);
// Le porte: un pallino con l'etichetta su ogni passaggio verso un altro ambiente (id 'porta-<ambiente>')
for (const [id, colore, at] of ({ atrio: [['porta-luce', 'luce', [-5.4, 2.4, 3.3]], ['porta-soccorso', 'quota', [5.4, 2.4, 3.3]]], luce: [['porta-soccorso', 'quota', [-6.0, 2.6, -5.2]]], soccorso: [['porta-luce', 'luce', [5.5, 2.6, 1.9]]] }[ALA] || []))
  PUNTI.push({ id, zona: '', livello: 1, colore, at });
// Inquadrature di partenza di ogni ambiente: all'altezza degli occhi, come se ci si camminasse dentro
export const CASA = {
  atrio:    { pos: [0, 1.7, 13.0], look: [0, 1.9, 3.0], fov: 1.3 },
  luce:     { pos: [-4.6, 1.7, -2.0], look: [6.5, 1.5, -10.5], fov: 1.1 },
  soccorso: { pos: [2.6, 1.7, 12.4], look: [.8, 1.7, 0], fov: 1.25 },   // si arriva nel fuori orario: di fronte il passaggio per In quota, a destra quello per In cura
};
if (NUOVA) Object.assign(CASA, {   // nuova pianta: si entra dall'ingresso guardando il salottino e lo schermo in fondo; le ali si guardano dal passaggio
  atrio:    { pos: [0, 1.7, 12.2], look: [0, 1.9, -8], fov: 1.25 },
  luce:     { pos: [-6.6, 1.7, 0], look: [-15, 1.4, -3.5], fov: 1.15 },
  soccorso: { pos: [6.6, 1.7, 0], look: [15, 1.4, -2.5], fov: 1.15 },
});
if (CASA[ALA]) VISTE.casa = CASA[ALA]; else if (NUOVA) VISTE.casa = CASA.atrio;
// Punti sul pavimento: ci si "cammina" cliccandoli, e ognuno è un'inquadratura ad altezza d'occhio
export const PASSI = {
  luce: [
    { pos: [-4.6, -2.0], look: [6.5, 1.5, -10.5] }, { pos: [-1.6, -6.4], look: [-.6, 1.3, -11.0] }, { pos: [2.8, -2.2], look: [2.8, 1.0, -5.0] },
    { pos: [5.0, -5.2], look: [5.0, 2.2, -13.2] }, { pos: [8.4, -5.0], look: [12.0, 1.4, -9.0] }, { pos: [-2.2, -5.2], look: [-6.2, 1.9, -5.2] },
  ],
  soccorso: [
    { pos: [2.6, 12.4], look: [.8, 1.7, 0] }, { pos: [-1.2, 6.4], look: [-7.0, 2.0, 3.4] }, { pos: [2.6, 9.6], look: [-.4, 1.5, 13.4] },
    { pos: [.4, -2.4], look: [-.2, 2.8, -10.9] }, { pos: [-2.4, -4.6], look: [-2.8, .9, -2.4] }, { pos: [7.4, 6.0], look: [17.0, 1.6, 6.8] }, { pos: [10.0, 10.0], look: [10.6, 1.4, 13.4] },
  ],
  atrio: [
    { pos: [-6.0, 9.34], look: [-7.8, 1.0, 8.6], h: 1.25 },   // seduti alla scrivania: di fronte la stampante
  ],
};
if (NUOVA) for (const [a2, l] of Object.entries(PASSI)) l.forEach(p => { const v = spostaVista(a2, { pos: [p.pos[0], 1.7, p.pos[1]], look: p.look }); p.pos = [v.pos[0], v.pos[2]]; p.look = v.look; });
for (const [a2, l] of Object.entries(PASSI)) l.forEach((p, i) => { p.id = `passo-${a2}-${i + 1}`; VISTE[p.id] = { pos: [p.pos[0], p.h || 1.7, p.pos[1]], look: p.look, fov: 1.15 }; });

// Video su YouTube (TV di In luce)
export const VIDEO_YT = [  // [id, titolo, sottotitolo, sottotitolo in inglese]
  ['zNV7I6VappI', 'Istituto Salesiano San Zeno', 'Open Day', 'Open Day'],
  ['SEUCP8vhjmQ', 'Missio Giovani Vicenza', 'El Campesino', 'El Campesino'],
  ['RthEJu2l68c', 'Festival della Missione', 'Spot · Milano 2022', 'Commercial · Milan 2022'],
  ['swnCMtJpE_M', 'Missio Giovani', 'Thailandia 2022', 'Thailand 2022'],
  ['WMwMvWZXViM', 'Patrimonio Europeo', 'Spot istituzionale', 'Institutional film'],
  ['-omNAXXxkcU', 'Le Donatella', 'Videoclip', 'Music video'],
  ['9okaU4dJcLY', 'Hostaria Càneva', 'Spot', 'Commercial'],
];
// i video con altre persone riconoscibili vanno pubblicati solo con il loro ok (attrezzatura.mp4: ok ricevuto il 2026-10-18)
const VQ = [['video/irata-salita.mp4', ['Salita su corda', 'Rope ascent']], ['video/attrezzatura.mp4', ['L\'attrezzatura', 'The gear']],
            ['video/irata-capannone.mp4', ['Il capannone di Sicurlive', 'The Sicurlive hall']], ['video/irata-saluto.mp4', ['Pronto a salire', 'Ready to climb']]];
export const VIDEO_QUOTA = VQ.map(v => v[0]);
export const VIDEO_QUOTA_NOMI = VQ.map(v => v[1]);
export const SITI = [
  ['Lorenzi Cleaning Service', 'https://www.lorenzics.com/'],
  ['Alessio Burini · artista circense', 'https://www.alessioburini.it/'],
  ['Osteopata Michele Zoccari', 'https://www.michelezoccariosteopata.it/'],
  ['Onoranze funebri La Luce', 'https://www.onoranzefunebrilaluce.it/'],
  ['Arked (collaborazione)', 'https://www.arked.it/'],
];
export const ATTESTATI = [  // [titolo, dettaglio, nota] in italiano e in inglese
  [['IRATA', 'Livello 1', 'Rope Access Technician'], ['IRATA', 'Level 1', 'Rope Access Technician']],
  [['Modulo A', 'Lavori in quota', 'Accesso su fune'], ['Module A', 'Work at height', 'Rope access (Italy)']],
  [['ITRA', 'Livello 2', 'fino al 2029'], ['ITRA', 'Level 2', 'valid to 2029']],
  [['Spazi confinati', 'D.P.R. 177/2011', '12 ore'], ['Confined spaces', 'D.P.R. 177/2011', '12 hours']],
  [['OSS', 'Qualifica', 'Operatore Socio Sanitario'], ['OSS', 'Qualification', 'Healthcare assistant']],
  [['BLSD', 'Adulto', 'Rianimazione e DAE'], ['BLSD', 'Adult', 'CPR and AED']],
  [['BLSD', 'Pediatrico', 'Rianimazione e DAE'], ['BLSD', 'Paediatric', 'CPR and AED']],
  [['PTC', 'Base', 'Trauma preospedaliero'], ['PTC', 'Basic', 'Prehospital trauma care']],
  [['Primo soccorso', '16 ore', '2026'], ['First aid', '16 hours', '2026']],
  [['Antincendio', 'Livello 2', '8 ore'], ['Fire safety', 'Level 2', '8 hours']],
  [['Estricazione', 'Corso', '2026'], ['Extrication', 'Course', '2026']],
  [['MIOS', 'Corso', '2026'], ['MIOS', 'Course', '2026']],
  [['Sicurezza', 'Lavoratori', '4 + 12 ore'], ['Workplace safety', 'Workers', '4 + 12 hours']],
  [['Drone', 'EASA A1/A3', 'fino al 2030'], ['Drone', 'EASA A1/A3', 'valid to 2030']],
];

// Testi: [italiano, inglese]
export const T = {
  entra: ['Entra nel mio laboratorio', 'Enter my workshop'],
  classico: ['Preferisci leggere? Vai al sito classico', 'Rather read? Go to the classic site'],
  legali: ['Note legali', 'Legal notice'],
  canvas: ['Laboratorio 3D di Mattia Crapanzano: tutti i contenuti sono anche nella versione testo', 'Mattia Crapanzano\'s 3D workshop: all the content is also in the text version'],
  salta: ['Vai alla versione testo', 'Skip to the text version'],
  carico: [['Accendo le luci del capannone…', 'Controllo i nodi…', 'Pulisco l\'obiettivo…', 'Sistemo la barella…', 'Preparo il caffè…'],
           ['Switching on the warehouse lights…', 'Checking the knots…', 'Cleaning the lens…', 'Setting up the stretcher…', 'Making coffee…']],
  pronto: ['Pronto.', 'Ready.'],
  suggerimento: ['Muovi il mouse per guardarti intorno · rotella per allontanarti · clicca gli oggetti', 'Move the mouse to look around · scroll to step back · click the objects'],
  suggerimentoTouch: ['Trascina per guardarti intorno · tocca gli oggetti', 'Drag to look around · tap the objects'],
  squilla: ['Squilla · rispondi', 'Ringing · answer'],
  barra: { casa: ['Panoramica', 'Overview'], quota: ['In quota', 'At height'], luce: ['In luce', 'In focus'], cura: ['In cura', 'In care'],
           stampante: ['Scarica il CV', 'Download CV'], telefono: ['Contatti', 'Contacts'] },
  comandi: { giorno: ['Giorno', 'Day'], notte: ['Notte', 'Night'], audio: ['Musica e suoni', 'Music and sounds'] },
  ora: { giorno: ['luce del giorno', 'daylight'], notte: ['luci accese', 'lights on'], alba: ['alba', 'dawn'], tramonto: ['tramonto', 'sunset'] },
  testo: ['Versione testo', 'Text version'], torna3d: ['Torna al laboratorio', 'Back to the workshop'],
  chiudi: ['Chiudi', 'Close'], espandi: ['Mostra tutto', 'Show more'], torna: ['Torna alla panoramica', 'Back to overview'],
  giro: ['Fai il giro', 'Take the tour'], poi: ['Poi', 'Next'], prima: ['Indietro', 'Back'],
  cerca: ['Chiedimi cosa ti serve', 'Ask me what you need'], nessuno: ['Non l\'ho trovato. Prova con una di queste:', 'I couldn\'t find that. Try one of these:'], suggeriti: ['Ti potrebbe servire', 'You might need'], indietro: ['Indietro', 'Back'],
};

// Giro guidato: l'ordine in cui si visitano i punti con Avanti / Indietro (finisce sui contatti)
// il giro guidato, ambiente per ambiente: parte da quello che si vede appena arrivati
const PERCORSO_TUTTO = ['salottino', 'faq', 'attestati', 'bacheca', 'boulder', 'sup', 'quota', 'struttura', 'tripode', 'polaroid', 'videoquota', 'cura', 'divise', 'finestra', 'barella', 'radio', 'borsone', 'vvf',
  'luce', 'macchina', 'scrivania', 'telefono', 'stampante', 'consulenza', 'tv', 'set'];
export const PERCORSO = ALA === 'tutti' ? PERCORSO_TUTTO : PERCORSO_TUTTO.filter(k => ALA_DI(k) === ALA);

const cvBtn = (it, en, f, fEn) => ({ t: [it, en], u: [CV(f), CV(fEn)], dl: 1 });

// Pannelli: lab = etichetta, h = titolo (con <em> per la parola in corsivo), p = testo, li = elenco, btn = pulsanti
// Tono: frasi corte e concrete, in prima persona, un filo di ironia sul lato creativo e serietà sul soccorso.
export const PANNELLI = {
  quota: { c: 'quota', lab: ['01 · In quota', '01 · At height'],
    h: ['Su fune, <em>con la testa del soccorritore.</em>', 'On the rope, <em>with a rescuer\'s mind.</em>'],
    p: ['Sono tecnico su fune IRATA di livello 1 e tecnico di soccorso con corde ITRA di livello 2, con il Modulo A per lavorare su fune anche in Italia e l\'abilitazione per gli spazi confinati. Vengo dal soccorso: lavoro in ambulanza con la Croce Rossa e sono vigile del fuoco volontario. Disponibile per trasferte e turnazioni, in Italia e all\'estero.',
        'I am an IRATA Level 1 rope access technician and an ITRA Level 2 rope rescue technician, with the Italian Module A to work on ropes in Italy too and the confined spaces qualification. I come from rescue work: I work on ambulances with the Red Cross and I am a volunteer firefighter. Available for travel and rotations, in Italy and abroad.'],
    li: [[['IRATA', 'livello 1'], ['Modulo A', 'valido in Italia'], ['ITRA', 'livello 2, soccorso con corde'], ['Trasferte', 'Italia, estero, turnazioni']],
         [['IRATA', 'level 1'], ['Module A', 'valid in Italy'], ['ITRA', 'level 2, rope rescue'], ['Travel', 'Italy, abroad, rotations']]],
    btn: [{ t: ['Guarda i video', 'Watch the videos'], go: 'videoquota', cl: 'c' }, cvBtn('Scarica il CV', 'Download CV', 'Mattia-Crapanzano-CV-Lavori-in-quota.pdf', 'Mattia-Crapanzano-CV-Rope-access-EN.pdf')] },
  struttura: { c: 'quota', lab: ['Struttura di addestramento', 'Training rig'],
    h: ['Cinque giorni <em>appeso qui.</em>', 'Five days <em>hanging here.</em>'],
    p: ['L\'IRATA l\'ho preso da Sicurlive: cinque giorni di corso e un esame con un valutatore esterno. Salite, discese, frazionamenti, deviatori e il recupero di un compagno bloccato sulla corda. Questa struttura è la copia di quella dove mi sono allenato.',
        'I earned my IRATA at Sicurlive: a five-day course and an exam with an external assessor. Ascents, descents, rebelays, deviations and rescuing a teammate stuck on the rope. This rig is a copy of the one I trained on.'],
    btn: [{ t: ['Guarda i video', 'Watch the videos'], go: 'videoquota', cl: 'c' }] },
  boulder: { c: 'quota', lab: ['Fuori orario · boulder', 'Off duty · bouldering'],
    h: ['Principiante, <em>e si vede.</em>', 'Beginner, <em>and it shows.</em>'],
    p: ['Arrampico da poco. Mi piace perché prima di muoverti devi leggere la parete e decidere dove mettere mani e piedi: lo stesso ragionamento che serve sulla corda.',
        'I started climbing recently. I like it because you have to read the wall before you move and decide where your hands and feet go: the same thinking you need on the rope.'] },
  tripode: { c: 'quota', lab: ['Tripode e barella', 'Tripod and stretcher'],
    h: ['Riportare su <em>chi è rimasto giù.</em>', 'Bringing back up <em>whoever is stuck below.</em>'],
    p: ['Il tripode si monta sopra pozzi, cisterne e vani stretti: con il verricello e la barella si recupera chi non riesce a uscire da solo. Qui si incontrano le mie due strade, la tecnica su corda e l\'esperienza in ambulanza. A novembre 2026 ho ottenuto con Prevent la certificazione ITRA di Tecnico di Soccorso con Corde di Livello 2.',
        'The tripod goes over wells, tanks and confined spaces: with the winch and the stretcher you bring up whoever cannot get out alone. This is where my two paths meet: rope technique and ambulance experience. In November 2026 I earned, with Prevent, the ITRA certification as a Rope Rescue Technician, Level 2.'],
    li: [[['Certificazione ITRA', 'Livello 2'], ['Formazione', 'Prevent'], ['Ruolo', 'tecnico di soccorso con corde']],
         [['ITRA certification', 'Level 2'], ['Training', 'Prevent'], ['Role', 'rope rescue technician']]] },
  polaroid: { c: 'quota', lab: ['Il tavolo delle foto', 'The photo table'],
    h: ['Il corso, <em>in cinque foto.</em>', 'The course, <em>in five photos.</em>'],
    p: ['L\'imbrago nuovo, la palestra di Sicurlive, le corde in coppia e il giorno dell\'esame.', 'The new harness, the Sicurlive gym, the twin ropes and exam day.'],
    foto: ['foto/irata-allenamento-sicurlive.jpg', 'foto/irata-imbrago.jpg', 'foto/quota-capannone.jpg', 'foto/quota-attrezzatura.jpg'] },
  videoquota: { c: 'quota', lab: ['Video dal corso', 'Course videos'], h: ['Guardami <em>salire.</em>', 'Watch me <em>climb.</em>'],
    p: ['Spezzoni girati durante il corso IRATA da Sicurlive: salite, attrezzatura e il capannone dove mi sono allenato.', 'Clips shot during the IRATA course at Sicurlive: ascents, gear and the hall where I trained.'], video: 'quota' },
  sup: { c: 'base', lab: ['Fuori orario', 'Off duty'], h: ['Il tempo libero <em>lo passo così.</em>', 'This is how <em>I spend my time off.</em>'],
    p: ['Sul SUP quando c\'è acqua, sulla parete boulder quando piove. Equilibrio, presa e testa libera: sono anche il miglior allenamento per la corda.',
        'On the SUP when there is water, on the bouldering wall when it rains. Balance, grip and a clear head: also the best training for rope work.'],
    btn: [{ t: ['Vedi la parete boulder', 'See the bouldering wall'], go: 'boulder', cl: 'c' }] },

  luce: { c: 'luce', lab: ['02 · In luce', '02 · In focus'],
    h: ['Racconto aziende <em>per immagini.</em>', 'I tell companies\' stories <em>in pictures.</em>'],
    p: ['Faccio foto e video da dieci anni: ho avuto uno studio di produzione, ho lavorato in TV e sui set. Oggi lavoro con aziende e scuole: foto, video, riprese con il drone, siti web e consulenza di comunicazione.',
        'I have been doing photo and video for ten years: I ran a production studio and worked in TV and on film sets. Today I work with companies and schools: photo, video, drone footage, websites and communication consulting.'],
    li: [[['Foto e video', 'eventi, scuole, aziende'], ['Drone', 'EASA A1/A3'], ['Siti web', 'dal progetto alla messa online'], ['Consulenza', 'comunicazione e social']],
         [['Photo and video', 'events, schools, companies'], ['Drone', 'EASA A1/A3'], ['Websites', 'from design to launch'], ['Consulting', 'communication and social']]],
    btn: [{ t: ['Guarda i lavori', 'See the work'], go: 'tv', cl: 'c' }, { t: ['Foto e video', 'Photo and video'], u: [BASE + 'luce/foto-video/', BASE + 'en/luce/photo-video/'] },
          { t: ['Siti web', 'Websites'], u: [BASE + 'luce/siti-web/', BASE + 'en/luce/websites/'] }, cvBtn('Scarica il CV', 'Download CV', 'Mattia-Crapanzano-CV-Foto-e-video.pdf', 'Mattia-Crapanzano-CV-Photo-video-EN.pdf')] },
  macchina: { c: 'luce', lab: ['Come ho cominciato', 'How I started'],
    h: ['Prima di tutto, <em>una macchina fotografica.</em>', 'First of all, <em>a camera.</em>'],
    p: ['Ho cominciato raccontando storie di persone, con una macchina fotografica. Poi sono arrivati lo studio, la televisione e la comunicazione per le aziende.', 'I started by telling people\'s stories with a camera. Then came the studio, television and communication for companies.'],
    tappe: [['2017 · Fotografo e videomaker', 'Reportage e storytelling documentaristico per brand, progetti culturali ed eventi: per un periodo ho seguito Fatima Haidari. Oggi con partita IVA.', '2017 · Photographer and videomaker', 'Reportage and documentary storytelling for brands, cultural projects and events: for a time I followed Fatima Haidari. Now freelance with a VAT number.'],
            ['2021 · Magistral Studios', 'Ho fondato e guidato uno studio di produzione indipendente a Lonigo: video, foto e visual storytelling.', '2021 · Magistral Studios', 'I founded and ran an independent production studio in Lonigo: video, photo and visual storytelling.'],
            ['2023 · Operatore di ripresa TV', 'Videomedia, Vicenza: telegiornali, servizi esterni e format documentaristici.', '2023 · TV camera operator', 'Videomedia, Vicenza: news, outside broadcasts and documentary formats.'],
            ['2025 · Comunicazione e strategia visiva', 'Arked Partners, Verona: identità visiva, social e direzione foto e video.', '2025 · Communication and visual strategy', 'Arked Partners, Verona: visual identity, social media, photo and video direction.'],
            ['Clienti', 'Istituto Salesiano San Zeno (video dell\'open day), Cupra (foto per la newsletter), Lo Stato Sociale e Le Donatella, Arked Partners.', 'Clients', 'Istituto Salesiano San Zeno (open day video), Cupra (newsletter photos), Lo Stato Sociale and Le Donatella, Arked Partners.']] },
  scrivania: { c: 'luce', lab: ['Siti web', 'Websites'], h: ['Siti fatti <em>per farsi trovare.</em>', 'Websites built <em>to be found.</em>'],
    p: ['Progetto, metto online e tengo aggiornati siti per professionisti e piccole aziende, su Wix (sono Wix Partner, livello Creativo) o su misura con l’intelligenza artificiale. Questi sono alcuni dei clienti.',
        'I design, launch and maintain websites for professionals and small businesses, on Wix (I am a Wix Partner, Creative level) or custom-built with AI. These are some of the clients.'], siti: 1,
    btn: [{ t: ['Tutto sui siti web', 'All about websites'], u: [BASE + 'luce/siti-web/', BASE + 'en/luce/websites/'], cl: 'c' }] },
  telefono: { c: 'live', lab: ['Contatti', 'Contacts'], h: ['Squillava <em>per te.</em>', 'It was ringing <em>for you.</em>'],
    p: ['Per un lavoro, un preventivo o anche solo una domanda: chiamami o scrivimi. Rispondo io, di solito in giornata.', 'For a job, a quote or just a question: call or message me. I answer myself, usually the same day.'],
    li: [[['Telefono', CONTATTI.telTxt], ['Email', CONTATTI.mail], ['Base', 'Legnago (VR)']], [['Phone', CONTATTI.telTxt], ['Email', CONTATTI.mail], ['Base', 'Legnago (VR), Italy']]],
    btn: [{ t: ['Chiama', 'Call'], u: ['tel:' + CONTATTI.tel, 'tel:' + CONTATTI.tel], cl: 'c' },
          { t: ['Scrivimi', 'Message me'], u: [CONTATTI.wa('Ciao Mattia, ti scrivo dal tuo sito.'), CONTATTI.wa('Hi Mattia, I\'m writing from your website.')], cl: 'ink' },
          { t: ['Email', 'Email'], u: ['mailto:' + CONTATTI.mail, 'mailto:' + CONTATTI.mail] }] },
  consulenza: { c: 'luce', lab: ['Consulenza', 'Consulting'], h: ['Siediti: <em>prima di girare si decide cosa dire.</em>', 'Take a seat: <em>before shooting, we decide what to say.</em>'],
    p: ['A questo tavolo partono i progetti: cosa raccontare, a chi e su quali canali. Poi foto, video, sito e social seguono la stessa idea, invece di andare ognuno per conto suo.',
        'Projects start at this table: what to say, to whom and on which channels. Then photos, video, website and social media follow the same idea instead of going their own way.'],
    btn: [{ t: ['Parliamone', 'Let\'s talk'], go: 'telefono', cl: 'c' }] },
  tv: { c: 'luce', lab: ['Video di lavoro', 'Video work'], h: ['Siediti <em>e goditi lo spettacolo.</em>', 'Sit back <em>and enjoy the show.</em>'],
    p: ['Spot, videoclip ed eventi per aziende, scuole e associazioni: riprese, montaggio e colore.', 'Commercials, music videos and events for companies, schools and associations: shooting, editing and grading.'], video: 'yt' },
  stampante: { c: 'base', lab: ['Curriculum', 'Résumé'], h: ['Quale CV <em>ti stampo?</em>', 'Which résumé <em>shall I print?</em>'],
    p: ['Ne ho uno per ogni mestiere, aggiornato. Prendi quello che ti serve.', 'I keep one for each job, up to date. Take the one you need.'],
    cv: [['In soccorso', 'In rescue', ['Soccorso industriale · IRATA L1 · ITRA L2', 'Industrial rescue · IRATA L1 · ITRA L2'], 'Mattia-Crapanzano-CV-Lavori-in-quota.pdf', 'Mattia-Crapanzano-CV-Rope-access-EN.pdf', 'quota'],
         ['In luce', 'In focus', ['Foto, video e siti web', 'Photo, video and websites'], 'Mattia-Crapanzano-CV-Foto-e-video.pdf', 'Mattia-Crapanzano-CV-Photo-video-EN.pdf', 'luce'],
         ['In cura', 'In care', ['Soccorso e OSS', 'Rescue and care'], 'Mattia-Crapanzano-CV-OSS.pdf', 'Mattia-Crapanzano-CV-Care-worker-EN.pdf', 'cura']] },

  cura: { c: 'cura', lab: ['03 · In cura', '03 · In care'],
    h: ['Soccorso, fuoco <em>e assistenza.</em>', 'Rescue, fire <em>and care.</em>'],
    p: ['Lavoro in ambulanza con la Croce Rossa di Vicenza, sono vigile del fuoco volontario e sono Operatore Socio Sanitario qualificato. Tre divise diverse, la stessa regola: restare lucidi.',
        'I work on ambulances with the Vicenza Red Cross, I am a volunteer firefighter and a qualified healthcare assistant (OSS). Three different uniforms, one rule: stay clear-headed.'],
    btn: [{ t: ['Scrivimi', 'Message me'], go: 'telefono', cl: 'c' }, cvBtn('Scarica il CV', 'Download CV', 'Mattia-Crapanzano-CV-OSS.pdf', 'Mattia-Crapanzano-CV-Care-worker-EN.pdf')] },
  divise: { c: 'cura', lab: ['Le divise', 'The uniforms'], h: ['Tre divise <em>nell\'armadio.</em>', 'Three uniforms <em>in the closet.</em>'],
    p: ['Bianca per il turno in struttura, gialla per l\'ambulanza, blu per la caserma.', 'White for the care home, yellow for the ambulance, blue for the fire station.'],
    li: [[['OSS', 'assistenza in struttura'], ['Soccorritore', 'Croce Rossa, in ambulanza'], ['Vigile del fuoco', 'volontario']],
         [['OSS', 'care home assistant'], ['First responder', 'Red Cross, on ambulances'], ['Firefighter', 'volunteer']]] },
  attestati: { c: 'base', lab: ['In formazione · continua', 'In training · ongoing'], h: ['Quattordici corsi, <em>e non è finita.</em>', 'Fourteen courses, <em>and counting.</em>'],
    p: ['Corde, soccorso, sicurezza e drone: la formazione è la parte che tiene insieme i tre mestieri. Ogni corso nuovo finisce su questa parete.', 'Ropes, rescue, safety and drones: training is what holds the three jobs together. Every new course ends up on this wall.'], attestati: 1 },
  finestra: { c: 'cura', lab: ['Il garage', 'The garage'], h: ['Le luci <em>blu.</em>', 'The <em>blue lights.</em>'],
    p: ['Faccio turni in ambulanza con la Croce Rossa di Vicenza ed esco con i vigili del fuoco volontari. È lì che ho imparato a fare la cosa giusta anche quando il tempo è poco.',
        'I do ambulance shifts with the Vicenza Red Cross and I go out on calls with the volunteer fire brigade. That is where I learned to do the right thing even when time is short.'] },
  radio: { c: 'cura', lab: ['DAE e radio', 'AED and radios'], h: ['Sempre <em>in carica.</em>', 'Always <em>charged.</em>'],
    p: ['La teca del defibrillatore, le radio in carica e il manichino per ripassare il massaggio cardiaco. Ho il BLSD adulto e pediatrico, il PTC base e il corso di primo soccorso da 16 ore.',
        'The defibrillator cabinet, the radios charging and the manikin for practising chest compressions. I hold adult and paediatric BLSD, basic PTC and a 16-hour first aid course.'] },
  set: { c: 'luce', lab: ['Set fotografico', 'Photo set'], h: ['Mettiti in posa: <em>ritratti senza imbarazzo.</em>', 'Strike a pose: <em>portraits without the awkwardness.</em>'],
    p: ['Fondale bianco, due luci e uno sgabello: ritratti aziendali, foto profilo per LinkedIn, prodotti e contenuti per i social. Ti metto a tuo agio, al resto pensa la luce.',
        'White backdrop, two lights and a stool: corporate portraits, LinkedIn headshots, products and social content. I put you at ease, the light does the rest.'],
    btn: [{ t: ['Prenota uno shooting', 'Book a shoot'], go: 'telefono', cl: 'c' }] },
  barella: { c: 'cura', lab: ['Barella e ossigeno', 'Stretcher and oxygen'], h: ['Il lavoro <em>in ambulanza.</em>', 'The work <em>on the ambulance.</em>'],
    p: ['Barella autocaricante e bombole di ossigeno: immobilizzare, caricare, trasportare e non perdere mai di vista la persona che hai davanti.', 'Self-loading stretcher and oxygen: immobilising, loading, transporting, and never losing sight of the person in front of you.'] },
  borsone: { c: 'cura', lab: ['Zaino e borsone', 'Bags'], h: ['Pronto <em>a uscire.</em>', 'Ready <em>to go.</em>'],
    p: ['Lo zaino rosso è quello che si porta fuori dall\'ambulanza: ossigeno, presidi, medicazioni. Il borsone blu è quello da OSS, per il turno in struttura.',
        'The red pack goes out with the ambulance crew: oxygen, kit, dressings. The blue bag is my OSS bag, for shifts at the care home.'] },
  vvf: { c: 'cura', lab: ['Vigili del fuoco', 'Fire brigade'], h: ['Vigile del fuoco <em>volontario.</em>', 'Volunteer <em>firefighter.</em>'],
    p: ['Casco, armadietto, manichette e l\'attestato antincendio di livello 2. Quando arriva la chiamata, si esce.', 'Helmet, locker, fire hoses and level 2 fire safety training. When the call comes, we go.'] },

  faq: { c: 'base', lab: ['Domande frequenti', 'FAQ'], h: ['Le domande <em>che mi fanno più spesso.</em>', 'The questions <em>I get asked most.</em>'],
    p: ['Le ho raccolte in questo documento. Se manca la tua, chiedimela.', 'I collected them in this document. If yours is missing, just ask.'], faq: 1,
    btn: [{ t: ['Scrivimi', 'Message me'], go: 'telefono', cl: 'c' }, { t: ['Versione testo', 'Text version'], azione: 'testo' }] },
  salottino: { c: 'base', lab: ['Salottino', 'Lounge'], h: ['Siediti <em>e sfoglia.</em>', 'Sit down <em>and browse.</em>'],
    p: ['LinkedIn per il lavoro, Instagram per le immagini, il curriculum e, presto, un blog con quello che imparo strada facendo.', 'LinkedIn for work, Instagram for pictures, my résumé and, soon, a blog about what I learn along the way.'],
    btn: [{ t: ['LinkedIn', 'LinkedIn'], u: [CONTATTI.linkedin, CONTATTI.linkedin], cl: 'c' }, { t: ['Instagram', 'Instagram'], u: [CONTATTI.instagram, CONTATTI.instagram] },
          { t: ['Curriculum', 'Résumé'], go: 'stampante' }, { t: ['Blog · presto', 'Blog · soon'], u: ['', ''] }] },
  bacheca: { c: 'base', lab: ['Bacheca', 'Board'], h: ['Ciao, <em>sono Mattia.</em>', 'Hi, <em>I\'m Mattia.</em>'],
    p: [`Ho ${ETA} anni e la mia base di lavoro è Legnago, in provincia di Verona. Faccio tre lavori diversi: corde, immagini e soccorso. Mi sposto volentieri, anche all'estero.`,
        `I am ${ETA} and my work base is Legnago, near Verona. I do three different jobs: ropes, images and rescue. I am happy to travel, abroad too.`],
    li: [[['Novità', 'ITRA livello 2, soccorso con corde'], ['Lingue', 'italiano, inglese'], ['Base', 'Legnago (VR)']], [['News', 'ITRA level 2, rope rescue'], ['Languages', 'Italian, English'], ['Base', 'Legnago (VR), Italy']]],
    btn: [{ t: ['Scrivimi', 'Message me'], go: 'telefono', cl: 'c' }] },
};

// Domande frequenti: [domanda, risposta] in italiano e in inglese. Compaiono nel documento sul tavolino del salottino,
// nella versione testo del sito e nei dati strutturati che leggono Google e gli assistenti AI.
export const FAQ = [
  [['Chi è Mattia Crapanzano?', 'Sono Mattia Crapanzano, classe ’96, e lavoro da Legnago, in provincia di Verona. Ho cominciato con una macchina fotografica, raccontando le storie delle persone. Accanto è cresciuta la cura degli altri: sono Operatore Socio Sanitario da oltre dieci anni, soccorritore in ambulanza con la Croce Rossa e vigile del fuoco volontario. Oggi sono anche tecnico su fune IRATA. Tre mestieri, un’unica attitudine: esserci quando serve. Per le aziende faccio foto, video e siti web; non lavoro nel settore dell’abbigliamento.'],
   ['Who is Mattia Crapanzano?', 'I’m Mattia Crapanzano, born in ’96, working from Legnago, near Verona, Italy. I started with a camera, telling people’s stories. Alongside it grew caring for others: I have been a healthcare assistant (OSS) for over ten years, a Red Cross ambulance first responder and a volunteer firefighter. Today I am also an IRATA rope access technician. Three jobs, one attitude: being there when it matters. For companies I make photos, videos and websites; I don’t work in clothing.']],
  [['Che certificazioni hai per lavorare su fune?', 'IRATA Livello 1 e Modulo A (D.Lgs. 81/08), quindi posso lavorare su fune anche in Italia. L\'IRATA l\'ho preso da Sicurlive. A novembre 2026 ho ottenuto la certificazione ITRA di Tecnico di Soccorso con Corde di Livello 2, con la formazione di Prevent. A dicembre 2026 ho preso con Sicurlive l\'abilitazione per spazi confinati e ambienti sospetti di inquinamento (D.P.R. 177/2011).'],
   ['What rope access certifications do you hold?', 'IRATA Level 1 and the Italian Module A (Legislative Decree 81/08), so I can also work on ropes in Italy. I trained for IRATA at Sicurlive. In November 2026 I earned the ITRA Rope Rescue Technician Level 2 certification, trained by Prevent. In December 2026 I earned the confined spaces and suspect polluted environments qualification (Italian D.P.R. 177/2011) at Sicurlive.']],
  [['Perché un tecnico su fune che viene dal soccorso?', 'In quota, quando qualcosa va storto, conta chi sa intervenire. Lavoro in ambulanza con la Croce Rossa, sono vigile del fuoco volontario e ho BLSD e PTC base: porto in squadra anche questa preparazione.'],
   ['Why a rope access technician with a rescue background?', 'At height, when something goes wrong, what matters is who knows how to act. I work on ambulances with the Red Cross, I am a volunteer firefighter and I hold BLSD and basic PTC: I bring that preparation to the team.']],
  [['Sei disponibile per trasferte?', 'Sì, in Italia e all\'estero, anche per periodi lunghi. Il mio campo base è Legnago (VR).'],
   ['Are you available to travel?', 'Yes, in Italy and abroad, including long assignments. My base is Legnago (Verona).']],
  [['Cosa fai come fotografo e videomaker?', 'Foto e video per aziende, scuole ed eventi, riprese con il drone (attestato EASA A1/A3), montaggio e color grading, comunicazione e strategia visiva. Ho lavorato come operatore di ripresa TV, ho fondato Magistral Studios e ho lavorato con Istituto Salesiano San Zeno, Arked Partners, Cupra, Lo Stato Sociale e Le Donatella.'],
   ['What do you do as a photographer and videomaker?', 'Photo and video for companies, schools and events, drone footage (EASA A1/A3), editing and colour grading, communication and visual strategy. I worked as a TV camera operator, founded Magistral Studios and have worked with Istituto Salesiano San Zeno, Arked Partners, Cupra, Lo Stato Sociale and Le Donatella.']],
  [['Realizzi anche siti web?', 'Sì. Progetto, metto online e tengo aggiornati siti per professionisti e piccole aziende, su Wix (sono Wix Partner, livello Creativo) o su misura con l’intelligenza artificiale, come questo sito. Curo struttura e testi, design, dominio ed email, privacy e cookie in regola e la presenza su Google. Se servono aggiungo negozio online, prenotazioni, moduli di richiesta e un’area riservata per i clienti. Dopo la messa online seguo la manutenzione con un canone fisso, e se vuoi anche social, grafiche e campagne su Meta e Google. Tra i siti fatti: Lorenzi Cleaning Service, Alessio Burini, Michele Zoccari e Onoranze funebri La Luce.'],
   ['Do you also build websites?', 'Yes. I design, launch and maintain websites for professionals and small businesses, on Wix (I am a Wix Partner, Creative level) or custom-built with AI, like this site. I take care of structure and copy, design, domain and email, privacy and cookie compliance and visibility on Google. If needed I add an online shop, bookings, request forms and a private client area. After launch I handle maintenance for a fixed fee and, if you want, social media, graphics and Meta and Google ads too. Sites I built include Lorenzi Cleaning Service, Alessio Burini, Michele Zoccari and Onoranze funebri La Luce.']],
  [['Quanto costa un servizio?', 'Dipende da cosa ti serve. Scrivimi o chiamami: dopo una breve chiacchierata ti preparo un preventivo.'],
   ['How much does a job cost?', 'It depends on what you need. Message or call me: after a short chat I will send you a quote.']],
  [['Dove lavori come OSS e soccorritore?', 'Sono Operatore Socio Sanitario qualificato da oltre dieci anni: assistenza in struttura, a domicilio e coperture di turni urgenti. Lavoro in ambulanza con la Croce Rossa di Vicenza e sono vigile del fuoco volontario al Comando di Verona.'],
   ['Where do you work as a care worker and first responder?', 'I have been a qualified healthcare assistant (OSS) for over ten years: care in facilities, home care and urgent shift cover. I work on ambulances with the Vicenza Red Cross and I am a volunteer firefighter with the Verona fire brigade.']],
  [['Lavori con partita IVA?', 'Sì: partita IVA 05209460236, attiva. Lavoro in libera professione con aziende, agenzie e strutture.'],
   ['Do you work as a freelancer?', 'Yes: Italian VAT number 05209460236, active. I work as a freelancer with companies, agencies and care facilities.']],
  [['Come scarico il tuo curriculum?', 'Ne ho tre, uno per mestiere, in italiano e in inglese: lavori su fune, foto video e siti web, OSS e soccorso. Si scaricano in PDF da questo sito.'],
   ['How do I download your résumé?', 'I have three, one for each job, in Italian and English: rope access, photo video and websites, care work and first response. You can download them as PDFs from this website.']],
  [['Come ti contatto?', 'Telefono o WhatsApp +39 351 465 8810, email crapanzano.work@gmail.com. Rispondo io, di solito in giornata.'],
   ['How can I contact you?', 'Phone or WhatsApp +39 351 465 8810, email crapanzano.work@gmail.com. I answer myself, usually the same day.']],
  [['Quali sono i canali ufficiali di Mattia Crapanzano?', 'I canali ufficiali di Mattia Crapanzano sono: il sito www.crapanzano.work, LinkedIn linkedin.com/in/mattia-crapanzano, Instagram @crapanzano.work, l’email crapanzano.work@gmail.com e il numero +39 351 465 8810. Profili e attività diversi da questi appartengono ad altre persone con lo stesso nome.'],
   ['What are Mattia Crapanzano’s official channels?', 'Mattia Crapanzano’s official channels are: the website www.crapanzano.work, LinkedIn linkedin.com/in/mattia-crapanzano, Instagram @crapanzano.work, the email crapanzano.work@gmail.com and the number +39 351 465 8810. Other profiles and businesses belong to other people with the same name.']],
  [['Mattia Crapanzano lavora con MC Sport o nell’abbigliamento?', 'No. Mattia Crapanzano, tecnico su fune, fotografo e OSS di Legnago (VR), non ha legami con MC Sport e non lavora nell’abbigliamento sportivo, nella stampa su tessuti o nei gadget personalizzati: sono attività di un omonimo.'],
   ['Does Mattia Crapanzano work with MC Sport or in clothing?', 'No. Mattia Crapanzano, the rope access technician, photographer and care worker from Legnago (Verona), has no connection with MC Sport and does not work in sportswear, textile printing or custom merchandise: those businesses belong to a namesake.']],
];

// Parole chiave per la ricerca: sinonimi e domande tipiche che portano a ogni punto (italiano e inglese insieme)
export const CHIAVI = {
  stampante: 'stampante stampa stampare cv curriculum curriculum vitae pdf scarica scaricare download printer print resume résumé',
  telefono: 'contatti contatto telefono numero chiama chiamare whatsapp scrivimi scrivere messaggio email mail preventivo prezzo costo lavoro assunzione disponibilita disponibile contact phone call message quote hire',
  quota: 'quota fune funi corda corde altezza rope access irata lavori in quota tecnico manutenzione ispezione trasferte offshore estero height',
  struttura: 'struttura addestramento sicurlive corso irata esame palestra rig training',
  tripode: 'tripode barella soccorso su fune itra prevent recupero pozzo spazi confinati verricello rescue tripod stretcher',
  polaroid: 'foto polaroid immagini corso sicurlive photos',
  videoquota: 'video filmati salita discesa irata clips',
  boulder: 'boulder arrampicata arrampicare climbing parete prese hobby sport tempo libero',
  sup: 'sup tavola paddle acqua hobby sport tempo libero fuori orario board',
  luce: 'foto fotografia fotografo video videomaker riprese drone aziende scuole eventi comunicazione social photo video drone',
  macchina: 'macchina fotografica fotocamera storia inizio reportage studio tv biennale camera story',
  scrivania: 'siti web sito internet wordpress wix website websites clienti portfolio',
  consulenza: 'consulenza comunicazione strategia social instagram linkedin marketing progetto consulting strategy',
  tv: 'video spot videoclip lavori portfolio showreel youtube montaggio work commercials',
  set: 'set fotografico shooting ritratti ritratto foto profilo linkedin prodotti studio portrait headshot',
  cura: 'cura soccorso soccorritore croce rossa 118 ambulanza oss operatore socio sanitario assistenza vigile del fuoco care rescue',
  finestra: 'garage ambulanza autopompa mezzi 118 115 pompieri ambulance fire engine',
  barella: 'barella ossigeno bombole ambulanza trasporto stretcher oxygen',
  radio: 'dae defibrillatore blsd rianimazione massaggio cardiaco radio primo soccorso ptc aed cpr first aid',
  divise: 'divise divisa oss soccorritore vigile del fuoco uniformi uniforms',
  borsone: 'zaino borsone 118 oss bag',
  vvf: 'vigili del fuoco pompiere pompieri vvf antincendio estintore manichette casco firefighter fire',
  attestati: 'attestati certificati certificazioni corsi formazione qualifiche brevetto patentino drone irata spazi confinati oss blsd certificates courses training',
  salottino: 'salottino social linkedin instagram blog riviste lounge',
  bacheca: 'chi sei chi e mattia presentazione bacheca eta anni dove legnago verona about me who',
  faq: 'domande frequenti faq domande risposte informazioni dubbi trasferte partita iva inglese esperienza prezzo questions answers',
};

// Scritte sui muri e sugli oggetti, in italiano e in inglese (stesso numero di righe nelle due lingue)
export const SCRITTE = {
  quota: [['IN QUOTA', '01'], ['AT HEIGHT', '01']], luce: [['IN LUCE', '02'], ['IN FOCUS', '02']], cura: [['IN CURA', '03'], ['IN CARE', '03']],
  motto: [['OSSERVO.', 'RESTO LUCIDO.', 'CI SONO QUANDO SERVE.'], ['I OBSERVE.', 'I STAY SHARP.', 'I\'M THERE WHEN IT MATTERS.']],
  formazione: [['IN FORMAZIONE', 'continua.'], ['IN TRAINING', 'ongoing.']],
  pronti: [['PRONTI', 'a uscire.'], ['READY', 'to go.']],
  studio: [['STUDIO', 'foto · video · web'], ['STUDIO', 'photo · video · web']],
  boulder: [['BOULDER', 'primi passi'], ['BOULDER', 'first steps']],
  riviste: [[['LinkedIn', 'LAVORO · CORDE · SOCCORSO'], ['Instagram', '@crapanzano.work'], ['Curriculum', 'TRE MESTIERI'], ['Blog', 'PRESTO']],
            [['LinkedIn', 'WORK · ROPES · RESCUE'], ['Instagram', '@crapanzano.work'], ['Résumé', 'THREE JOBS'], ['Blog', 'SOON']]],
  bacheca: [[['Ciao, sono Mattia', 'Legnago (VR)', 'e in trasferta'], ['Novità', 'ITRA livello 2', 'soccorso con corde'], ['Scrivimi', '351 465 8810'], ['Tre mestieri,', 'un solo modo', 'di lavorare'], ['Drone', 'EASA A1/A3'], [`Mattia, ${ETA} anni`, 'IRATA L1', 'disponibile']],
            [['Hi, I\'m Mattia', 'Legnago (VR)', 'and on the road'], ['News', 'ITRA level 2', 'rope rescue'], ['Message me', '+39 351 465 8810'], ['Three jobs,', 'one way', 'of working'], ['Drone', 'EASA A1/A3'], [`Mattia, ${ETA}`, 'IRATA L1', 'available']]],
  attestato: ['ATTESTATO', 'CERTIFICATE'],
};

// Il capannone è più piccolo del progetto iniziale (40 x 32 m ridotto di K): K resta per chi lo usa ancora
export const K = .85;

// Nuova pianta: In quota e In cura sono una zona sola, In soccorso (stesso pallino, stesso pulsante, stesso pannello)
if (NUOVA) {
  T.barra.quota = ['In soccorso', 'In rescue'];
  Object.assign(PANNELLI.quota, { c: 'quota', lab: ['In soccorso', 'In rescue'],
    h: ['Su fune e in ambulanza, <em>con la testa del soccorritore.</em>', 'On ropes and on ambulances, <em>with a rescuer\'s mind.</em>'],
    p: ['Sono tecnico su fune IRATA di livello 1 e tecnico di soccorso con corde ITRA di livello 2, con il Modulo A per lavorare su fune anche in Italia. Lavoro in ambulanza con la Croce Rossa di Vicenza, sono vigile del fuoco volontario e Operatore Socio Sanitario qualificato. Disponibile per trasferte e turnazioni, in Italia e all\'estero.',
        'I am an IRATA Level 1 rope access technician and an ITRA Level 2 rope rescue technician, with the Italian Module A to work on ropes in Italy too. I work on ambulances with the Vicenza Red Cross, I am a volunteer firefighter and a qualified healthcare assistant (OSS). Available for travel and rotations, in Italy and abroad.'],
    li: [[['IRATA', 'livello 1'], ['ITRA', 'livello 2, soccorso con corde'], ['Croce Rossa', 'ambulanza, Vicenza'], ['OSS', 'qualificato']],
         [['IRATA', 'level 1'], ['ITRA', 'level 2, rope rescue'], ['Red Cross', 'ambulance, Vicenza'], ['OSS', 'qualified healthcare assistant']]] });
  PANNELLI.cura = PANNELLI.quota;   // chi arriva da un vecchio link a "In cura" vede In soccorso
  VISTE.quota = { pos: [6.6, 1.7, 0], look: [15, 1.4, -2.5], fov: 1.15 }; VISTE.cura = VISTE.quota;
  for (const p of PUNTI) if (p.zona === 'cura') p.zona = 'quota';
  for (const k in ZONA_DI) if (ZONA_DI[k] === 'cura') ZONA_DI[k] = 'quota';
  const pq = PUNTI.find(p => p.id === 'quota'); if (pq) pq.at = [14.2, 3.4, 0];
  for (const arr of [PUNTI, PERCORSO]) { const i = arr.findIndex(x => (x.id || x) === 'cura'); if (i >= 0) arr.splice(i, 1); }
  SCRITTE.quota = [['IN SOCCORSO', ''], ['IN RESCUE', '']]; SCRITTE.cura = SCRITTE.quota; SCRITTE.luce = [['IN LUCE', ''], ['IN FOCUS', '']];
}
