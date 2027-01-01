'use strict';
/* ================= cloud connection ================= */
function wakeSync() {
  if (S.sync.mode === 'local') { if (FB.user) reconnect(); return; }
  if (S.sync.mode !== 'cloud' || S.sync.loading || !C.db) return;
  if (!C.off) startLive();
  if (C.failed.size) retrySync(); else setStatus();
}
async function reconnect() {
  if (!FB.user || !C.db || !C.uid || S.sync.mode === 'cloud') return;
  S.sync.mode = 'cloud';
  S.sync.loading = true;
  S.sync.reason = '';
  setStatus();
  let server;
  try { server = await pullAll(); }
  catch (e) { return useLocal(normCode(e) === 'unavailable' ? 'offline' : 'denied', true); }
  mergeServer(server);
  await takeGuest();
  S.sync.loading = false;
  saveLocal();
  if (C.dirty.size) scheduleFlush(250);
  startLive();
  softRender();
}
function useLocal(reason, keepUid) {
  const first = S.sync.mode === 'pending';
  S.sync.mode = 'local';
  S.sync.loading = false;
  S.sync.reason = reason || '';
  C.dirty.clear(); C.failed.clear(); stopLive();
  clearTimeout(C.timer);
  if (!keepUid) C.uid = null;
  if (first) loadLocal();
  softRender();
}
function authMsg(e) {
  const M = {
    'auth/invalid-email': tr("صيغة البريد الإلكتروني غير صحيحة."),
    'auth/user-not-found': tr("البريد الإلكتروني أو كلمة المرور غير صحيحة."),
    'auth/wrong-password': tr("البريد الإلكتروني أو كلمة المرور غير صحيحة."),
    'auth/invalid-credential': tr("البريد الإلكتروني أو كلمة المرور غير صحيحة."),
    'auth/invalid-login-credentials': tr("البريد الإلكتروني أو كلمة المرور غير صحيحة."),
    'auth/email-already-in-use': tr("هذا البريد مسجّل من قبل، ويمكن تسجيل الدخول به."),
    'auth/weak-password': tr("كلمة المرور ضعيفة، يلزم 8 أحرف على الأقل."),
    'auth/missing-password': tr("كلمة المرور مطلوبة."),
    'auth/too-many-requests': tr("محاولات كثيرة متتالية. يمكن المحاولة بعد قليل."),
    'auth/network-request-failed': tr("تعذّر الاتصال بالإنترنت."),
    'auth/user-disabled': tr("هذا الحساب موقوف."),
    'auth/popup-blocked': tr("المتصفح منع نافذة تسجيل الدخول."),
    'auth/unauthorized-domain': tr("نطاق هذا الموقع غير مضاف في إعدادات Firebase (Authorized domains)."),
    'auth/operation-not-allowed': tr("طريقة الدخول هذه غير مفعّلة في إعدادات Firebase."),
    'auth/configuration-not-found': tr("خدمة تسجيل الدخول غير مفعّلة في مشروع Firebase."),
    'auth/invalid-api-key': tr("إعدادات Firebase في ملف الموقع غير صحيحة.")
  };
  const c = String((e && e.code) || '');
  return M[c] || (c.startsWith('auth/api-key-not-valid') ? M['auth/invalid-api-key'] : tr("تعذّر إكمال العملية. يمكن المحاولة مرة أخرى."));
}
/* for new accounts only: whoever has an account signs in with the password they already have */
const PW_MIN = 8;
/* 0 nothing yet, 1 short or easy to guess, 2 fair, 3 strong */
function pwScore(p, mail) {
  if (!p) return 0;
  const l = p.toLowerCase(), name = String(mail || '').split('@')[0].toLowerCase();
  let run = 0;
  for (let i = 1; i < l.length; i++) { const d = l.charCodeAt(i) - l.charCodeAt(i - 1); if (Math.abs(d) <= 1) run++; }
  if (p.length < PW_MIN || new Set(l).size < 5 || run > l.length * .6 || /^(.{1,5})\1+.?$/.test(l) || /pass|qwert|asdf|zxcv|admin|welcome|iloveyou|naseej|نسيج/.test(l) || (name.length > 3 && l.includes(name))) return 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter(r => r.test(p)).length;
  return p.length >= 14 || (p.length >= 10 && kinds >= 3) ? 3 : 2;
}
const pwMeter = () => {
  const n = pwScore(AUTH_PW, S.ui.auth.email), left = PW_MIN - AUTH_PW.length;
  return `<div class="pw-m" id="pw-m" data-n="${n}"><span aria-hidden="true"><i></i><i></i><i></i></span><p role="status">${!n ? tr("8 أحرف على الأقل، والأطول أقوى.") : left > 0 ? tr("قصيرة، كمّلها إلى 8 أحرف.") : [tr("ضعيفة، سهل أحد يخمّنها."), tr("متوسطة، زدها طولاً أو رموزاً."), tr("قوية")][n - 1]}</p></div>`;
};
function authFail(msg) { const a = S.ui.auth; a.err = msg; a.info = ''; }
async function authGoogle() {
  if (!FB.auth || S.ui.auth.busy) return;
  const a = S.ui.auth;
  if (DESK) {
    /* not "busy", so a closed browser tab never blocks another try; a newer try ends the older one with null */
    a.err = ''; a.info = tr("كمّل تسجيل الدخول في المتصفح، وبعدها ارجع هنا."); render();
    try {
      const g = await DESK.googleSignIn();
      if (g) await FB.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(g.idToken || null, g.accessToken || null));
    } catch (e) { authFail(authMsg(e)); if (S.sync.mode === 'auth') render(); }
    return;
  }
  a.err = ''; a.info = ''; a.busy = true; render();
  const provider = new firebase.auth.GoogleAuthProvider();
  try { await FB.auth.signInWithPopup(provider); }
  catch (e) {
    const c = e && e.code;
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
      try { await FB.auth.signInWithRedirect(provider); return; } catch (e2) { authFail(authMsg(e2)); }
    } else if (c !== 'auth/popup-closed-by-user' && c !== 'auth/cancelled-popup-request') authFail(authMsg(e));
  } finally { a.busy = false; if (S.sync.mode === 'auth') render(); }
}
function authStep(step) {
  Object.assign(S.ui.auth, { step, err:'', info:'' });
  render();
  window.scrollTo(0, 0);
  const i = $(step === 'email' ? '#au-email' : '#au-pass');
  if (i) i.focus();
}
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function authNext() {
  if (!mailOk(S.ui.auth.email.trim())) { authFail(tr("صيغة البريد الإلكتروني غير صحيحة.")); render(); return; }
  authStep('pass');
}
async function authSubmit() {
  if (!FB.auth || S.ui.auth.busy) return;
  const a = S.ui.auth, email = a.email.trim(), up = a.mode === 'signup';
  if (!mailOk(email)) { authStep('email'); authFail(tr("صيغة البريد الإلكتروني غير صحيحة.")); render(); return; }
  if (!AUTH_PW) { authFail(tr("كلمة المرور مطلوبة.")); render(); return; }
  if (up && AUTH_PW.length < PW_MIN) { authFail(tr("كلمة المرور قصيرة، يلزم 8 أحرف على الأقل.")); render(); return; }
  a.err = ''; a.info = ''; a.busy = true; render();
  try {
    if (up) await FB.auth.createUserWithEmailAndPassword(email, AUTH_PW);
    else await FB.auth.signInWithEmailAndPassword(email, AUTH_PW);
    AUTH_PW = '';
  } catch (e) { authFail(authMsg(e)); }
  finally { a.busy = false; if (S.sync.mode === 'auth') render(); }
}
async function authReset() {
  if (!FB.auth || S.ui.auth.busy) return;
  const a = S.ui.auth, email = a.email.trim();
  a.err = ''; a.info = ''; a.busy = true; render();
  const sent = tr("إذا كان البريد مسجّلاً، سيصله رابط لإعادة تعيين كلمة المرور.");
  try { await FB.auth.sendPasswordResetEmail(email); a.info = sent; }
  catch (e) { if (e && e.code === 'auth/user-not-found') a.info = sent; else authFail(authMsg(e)); }
  finally { a.busy = false; if (S.sync.mode === 'auth') render(); }
}
async function settleWrites() {
  if (C.dirty.size) { clearTimeout(C.timer); flush(); }
  for (let i = 0; i < 20 && (C.dirty.size || C.inflight.size); i++) await sleep(200);
}
function forgetDevice(uid) {
  try { localStorage.removeItem(LS_PREFIX + uid); localStorage.removeItem(LS_ACTIVE + uid); } catch (e) { hush(e); }
}
async function signOutNow(skipCheck) {
  if (!FB.auth || !FB.user) return;
  if (!skipCheck) {
    await settleWrites();
    if (S.sync.mode === 'local' || C.unsynced.size || C.failed.size) {
      const ok = await confirmBox(tr("توجد تغييرات لم تُرفع إلى حسابك بعد، وستضيع إذا تم الخروج الآن. الخروج على أي حال؟"), tr("تسجيل الخروج"));
      if (!ok) return;
    }
  }
  /* this device must not get the reminders of an account it left */
  await Promise.race([pushOff(), sleep(2500)]);
  forgetDevice(C.uid);
  try { await FB.auth.signOut(); } catch (e) { toast(tr("تعذّر تسجيل الخروج")); }
}
async function deleteAccount() {
  const u = FB.user;
  if (!u || !C.db) return;
  const last = Date.parse((u.metadata && u.metadata.lastSignInTime) || '') || 0;
  if (Date.now() - last > 4 * 60 * 1000) {
    const ok = await confirmBox(tr("لحماية حسابك، حذف الحساب يحتاج تسجيل دخول حديث. سيتم تسجيل خروجك، ثم يمكن الدخول من جديد وتكرار الحذف."), tr("تسجيل الخروج"));
    if (ok) signOutNow(true);
    return;
  }
  const ok = await confirmBox(tr("سيُحذف حسابك مع كل بروفايلاتك وعاداتك وسجلك نهائياً، ولا يمكن التراجع عن هذا."), tr("حذف الحساب"));
  if (!ok) return;
  clearTimeout(C.timer);
  C.dirty.clear(); C.failed.clear(); stopLive();
  for (let i = 0; i < 20 && C.inflight.size; i++) await sleep(200);
  const uid = C.uid;
  pushOffNow = true;
  try {
    await Promise.race([pushOff(), sleep(2500)]);
    const snap = await C.db.collection(colPath()).get();
    await Promise.all(snap.docs.map(d => C.db.doc(colPath() + '/' + d.id).delete()));
    forgetDevice(uid);
    await u.delete();
    toast(tr("حُذف الحساب وكل بياناته"));
  } catch (e) {
    toast(e && e.code === 'auth/requires-recent-login' ? tr("حُذفت البيانات، ولحذف الحساب نفسه يلزم تسجيل الدخول من جديد ثم تكرار الحذف.") : tr("تعذّر حذف الحساب. يمكن المحاولة مرة أخرى."));
  } finally { pushOffNow = false; }
}
function resetSession() {
  clearTimeout(C.timer);
  C.db = null; C.uid = null;
  stopLive();
  C.dirty.clear(); C.inflight.clear(); C.failed.clear(); C.unsynced = new Set();
  C.srv = new Map(); C.base = new Map(); C.seen = new Map(); TAB = { key:'', raw:null };
  S.all = {}; S.pid = 'main';
  S.sync.loading = false; S.sync.reason = '';
  Object.assign(S.ui, { tab:'home', manage:false, day:todayKey(), follow:true, month:monthOf(todayKey()), stat:'all', ob:null,
    bandPrev:null, bandIntro:false, archOpen:false });
  Object.assign(S.ui.auth, { step:'start', mode:'signin', email:'', busy:false, err:'', info:'', showPw:false });
  AUTH_PW = '';
}
async function onUser(u) {
  if (u && FB.user && u.uid === FB.user.uid) return;
  /* the next person on this device is asked again */
  if (!u && FB.user) { pushForget(); try { localStorage.removeItem(AS_HK); } catch (e) { hush(e); } asHQSet([]); }
  FB.user = u || null;
  resetSession();
  if (u) signing(false);
  if (!u) { if (guestOn()) return enterGuest(); S.sync.mode = 'auth'; render(); window.scrollTo(0, 0); return; }
  C.db = { collection: p => FB.fs.collection(p), doc: p => FB.fs.doc(p), tx: f => FB.fs.runTransaction(f) };
  C.uid = u.uid;
  S.sync.mode = 'cloud';
  S.sync.loading = true;
  loadLocal();
  render();
  let server;
  try { server = await pullAll(); }
  catch (e) {
    if (FB.user !== u) return;
    return useLocal(normCode(e) === 'unavailable' ? 'offline' : 'denied', true);
  }
  if (FB.user !== u) return;
  mergeServer(server);
  await takeGuest();
  if (FB.user !== u) return;
  if (!profilesList().length && !S.ui.ob && u.displayName) {
    S.ui.ob = newOb({ step:introSeen() ? 1 : 0, name:String(u.displayName).slice(0, 40) });
  }
  S.sync.loading = false;
  saveLocal();
  if (C.dirty.size) scheduleFlush(250);
  startLive();
  softRender();
}
/* remembered for this tab only: Google may take the page away and bring it back in the middle of signing in */
function signing(on) { try { if (on) sessionStorage.setItem('naseej.signing', '1'); else sessionStorage.removeItem('naseej.signing'); } catch (e) { hush(e); } }
async function guestUp() {
  signing(true);
  const show = () => { if (FB.user) return; S.sync.mode = 'auth'; S.ui.auth.fatal = !FB.auth; authStep('start'); };
  if (!FB.auth) { toast(tr("جارٍ التحميل…")); try { await need('firebase'); await startAuth(); } catch (e) { hush(e); } }
  show();
}
async function connect() {
  if (!AUTH_ON) {
    let skip = false;
    try { skip = localStorage.getItem('naseej.skipAuth') === '1'; } catch (e) { hush(e); }
    if (skip || guestOn()) return useLocal('none');
    S.sync.mode = 'auth';
    render();
    return;
  }
  if (GUEST_ONLY && guestOn()) return enterGuest();
  try { await need('firebase'); await startAuth(); }
  catch (e) { if (guestOn()) return enterGuest(); S.sync.mode = 'auth'; S.ui.auth.fatal = true; render(); }
}
/* ready once the service has said who is signed in, if anyone */
function startAuth() {
  if (!(firebase.apps && firebase.apps.length)) firebase.initializeApp(FIREBASE_CONFIG);
  const auth = firebase.auth();
  FB.fs = firebase.firestore();
  FB.auth = auth;
  try { auth.useDeviceLanguage(); } catch (e) { hush(e); }
  auth.getRedirectResult().catch(e => { authFail(authMsg(e)); if (S.sync.mode === 'auth') render(); });
  return new Promise(ok => auth.onAuthStateChanged(u => { onUser(u); ok(); }));
}
