'use strict';
const newOb = o => ({ step:1, slide:0, name:'', avatar:{ kind:'emoji', value:AV_ICONS[0] }, types:[], picks:{}, goal:'', weekStart:0, hijri:true, ...o });
/* one question to a screen. q names the question, so only a new one slides in */
function askView({ q, color, dots, title, lead, ic, xl, body, acts, foot }) {
  return `<div class="ob q-${color}" data-q="${q}"><div class="ob-in">
    <header class="ob-top"><div class="ob-brand">${LOGO}<span>${tr("نسيج")}</span></div>${dots ? `<div class="ob-dots" role="img" aria-label="${tr("الخطوة ")}${dots[0]}${tr(" من ")}${dots[1]}">${Array.from({ length:dots[1] }, (_, i) => `<i class="${i < dots[0] ? 'on' : ''}"></i>`).join('')}</div>` : langSwitch()}</header>
    <div class="ob-h">${ic ? `<div class="ob-ic" aria-hidden="true">${ic}</div>` : ''}<h1 class="ob-title${xl ? ' ob-title--xl' : ''}">${title}</h1>${lead ? `<p class="ob-lead">${lead}</p>` : ''}</div>
    <div class="ob-r">${body || ''}${acts}</div>${foot ? ownerFooter() : ''}</div></div>`;
}
const obBtn = (act, label, cls) => `<button type="button" class="btn ${cls || 'btn-primary'}" data-act="${act}" data-fk="${act}">${label}</button>`;
function viewOnboarding() {
  const ob = S.ui.ob || (S.ui.ob = newOb({ step:introSeen() ? 1 : 0 }));
  const err = '<p class="err" id="ob-err" role="alert"></p>', acts = x => `<div class="ob-actions">${x}</div>`, back = obBtn('ob-back', tr("رجوع"), 'btn-ghost');
  if (ob.step === 0) {
    const SL = [['🧵', tr("نسيج يومك"), tr("كل عادة تنجزها خيط ملوّن، وكل يوم تكتمل عاداته يصير صفاً جديداً في نسيجك."), 'ochre'],
      ['🎯', tr("عادات ومهام وأهداف"), tr("تابع عاداتك اليومية، ورتّب مهامك ولو كانت بلا موعد، واربطها بأهداف تتقدّم تلقائياً."), 'blue'],
      ['📈', tr("سلاسل وإحصائيات"), tr("حافظ على سلاسلك، وخذ يوم راحة عند الحاجة دون أن تنقطع، وتابع تقدّمك برسوم واضحة ومراجعة كل أسبوع."), 'madder']];
    const i = Math.max(0, Math.min(2, ob.slide || 0)), x = SL[i];
    return askView({ q:'intro' + i, color:x[3], dots:[i + 1, 3], ic:x[0], title:x[1], lead:x[2], acts:acts(obBtn('intro-next', i < 2 ? tr("التالي") : tr("ابدأ")) + (i < 2 ? obBtn('intro-skip', tr("تخطي"), 'btn-ghost') : '')) });
  }
  if (ob.step === 1) return askView({ q:'name', color:'teal', dots:[1, 3], title:ob.adding ? tr("بروفايل جديد") : tr("وش نناديك؟"),
    lead:ob.adding ? tr("لكل بروفايل عاداته وسجله الخاص داخل نفس الحساب. البداية بالاسم والصورة.") : tr("اكتب اسمك، واختر صورة تعجبك."),
    body:`<label><span class="sr-only">${tr("الاسم")}</span><input class="ob-line" id="ob-name" data-fk="ob-name" type="text" maxlength="40" autocomplete="given-name" placeholder="${tr("الاسم")}" value="${esc(ob.name)}"></label>${err}
      <div class="ob-av">${avatarHtml(ob.avatar, 'av-l')}</div>${avatarPicker(ob.avatar, 'ob')}`,
    acts:acts(obBtn('ob-next', tr("التالي")) + (ob.adding ? obBtn('ob-cancel', tr("إلغاء"), 'btn-ghost') : '')) });
  const groups = suggestedFor(ob.types), note = `<p class="note" style="margin-top:14px" id="ob-note">${obStorageNote()}</p>`;
  if (ob.step === 2) { const end = ob.types.length && !groups.length; return askView({ q:'types', color:'olive', dots:[2, 3], title:tr("وش تبي تركّز عليه؟"), lead:tr("اختر واحداً أو أكثر، ونقترح لك عادات تناسبك."),
    body:`<div class="types" role="group" aria-label="${tr("أنواع البروفايل")}">${PROFILES.map(x => typeCard(x, ob.types, 'ob-type')).join('')}</div>${err}${end ? `<p class="note">${tr("تبدأ القائمة فارغة، وتُضاف العادات من قسم «العادات» بعد الحفظ.")}</p>${note}` : ''}`,
    acts:acts((end ? obBtn('ob-finish', tr("ابدأ")) : obBtn('ob-next', tr("التالي"))) + back) }); }
  return askView({ q:'habits', color:'plum', dots:[3, 3], title:tr("هذي عاداتك الأولى"), lead:tr("شِل اللي ما يناسبك، وتقدر تعدّلها بعدين."),
    body:groups.map(g => `<p class="pick-head">${g.t.icon} ${g.t.name}</p><ul class="picks">${g.hs.map(h => `<li><button type="button" class="pick" data-act="ob-pick" data-name="${esc(h.name)}" data-fk="ob-pick-${esc(h.name)}" aria-pressed="${ob.picks[h.name] !== false}"><span class="box">${SV.check}</span><span class="h-ico" aria-hidden="true">${h.icon}</span><span class="p-txt"><span>${esc(h.name)}</span><span class="p-meta">${esc(habitMeta(h))}</span></span></button></li>`).join('')}</ul>`).join('') + note,
    acts:acts(obBtn('ob-finish', tr("ابدأ")) + back) });
}

