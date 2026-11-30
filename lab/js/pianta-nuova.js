// Trasloco nella nuova pianta (capannone-nuovo.js): ogni arredo, inquadratura e pallino della vecchia pianta
// appartiene a un'area; ogni area si sposta (e ruota) in blocco nella sua nuova posizione. Così non si perde nessun pezzo:
// quello che non ricade in un'area precisa segue l'area generica della sua ala.
// Le vecchie coordinate valgono per ala (le tre ali si sovrapponevano nello stesso capannone): l'area dipende da ala + posizione.
// Dal 30/11/2026 è la pianta predefinita; la vecchia resta raggiungibile con ?pianta=vecchia
export const NUOVA = typeof location !== 'undefined' && new URLSearchParams(location.search).get('pianta') !== 'vecchia';

// P = punto di riferimento nella vecchia pianta, Q = dove va nella nuova, r = rotazione in gradi (attorno all'asse verticale)
export const AREE = {
  salottino:   { P: [0, 7.6],      Q: [0, -3.2],    r: 0 },
  attestati:   { P: [0, 3.14],     Q: [5.25, 7.6],  r: -90 },    // parete della formazione -> parete delle certificazioni (a destra dell'ingresso)
  bacheca:     { P: [6.3, 8.8],    Q: [-4.65, 7.2], r: 145 },    // bacheca -> a sinistra dell'ingresso, rivolta verso l'atrio
  scrivaniaA:  { P: [-7.1, 9.4],   Q: [-4.9, 10.9], r: 0 },      // scrivania dell'atrio: parete sinistra, vicino all'ingresso
  stampanteA:  { P: [-7.45, 7.6],  Q: [4.75, 3.2],  r: 180 },    // stampante dell'atrio: accanto alle certificazioni
  caffe:       { P: [-10.4, 13.27], Q: [5.17, -9.4], r: 90 },    // angolo caffè: atrio, parete destra, vicino al salottino
  relax:       { P: [-13.1, 9.0],  Q: [9.2, 10.6],  r: 0 },      // poltrona e tavolino del fuori orario: In soccorso, davanti al boulder
  facciata:    { P: [0, 13.6],     Q: [0, 13],      r: 0 },      // serranda, interruttore, palme, fioriere, marciapiede
  // In luce
  scrivaniaL:  { P: [-1.4, -13.6], Q: [-15, -13],   r: 0 },      // parete attrezzatura, foto, scrivania, vetrina, stampante, consulenza
  cinema:      { P: [5.0, -13.53], Q: [-22.9, -1.8], r: 90 },    // telo e proiettore sulla parete sinistra
  limbo:       { P: [14.0, -13.6], Q: [-23, 13],    r: 180 },    // limbo nell'angolo davanti a sinistra, fondale sui muri esterni
  studio:      { P: [16.97, -10.2], Q: [-22.97, 9.4], r: 180 },  // scritta "studio" sopra il limbo
  luceVarie:   { P: [11, -1.8],    Q: [-12.3, 6.4], r: 0 },      // carrello e piante accanto al set
  // In soccorso
  quota:       { P: [-17, -13.6],  Q: [23, 13],     r: 180 },    // In quota -> zona in fune, davanti a destra (parete destra e facciata)
  boulder:     { P: [-17, 3.4],    Q: [5.6, 6.2],   r: 0 },      // boulder sulla parete verso l'atrio
  sup:         { P: [-16.5, 8.9],  Q: [6.15, 10.9], r: 0 },      // SUP e pagaia accanto al boulder
  piante:      { P: [-10, 11.5],   Q: [10.5, 2.8],  r: 0 },      // piante del fuori orario (sistemate una per una in SINGOLI)
  cura:        { P: [10.1, 13.6],  Q: [14.25, -13], r: 180 },    // In cura contro il muro di fondo
  lane115:     { P: [17, 3.4],     Q: [25.6, -1.5], r: 90 },     // garage: corsia dei vigili del fuoco
  lane118:     { P: [17, 10.2],    Q: [30.4, -1.5], r: 90 },     // garage: corsia dell'ambulanza
  garage:      { P: [17, 6.8],     Q: [28, -1.5],   r: 90 },     // il resto del garage
};

