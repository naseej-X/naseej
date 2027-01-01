'use strict';
function viewProfile() {
  const theme = getTheme();
  return `<section class="pane">
    <h1 class="h2">${tr("الإعدادات")}</h1>
    <div class="pf-grid"><div class="pf-col">
    ${guestOn() && !FB.user ? `<div class="section"><h3>${tr("أنت داخل كضيف")}</h3><p class="note">${tr("بياناتك على هذا الجهاز فقط، وتضيع إذا مسحت بيانات المتصفح. احفظها في حساب وتلقاها على كل أجهزتك.")}</p><div class="row-btns"><button type="button" class="btn btn-primary btn-sm" data-act="guest-up" data-fk="guest-up">${tr("احفظ بياناتي في حساب")}</button></div></div>` : ''}
    ${badgesSection()}
    ${fxSection()}
    ${installSection()}
    ${S.profile ? `<div class="section"><h3>${tr("نسخة من بياناتك")}</h3><p class="note">${tr("نزّل ملف فيه كل بروفايلاتك وعاداتك ومهامك وأهدافك، واسترجعه متى ما احتجت. الملف فيه بياناتك الخاصة، فاحفظه في مكان آمن.")}</p><div class="row-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="data-save" data-fk="data-save">${tr("نزّل نسخة من بياناتي")}</button><button type="button" class="btn btn-ghost btn-sm" data-act="data-load" data-fk="data-load">${tr("استرجع نسخة")}</button></div></div>` : ''}
    <div class="pf-end">
    ${FB.user ? `<div class="section"><h3>${tr("الحساب")}</h3><p class="note">${tr("الحساب الحالي: ")}<bdi dir="ltr">${esc(FB.user.email || FB.user.displayName || '')}</bdi></p><div class="row-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="sign-out" data-fk="sign-out">${tr("تسجيل الخروج")}</button></div></div>` : ''}
    ${errSection()}<div class="section about"><h3>${tr("حول الموقع")}</h3><dl><dt>${tr("الموقع")}</dt><dd>${tr("نسيج لتتبّع العادات، الإصدار ")}${VERSION}</dd><dt>${tr("الخصوصية")}</dt><dd><a href="${PRIVACY_URL}" target="_blank" rel="noopener">${tr("سياسة الخصوصية")}</a></dd></dl></div>
    ${FB.user ? `<div class="danger"><button type="button" class="btn btn-danger btn-sm" data-act="del-account" data-fk="del-account">${tr("حذف الحساب")}</button></div>` : ''}
    </div>
    </div><div class="pf-col">
    ${shapesSection()}
    ${asstSection()}
    <div class="section"><h3>${tr("المظهر")}</h3>${skinPicker()}${skinMode() !== 'both' ? `<p class="note">${tr("هذا الثيم ")}${skinMode() === 'dark' ? tr("داكن") : tr("فاتح")}${tr(" دائماً.")}</p>` : `<div class="seg" role="group" aria-label="${tr("الإضاءة")}">${[['auto',tr("حسب الجهاز")], ['light',tr("فاتح")], ['dark',tr("داكن")]].map(([v, n]) => `<button type="button" data-act="theme" data-v="${v}" data-fk="theme-${v}" aria-pressed="${theme === v}">${n}</button>`).join('')}</div>`}</div>
    </div></div>
  </section>`;
}
/* change calendar preferences of the current profile */
function setPref(patch) { S.profile = normProfile({ ...S.profile, ...patch }); persist(['profile']); render(); }