const introSeen = () => { try { return localStorage.getItem('naseej.intro') === '1'; } catch (e) { return false; } };
const introDone = () => { try { localStorage.setItem('naseej.intro', '1'); } catch (e) {} };
/* ================= ownership mark ================= */
const ownerFooter = () => `<footer class="owner">© ${OWNER_YEAR} <bdi><b>${esc(OWNER_NAME)}</b></bdi>${tr(". جميع الحقوق محفوظة.")}<br>${tr("نسيج لتتبّع العادات · ")}<a href="${PRIVACY_URL}" target="_blank" rel="noopener">${tr("سياسة الخصوصية")}</a></footer>`;

/* ================= sign-in screen ================= */
const G_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 32 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
function viewAuth() {
  const a = S.ui.auth, up = a.mode === 'signup', off = !AUTH_ON, dis = a.busy || off ? ' disabled' : '', guest = guestOn();
  const msg = `<p class="err" id="au-err" role="alert">${esc(a.err)}</p>${a.info ? `<p class="ob-info" role="status">${esc(a.info)}</p>` : ''}`;
  const out = guest ? obBtn('guest-back', tr("رجوع"), 'btn-ghost') : obBtn('guest', tr("ادخل كضيف بدون حساب"), 'btn-ghost') + `<small>${tr("بيانات الضيف تنحفظ على هذا الجهاز فقط.")}</small>`;
  if (a.fatal) return askView({ q:'auth-fatal', color:'madder', title:tr("تعذّر الاتصال"), lead:tr("تعذّر تحميل خدمة تسجيل الدخول. يلزم الاتصال بالإنترنت ثم إعادة تحميل الصفحة."), acts:`<div class="ob-actions ob-ways">${obBtn('reload', tr("إعادة التحميل"))}${out}</div>`, foot:1 });
  const acts = x => `<div class="ob-actions"><button type="button" class="btn btn-primary" data-act="${x[0]}" data-fk="${x[0]}"${dis}>${a.busy ? tr("جارٍ التنفيذ…") : x[1]}</button>${obBtn('auth-back', tr("رجوع"), 'btn-ghost')}</div>`;
  if (a.step === 'email') return askView({ q:'auth-email', color:'blue', dots:[1, 2], title:tr("وش بريدك؟"), lead:tr("بعدها كلمة المرور، وخلصنا."),
    body:`<div class="seg" role="group" aria-label="${tr("الحساب")}">${[['signup', tr("حساب جديد")], ['signin', tr("عندي حساب")]].map(([v, n]) => `<button type="button" data-act="auth-mode" data-v="${v}" data-fk="auth-mode-${v}" aria-pressed="${a.mode === v}">${n}</button>`).join('')}</div>
      <label style="margin-top:22px"><span class="sr-only">${tr("البريد الإلكتروني")}</span><input class="ob-line" id="au-email" data-fk="au-email" type="email" dir="ltr" autocomplete="email" inputmode="email" placeholder="name@example.com" value="${esc(a.email)}"></label>${msg}`,
    acts:acts(['auth-next', tr("التالي")]) });
  if (a.step === 'pass') return askView({ q:'auth-pass', color:'plum', dots:[2, 2], title:up ? tr("اختر كلمة مرور") : tr("كلمة المرور"), lead:`<bdi dir="ltr">${esc(a.email.trim())}</bdi>${up ? tr("، 6 أحرف على الأقل.") : ''}`,
    body:`<input type="email" autocomplete="username" value="${esc(a.email.trim())}" readonly hidden>
      <label><span class="sr-only">${tr("كلمة المرور")}</span><span class="pw"><input class="ob-line" id="au-pass" data-fk="au-pass" type="${a.showPw ? 'text' : 'password'}" dir="ltr" autocomplete="${up ? 'new-password' : 'current-password'}" value="${esc(AUTH_PW)}"><button type="button" class="pw-eye" data-act="auth-eye" data-fk="auth-eye" aria-label="${a.showPw ? tr("إخفاء كلمة المرور") : tr("إظهار كلمة المرور")}" aria-pressed="${a.showPw}">${a.showPw ? SV.eyeOff : SV.eye}</button></span></label>${msg}
      ${up ? '' : `<p class="ob-alt"><button type="button" class="linkbtn" data-act="auth-reset" data-fk="auth-reset"${dis}>${tr("نسيت كلمة المرور؟")}</button></p>`}
      <p class="ob-alt">${up ? tr("لديك حساب؟") : tr("ليس لديك حساب؟")} <button type="button" class="linkbtn" data-act="auth-mode" data-v="${up ? 'signin' : 'signup'}" data-fk="auth-mode">${up ? tr("تسجيل الدخول") : tr("إنشاء حساب")}</button></p>`,
    acts:acts(['auth-submit', up ? tr("إنشاء الحساب") : tr("تسجيل الدخول")]) });
  return askView({ q:'auth-start', color:'madder', xl:!guest, foot:1, title:guest ? tr("احفظ بياناتك في حساب") : tr("كل يوم خيط جديد في نسيجك"), lead:guest ? tr("تنتقل عاداتك ومهامك وأهدافك لحسابك، وتلقاها على كل أجهزتك.") : tr("عاداتك ومهامك وأهدافك في مكان واحد."),
    body:msg, acts:`<div class="ob-actions ob-ways"><button type="button" class="btn btn-primary" data-act="auth-google" data-fk="auth-google"${dis}>${G_LOGO}${a.busy ? tr("جارٍ التنفيذ…") : tr("المتابعة بحساب Google")}</button><button type="button" class="btn btn-dark" data-act="auth-email" data-fk="auth-email"${dis}>${tr("المتابعة بالبريد")}</button>${out}</div>` });
}
