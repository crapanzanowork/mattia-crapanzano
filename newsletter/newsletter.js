// Conferma della newsletter: il link nella mail porta qui con ?conferma=<gettone>.
// Senza gettone la pagina mostra il modulo di iscrizione: è il link diretto da dare a voce, sui social o nelle mail.
// Il server (Apps Script) segna l'iscrizione e manda la mail di benvenuto; poi l'email entra nella lista di MailerLite.
const POSTA = 'https://script.google.com/macros/s/AKfycby-7g5Uq-MVi1PPjg5UH0jfM1ewYlZ5vmt4kKG6Qu038PWzPlV-VbiMZae-ylMOuveN/exec';
const MODULO_ML = 'https://assets.mailerlite.com/jsonp/2878156/forms/207386580486195057/subscribe';
const EN = document.documentElement.lang === 'en';
const T = EN
  ? { vuota: ['The first consultation <em>is free.</em>', 'Join the newsletter: new work, news and a few behind the scenes, a few emails a year. As a gift you get a full consultation on photo, video or website, with a written report.'], ok: ['Subscription <em>confirmed.</em>', 'Thank you. I sent you a welcome email.'], ko: ['Something <em>went wrong.</em>', 'I cannot confirm your subscription. Try again from the link in the email, or write to me at crapanzano.work@gmail.com.'] }
  : { vuota: ['La prima consulenza <em>è gratis.</em>', 'Iscriviti alla newsletter: i lavori nuovi, le novità e qualche dietro le quinte, poche mail all\'anno. In regalo hai una consulenza completa su foto, video o sito, con un report scritto.'], ok: ['Iscrizione <em>confermata.</em>', 'Grazie. Ti ho mandato una mail di benvenuto.'], ko: ['Qualcosa <em>non va.</em>', 'Non riesco a confermare l\'iscrizione. Riprova dal link nella mail, o scrivimi a crapanzano.work@gmail.com.'] };
const mostra = (t, p) => { document.getElementById('titolo').innerHTML = t; document.getElementById('testo').textContent = p; };
const gettone = new URLSearchParams(location.search).get('conferma');
if (!gettone) {
  mostra(...T.vuota);
  const M = EN
    ? { email: 'Your email', iscrivi: 'Subscribe', attimo: 'One moment…', nota: 'You will get an email to confirm. Unsubscribe anytime.', info: 'Privacy', privacy: '/en/privacy/#newsletter',
      fatto: 'Done. I sent you an email: press the button inside to confirm.', gia: 'You are already subscribed. Thank you.', errEmail: 'Check the email address.', err: 'I cannot subscribe you right now. Try again in a moment, or write to me at crapanzano.work@gmail.com.' }
    : { email: 'La tua email', iscrivi: 'Iscrivimi', attimo: 'Un attimo…', nota: 'Ti arriva una mail per confermare. Ti cancelli quando vuoi.', info: 'Informativa', privacy: '/privacy/#newsletter',
      fatto: 'Fatto. Ti ho mandato una mail: premi il pulsante dentro per confermare.', gia: 'Sei già nella lista. Grazie.', errEmail: 'Controlla l\'indirizzo email.', err: 'Non riesco a iscriverti adesso. Riprova tra poco, o scrivimi a crapanzano.work@gmail.com.' };
  document.getElementById('testo').insertAdjacentHTML('afterend', `<form><label for="email">${M.email}</label><input id="email" type="email" name="email" required autocomplete="email"><button class="btn">${M.iscrivi}</button></form><p class="nota" role="status">${M.nota} <a href="${M.privacy}">${M.info}</a></p>`);
  document.querySelector('main > .btn').className = 'sito';
  const f = document.querySelector('form'), b = f.querySelector('button'), nota = document.querySelector('.nota');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    b.disabled = true; b.textContent = M.attimo;
    fetch(POSTA, { method: 'POST', body: JSON.stringify({ azione: 'newsletter', email: f.email.value.trim(), fonte: 'luce', lingua: EN ? 'en' : 'it' }) })
      .then((r) => r.json())
      .then((r) => {
        if (!r.ok) throw new Error(r.errore);
        try { localStorage.setItem('nl', '1'); } catch (_) { /* */ }
        f.remove(); nota.textContent = r.gia ? M.gia : M.fatto; nota.classList.add('ok');
      })
      .catch((err) => { b.disabled = false; b.textContent = M.iscrivi; nota.textContent = err.message === 'email' ? M.errEmail : M.err; });
  });
}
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
