'use strict';
const asMicHint = () => ({ t:DESK ? tr("زر الصوت يحتاج النسخة الجديدة من برنامج نسيج.") : tr("زر الصوت ما يشتغل هنا. تقدر تتكلم من زر المايك 🎤 اللي في لوحة مفاتيح جوالك، والكلام ينكتب في الخانة."), in:'voice' });
function asMic() {
  if (ASV) { try { ASV.r.stop(); } catch (e) { asVoiceStop(); asShow(1); } return; }
  if (!AS_SR) { asPush(asMicHint()); asShow(1); return; }
  let ok = !!DESK; try { ok = ok || localStorage.getItem(AS_VK) === '1'; } catch (e) { hush(e); }
  if (!ok) { asPush({ t:tr("قبل أول مرة: متصفحك هو اللي يحوّل صوتك إلى كلام، وقد يرسل الصوت إلى Google أو Apple. نسيج ما يسجّل صوتك ولا يحفظه."), btns:[asBtn(tr("موافق، ابدأ"), () => { try { localStorage.setItem(AS_VK, '1'); } catch (e) { hush(e); } setTimeout(asListen, 0); return null; }, { p:1 }), asBtn(tr("لا"), () => ({ t:tr("تمام، اكتب لي بدالها.") }))], in:'voice' }); asShow(0); return; }
  asListen();
}
function asListen() {
  if (ASV || !SH || SH.t !== 'asst') return;
  let r;
  try { r = new AS_SR(); } catch (e) { asPush(asMicHint()); asShow(1); return; }
  const base = (SH.draft || '').trim(), me = { r, got:'' };
  r.lang = IS_EN ? 'en-US' : 'ar-SA'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onresult = e => { let x = ''; for (let i = 0; i < e.results.length; i++) x += e.results[i][0].transcript; me.got = x.trim(); const i = $('#as-in'), v = (base ? base + ' ' : '') + me.got; if (SH) SH.draft = v; if (i) i.value = v; };
  r.onerror = e => { me.err = e.error || 'x'; };
  r.onend = () => {
    if (ASV === me) ASV = null;
    if (me.quiet || !SH || SH.t !== 'asst') return;
    const er = me.err;
    if (!me.got && er !== 'aborted') asPush(er === 'not-allowed' || er === 'service-not-allowed' ? { t:DESK ? tr("المايك مقفل لبرنامج نسيج. افتح إعدادات ويندوز، ثم الخصوصية والأمان، ثم الميكروفون، واسمح لتطبيقات سطح المكتب.") : tr("ما سُمح للموقع بالمايك هنا. اسمح به من إعدادات المتصفح، أو استخدم مايك لوحة المفاتيح."), in:'voice' } : er === 'audio-capture' ? { t:tr("ما لقيت مايك في جهازك."), in:'voice' } : er === 'network' ? { t:tr("تحويل الصوت يحتاج إنترنت. تأكد من اتصالك وجرّب مرة ثانية."), in:'voice' } : er === 'language-not-supported' ? asMicHint() : er === 'failed' ? { t:tr("ما قدرت أشغّل الصوت. جرّب مرة ثانية، وإذا تكرر سكّر البرنامج وافتحه."), in:'voice' } : { t:tr("ما سمعت شيء. اضغط المايك وتكلم."), in:'voice' });
    asShow(1);
  };
  ASV = me;
  try { r.start(); } catch (e) { ASV = null; asPush(asMicHint()); }
  asShow(0);
}