// Oggetti sistemati uno per uno (posizione nuova nel mondo e rotazione in gradi): chiave = file + posizione nella vecchia pianta
export const SINGOLI = {
  // piante del fuori orario: negli angoli liberi di In soccorso
  'kentia.glb@-15.9,12.7': { p: [6.2, 0, -.6 + -1.9], r: 40 },
  'monstera.glb@-13.4,12.6': { p: [22.3, 0, -.4], r: 10 },
  'ficus.glb@-5.3,12.8': { p: [6.3, 0, 3.0], r: 200 },
  'kentia.glb@-5,9.8': { p: [11.2, 0, 12.3], r: 120 },
  // piante dell'atrio e di In luce lontane dai passaggi
  'monstera.glb@-5.2,-1': { p: [12.8, 0, 3.1], r: 60 },
};


// a quale area appartiene un punto (x, z) della vecchia pianta, costruito per l'ala `ala` ('atrio', 'luce', 'soccorso' o '' = comune)
export function areaDi(ala, x, z, lato = 0) {
  if (z > 13.7) return 'facciata';   // tutto quello che sta fuori dal portone (palme, fari a terra, fioriere), qualunque sia l'ala
  if (ala === 'atrio') {
    if (z > 13.4) return 'facciata';  // serranda e interruttore del portone
    if (Math.abs(z - 3.14) < .6 && Math.abs(x) < 4.5) return 'attestati';
    if (x > 5 && z > 7) return 'bacheca';
    if (x < -6.3 && z > 8.6) return 'scrivaniaA';
    if (x < -6.3) return 'stampanteA';
    return 'salottino';
  }
  if (ala === 'luce') {
    if (x > 16.5 && z < -6) return 'studio';
    if (x > 6.5 && z < -3) return 'limbo';
    if (x > 3.6 && x < 6.6 && z < -7.5) return 'cinema';
    if (x > 6 && z >= -3) return 'luceVarie';
    return 'scrivaniaL';
  }
  if (ala === 'soccorso') {
    if (x > 16.6) { if (Math.abs(z - 3.4) <= 3.4) return 'lane115'; if (Math.abs(z - 10.2) < 3.4) return 'lane118'; return 'garage'; }
    if (x < -4.5 || lato) {          // blocco di sinistra: In quota (in fondo) e fuori orario (davanti)
      if (z < .3) return 'quota';
      if (x < -15.6 && z > 7.5 && z < 10.5) return 'sup';
      if (x < -15.6) return 'boulder';
      if (z > 12.4 && x > -11.8 && x < -8.8) return 'caffe';
      if (x > -11.6 && x < -8.8 && z > 9.5) return 'caffe';
      if (x < -11.6 && x > -14.6 && z > 7.8 && z < 10.4) return 'relax';
      if (z > 4 && z < 6 && x > -11 && x < -8.5) return 'caffe';   // la frase "motto" sopra l'angolo caffè
      return 'piante';
    }
    return 'cura';
  }
  // oggetti comuni (zona ''): la facciata e quello che sta fuori davanti al portone
  if (z > 13.4) return 'facciata';
  return null;
}

const rad = d => d * Math.PI / 180;
// punto della vecchia pianta -> punto della nuova (stessa altezza)
export function sposta(area, x, z) {
  const A = AREE[area]; if (!A) return [x, z];
  const dx = x - A.P[0], dz = z - A.P[1], c = Math.cos(rad(A.r)), s = Math.sin(rad(A.r));
  return [A.Q[0] + dx * c + dz * s, A.Q[1] - dx * s + dz * c];   // stessa rotazione di three.js attorno a y
}
// inquadratura {pos, look} della vecchia pianta -> nuova (l'area la decide la posizione guardata)
export function spostaVista(ala, v, lato = 0) {
  if (!v) return v; const a = areaDi(ala, v.look[0], v.look[2], lato) || areaDi(ala, v.pos[0], v.pos[2], lato); if (!a) return v;
  const [px, pz] = sposta(a, v.pos[0], v.pos[2]), [lx, lz] = sposta(a, v.look[0], v.look[2]);
  v.pos = [px, v.pos[1], pz]; v.look = [lx, v.look[1], lz]; if (v.portrait) spostaVista(ala, v.portrait, lato); return v;
}
