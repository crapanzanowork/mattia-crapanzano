// Conferma della newsletter: il link nella mail porta qui con ?conferma=<gettone>.
// Il server (Apps Script) segna l'iscrizione e manda la mail di benvenuto; poi l'email entra nella lista di MailerLite.
const POSTA = 'https://script.google.com/macros/s/AKfycby-7g5Uq-MVi1PPjg5UH0jfM1ewYlZ5vmt4kKG6Qu038PWzPlV-VbiMZae-ylMOuveN/exec';
const MODULO_ML = 'https://assets.mailerlite.com/jsonp/2878156/forms/207386580486195057/subscribe';
const mostra = (t, p) => { document.getElementById('titolo').textContent = t; document.getElementById('testo').textContent = p; };
const gettone = new URLSearchParams(location.search).get('conferma');
if (!gettone) mostra('Newsletter', 'Per iscriverti usa la finestra che trovi sul sito.');
else {
  history.replaceState(null, '', location.pathname);
  fetch(POSTA, { method: 'POST', body: JSON.stringify({ azione: 'conferma', token: gettone }) })
    .then((r) => r.json())
    .then(async (r) => {
      if (!r.ok) throw new Error();
      const dati = new FormData(); dati.append('fields[email]', r.email);
      const ml = await fetch(MODULO_ML, { method: 'POST', body: dati }).then((x) => x.json());
      if (!ml.success) throw new Error();
      mostra('Iscrizione confermata.', 'Grazie. Ti ho mandato una mail di benvenuto.');
    })
    .catch(() => mostra('Qualcosa non va.', 'Non riesco a confermare l\'iscrizione. Riprova dal link nella mail, o scrivimi a crapanzano.work@gmail.com.'));
}
