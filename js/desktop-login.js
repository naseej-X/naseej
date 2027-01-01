'use strict';
(function () {
  const q = new URLSearchParams(location.search), en = q.get('lang') === 'en', port = +q.get('port'), state = q.get('state') || '';
  const T = (a, e) => en ? e : a, $ = id => document.getElementById(id);
  if (en) {
    document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; document.title = 'Naseej program sign-in';
    $('h').textContent = 'Naseej program sign-in';
    $('d').textContent = "Sign in with Google here and your account opens in the Naseej program on this computer. If you didn't open the program yourself, close this page.";
    $('g').textContent = 'Sign in with Google';
  }
  const say = t => { $('m').textContent = t; };
  /* only ever this computer: a whole port number and the one-time code the program made */
  if (!(Number.isInteger(port) && port >= 1024 && port <= 65535 && /^[A-Za-z0-9_-]{43}$/.test(state))) return say(T('افتح هذه الصفحة من برنامج نسيج.', 'Open this page from the Naseej program.'));
  if (!window.firebase) return say(T('تعذّر التحميل. تأكد من الإنترنت وحدّث الصفحة.', "Couldn't load. Check your connection and refresh."));
  const app = firebase.initializeApp({
  apiKey: "AIzaSyBtX3ltTpDHvS074jsnkjC_pJbRNAHcGRs",
  authDomain: "nacej-6ed23.firebaseapp.com",
  projectId: "nacej-6ed23",
  appId: "1:958734166481:web:b2d2b569b847f7d707d8f0"
}, 'desktop');
  const auth = app.auth();
  /* kept in memory only, so the account open on the website in this browser does not change */
  auth.setPersistence(firebase.auth.Auth.Persistence.NONE).then(() => { $('g').disabled = false; });
  $('g').onclick = async () => {
    $('g').disabled = true; say('');
    try {
      const p = new firebase.auth.GoogleAuthProvider();
      p.setCustomParameters({ prompt:'select_account' });
      const c = (await auth.signInWithPopup(p)).credential;
      await auth.signOut();
      const f = document.createElement('form');
      f.method = 'POST'; f.action = 'http://127.0.0.1:' + port + '/';
      for (const [k, v] of Object.entries({ state, idToken:c.idToken || '', accessToken:c.accessToken || '' })) { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.append(i); }
      document.body.append(f); f.submit();
    } catch (e) {
      const k = e && e.code;
      say(k === 'auth/popup-blocked' ? T('المتصفح منع نافذة الدخول. اسمح لها ثم حاول مرة ثانية.', 'The browser blocked the sign-in window. Allow it and try again.')
        : k === 'auth/popup-closed-by-user' || k === 'auth/cancelled-popup-request' ? T('ما اكتمل الدخول. حاول مرة ثانية.', 'Sign-in was not finished. Try again.')
        : T('تعذّر الدخول. حاول مرة ثانية.', "Couldn't sign in. Try again."));
      $('g').disabled = false;
    }
  };
})();
