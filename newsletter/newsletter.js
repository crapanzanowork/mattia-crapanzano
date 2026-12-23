// Conferma della newsletter: il link nella mail porta qui con ?conferma=<gettone>.
// Il server (Apps Script) segna l'iscrizione e manda la mail di benvenuto; poi l'email entra nella lista di MailerLite.
const POSTA = 'https://script.google.com/macros/s/AKfycby-7g5Uq-MVi1PPjg5UH0jfM1ewYlZ5vmt4kKG6Qu038PWzPlV-VbiMZae-ylMOuveN/exec';
const MODULO_ML = 'https://assets.mailerlite.com/jsonp/2878156/forms/207386580486195057/subscribe';
const EN = document.documentElement.lang === 'en';
const T = EN
  ? { vuota: ['My <em>newsletter.</em>', 'To subscribe, use the window you find on the site.'], ok: ['Subscription <em>confirmed.</em>', 'Thank you. I sent you a welcome email.'], ko: ['Something <em>went wrong.</em>', 'I cannot confirm your subscription. Try again from the link in the email, or write to me at crapanzano.work@gmail.com.'] }
  : { vuota: ['La mia <em>newsletter.</em>', 'Per iscriverti usa la finestra che trovi sul sito.'], ok: ['Iscrizione <em>confermata.</em>', 'Grazie. Ti ho mandato una mail di benvenuto.'], ko: ['Qualcosa <em>non va.</em>', 'Non riesco a confermare l\'iscrizione. Riprova dal link nella mail, o scrivimi a crapanzano.work@gmail.com.'] };
const mostra = (t, p) => { document.getElementById('titolo').innerHTML = t; document.getElementById('testo').textContent = p; };
const gettone = new URLSearchParams(location.search).get('conferma');
if (!gettone) mostra(...T.vuota);
else {
  history.replaceState(null, '', location.pathname);
  fetch(POSTA, { method: 'POST', body: JSON.stringify({ azione: 'conferma', token: gettone }) })
    .then((r) => r.json())
    .then(async (r) => {
      if (!r.ok) throw new Error();
      const dati = new FormData(); dati.append('fields[email]', r.email);
      const ml = await fetch(MODULO_ML, { method: 'POST', body: dati }).then((x) => x.json());
      if (!ml.success) throw new Error();
      mostra(...T.ok);
    })
    .catch(() => mostra(...T.ko));
}
