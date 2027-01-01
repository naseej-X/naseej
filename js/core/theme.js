'use strict';
/* ================= theme ================= */
function getTheme() { try { const v = localStorage.getItem(LS_THEME); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; } }
const SKINS = [["sadu", tr("نسيج"), tr("الأصلي، مستوحى من السدو"), "#F5F3F0", ["#A8292B", "#C98A12", "#2F4B80", "#5C7330"], "both", tr("أساسية")], ["tech", tr("تقني"), tr("داكن بلمسات نيون وخط برمجي"), "#0B0F17", ["#22D3EE", "#7C8CFF", "#C084FC", "#7EE08A"], "dark", tr("أساسية")], ["calm", tr("هادئ"), tr("ألوان طبيعية مريحة للعين"), "#F4F6F3", ["#3F7D63", "#4F6A9A", "#B98E2E", "#8A5F86"], "both", tr("أساسية")], ["vivid", tr("زاهي"), tr("ألوان مرحة وحيوية"), "#FFF8F0", ["#7B2FF7", "#E62E63", "#FF8A00", "#00999A"], "both", tr("أساسية")], ["nights", tr("ليالي"), tr("كحلي وذهبي بروح رمضانية"), "#0E1630", ["#E3B341", "#6FA8DC", "#C77D9E", "#7FBF9A"], "dark", tr("ألوان وأجواء")], ["desert", tr("صحراء"), tr("رملي وتراكوتا دافئ"), "#F7EFE3", ["#C0612B", "#C9952E", "#7A8B4F", "#8C5A3C"], "light", tr("ألوان وأجواء")], ["ocean", tr("بحر"), tr("أزرق وفيروزي منعش"), "#EEF6F8", ["#0E7C9B", "#3B5FC0", "#1F9E90", "#E0942F"], "light", tr("ألوان وأجواء")], ["rose", tr("ورد"), tr("وردي ناعم"), "#FBF1F3", ["#C2456E", "#D97A57", "#9C6BB3", "#5E9480"], "light", tr("ألوان وأجواء")], ["coffee", tr("قهوة"), tr("بني داكن دافئ"), "#1E1612", ["#D2A06A", "#C46B5A", "#8FA67A", "#E8C9A0"], "dark", tr("ألوان وأجواء")], ["mono", tr("أحادي"), tr("أبيض وأسود بسيط"), "#F4F4F2", ["#111111", "#444444", "#666666", "#888888"], "light", tr("ألوان وأجواء")], ["rings", tr("حلقات"), tr("دوائر كبيرة على خلفية داكنة"), "#111214", ["#FF4D6D", "#FFC93C", "#4D8DFF", "#3DDC97"], "dark", tr("بأسلوب تطبيقات العادات")], ["quest", tr("مغامرة"), tr("طابع ألعاب، مستوى وأشرطة خبرة"), "#2A1E4A", ["#FFB33C", "#FFB33C", "#6E8BFF", "#4BE08A"], "dark", tr("بأسلوب تطبيقات العادات")], ["elegant", tr("أنيق"), tr("فاتح ناعم وبطاقات بيضاء"), "#F5F7FB", ["#3D6BFF", "#FF6B8A", "#22B07D", "#FFB020"], "light", tr("بأسلوب تطبيقات العادات")], ["data", tr("بيانات"), tr("أبيض وفيروزي يركز على الرسوم"), "#FFFFFF", ["#14A3A3", "#4A5BD4", "#E2724A", "#7FB241"], "light", tr("بأسلوب تطبيقات العادات")], ["signals", tr("إشارات"), tr("أخضر وأصفر وأحمر للأيام"), "#FAFAF7", ["#2E9E4F", "#F2B630", "#E54B4B", "#3B7DD8"], "light", tr("بأسلوب تطبيقات العادات")], ["simple", tr("بسيط"), tr("أبيض ولون واحد بلا زخرفة"), "#FFFFFF", ["#7B4FD6", "#3F8CD6", "#2E9E8A", "#E08A2E"], "light", tr("بأسلوب تطبيقات العادات")], ["mint", tr("نعناع"), tr("أخضر نعناعي منعش"), "#EFFAF5", ["#11A37F", "#3BA4D9", "#F08A6C", "#8C7AE6"], "light", tr("إضافية")], ["sunset", tr("غروب"), tr("برتقالي ووردي على داكن"), "#2A1420", ["#FF7A59", "#FFC15E", "#FF5C8A", "#C987FF"], "dark", tr("إضافية")], ["royal", tr("ملكي"), tr("بنفسجي غامق وذهبي"), "#1C1330", ["#D4AF37", "#9B6BFF", "#E36B8E", "#5FB8E0"], "dark", tr("إضافية")], ["ice", tr("ثلج"), tr("أزرق جليدي هادئ"), "#F2F6FA", ["#4A90C8", "#6FA3CC", "#8A97C8", "#4FA3A3"], "light", tr("إضافية")], ["charcoal", tr("فحمي"), tr("رمادي فحمي ولمسة برتقالي"), "#17181A", ["#FF7A1A", "#E5E5E5", "#9A9CA1", "#FFB070"], "dark", tr("إضافية")], ["space", tr("فضاء"), tr("بنفسجي فضائي ونيون"), "#0D0A1F", ["#FF4FD8", "#3EE6FF", "#8F6BFF", "#FFD166"], "dark", tr("إضافية")]];
function getSkin() { try { const v = localStorage.getItem('naseej.skin'); return SKINS.some(x => x[0] === v) ? v : 'sadu'; } catch (e) { return 'sadu'; } }
function applySkin(v) { const r = document.documentElement; if (v && v !== 'sadu') r.setAttribute('data-skin', v); else r.removeAttribute('data-skin'); }
function setSkin(v) { try { localStorage.setItem('naseej.skin', v); } catch (e) { hush(e); } applySkin(v); }
function skinPicker() {
  const cur = getSkin();
  return `<div class="skins" role="group" aria-label="${tr("الثيمات")}">${SKINS.map(([id, nm, ds, bg, cs]) => `<button type="button" class="skin" data-act="skin" data-v="${id}" data-fk="skin-${id}" aria-pressed="${cur === id}" title="${ds}"><span class="skin-pv" style="background:${bg}" aria-hidden="true">${cs.map((c, i) => `<i style="background:${c};height:${[100, 70, 85, 55][i]}%"></i>`).join('')}</span><b>${nm}</b><span>${ds}</span></button>`).join('')}</div>`;
}
const skinMode = () => { const s = SKINS.find(x => x[0] === getSkin()); return s ? s[5] : 'both'; };
function questPanel() {
  let xp = 0;
  const byId = Object.fromEntries(S.habits.map(h => [h.id, h]));
  for (const m of Object.values(S.logs)) for (const d of Object.values(m)) for (const [hid, v] of Object.entries(d)) {
    if (hid === '_t') { if (Array.isArray(v)) xp += v.filter(x => x.d).length * 5; continue; }
    const h = byId[hid]; if (h && +v >= targetOf(h)) xp += 10;
  }
  const lvl = Math.floor(xp / 100) + 1, inL = xp % 100, ds = dayStats(S.ui.day);
  return `<div class="qx"><div class="qx-top">${tr("المستوى ")}${lvl}<span>${xp}${tr(" نقطة خبرة")}</span></div>
    <div class="qx-l">${tr("الخبرة حتى المستوى ")}${lvl + 1}: ${inL}${tr(" من 100")}</div><div class="qx-b"><i style="width:${inL}%;background:var(--th-saffron)"></i></div>
    <div class="qx-l">${tr("طاقة اليوم: ")}${Math.round(ds.ratio * 100)}${tr("٪")}</div><div class="qx-b"><i style="width:${Math.round(ds.ratio * 100)}%;background:var(--th-madder)"></i></div></div>`;
}
function applyTheme(v) { const r = document.documentElement; if (v === 'light' || v === 'dark') r.setAttribute('data-theme', v); else r.removeAttribute('data-theme'); }
function setTheme(v) { try { localStorage.setItem(LS_THEME, v); } catch (e) { hush(e); } applyTheme(v); }

/* ================= weave graphics ================= */
function buildDefs() {
  const H = 64, W = 32;
  let p = `<pattern id="wv-warp" patternUnits="userSpaceOnUse" width="8" height="${H}"><rect width="8" height="${H}" class="wp-bg"/><rect width="8" height="5" class="wp-edge"/><rect y="${H - 5}" width="8" height="5" class="wp-edge"/><line x1="4" x2="4" y1="5" y2="${H - 5}" class="wp-line"/></pattern>`;
  for (const c of THREAD_IDS) {
    p += `<pattern id="wv-${c}" class="c-${c}" patternUnits="userSpaceOnUse" width="${W}" height="${H}">` +
      `<rect width="${W}" height="${H}" class="th-fill"/>` +
      `<rect width="${W}" height="5" class="wv-edge"/><rect y="${H - 5}" width="${W}" height="5" class="wv-edge"/>` +
      `<rect y="8" width="${W}" height="2" class="wv-motif"/><rect y="${H - 10}" width="${W}" height="2" class="wv-motif"/>` +
      `<polygon points="0,10 16,10 8,18" class="wv-edge"/><polygon points="16,10 32,10 24,18" class="wv-edge"/>` +
      `<polygon points="0,${H - 10} 16,${H - 10} 8,${H - 18}" class="wv-edge"/><polygon points="16,${H - 10} 32,${H - 10} 24,${H - 18}" class="wv-edge"/>` +
      `<polygon points="16,21 27,32 16,43 5,32" class="wv-motif"/><polygon points="16,27.5 20.5,32 16,36.5 11.5,32" class="wv-edge"/>` +
      `<polygon points="0,27 5,32 0,37" class="wv-motif"/><polygon points="32,27 27,32 32,37" class="wv-motif"/>` +
      `</pattern>`;
  }
  $('#defs-host').innerHTML = `<svg width="0" height="0" focusable="false"><defs>${p}</defs></svg>`;
}
function bandSvg(items, opts) {
  opts = opts || {};
  const H = 64, n = items.length;
  let s = `<svg class="band${opts.complete ? ' is-full' : ''}" width="100%" height="${H}" role="img" aria-label="${esc(opts.label || '')}" focusable="false"><rect width="100%" height="${H}" fill="url(#wv-warp)"/>`;
  if (n) {
    const w = 100 / n;
    items.forEach((it, i) => {
      const f = it.f, R = IS_EN ? i * w : 100 - i * w;
      if (f > 0) s += `<rect class="weft" data-id="${esc(it.id)}" data-f="${r2(f)}" data-r="${r2(R)}" data-w="${r2(w)}" x="${r2(IS_EN ? R : R - w * f)}%" y="0" width="${r2(w * f)}%" height="${H}" fill="url(#wv-${it.color})"/>`;
    });
    for (let i = 1; i < n; i++) { const x = r2(IS_EN ? i * w : 100 - i * w); s += `<line class="band-sep" x1="${x}%" x2="${x}%" y1="0" y2="${H}"/>`; }
  }
  return s + '</svg>';
}
function animateBand(svg, prevMap) {
  if (!svg || reduceMotion()) return;
  svg.querySelectorAll('.weft').forEach((r, idx) => {
    const f = +r.dataset.f, R = +r.dataset.r, W = +r.dataset.w;
    const f0 = prevMap ? (prevMap[r.dataset.id] || 0) : 0;
    if (f0 >= f) return;
    const delay = prevMap ? 0 : idx * 110;
    const dur = prevMap ? 420 : 620;
    const set = cur => { r.setAttribute('x', r2(IS_EN ? R : R - W * cur) + '%'); r.setAttribute('width', r2(W * cur) + '%'); };
    set(f0);
    const t0 = performance.now() + delay;
    const step = now => {
      let p = Math.min(1, Math.max(0, (now - t0) / dur));
      p = 1 - Math.pow(1 - p, 3);
      set(f0 + (f - f0) * p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
function miniDia(ratio, n, past) {
  let a;
  if (!n || !past) a = '<circle cx="7" cy="7" r="1.3" class="md-off"/>';
  else if (ratio >= 1) a = dia(7, 7, 6, 'md-fill') + dia(7, 7, 2.2, 'md-eye');
  else if (ratio > 0) a = dia(7, 7, 6, 'md-miss') + dia(7, 7, 1.8 + 3.6 * ratio, 'md-fill');
  else a = dia(7, 7, 6, 'md-miss');
  return `<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">${a}</svg>`;
}
function strandSvg(h, k) {
  const N = 7, CW = 13, W = N * CW, H = 14, t = todayKey();
  let s = `<svg class="strand" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">`;
  for (let i = 0; i < N; i++) {
    const d = addDays(k, -(N - 1 - i));
    const cx = IS_EN ? (i + 0.5) * CW : W - (i + 0.5) * CW, cy = H / 2;
    if (!isSched(h, d)) { s += `<circle cx="${r2(cx)}" cy="${cy}" r="1.3" class="st-off"/>`; continue; }
    const f = fracOf(h, d);
    if (f >= 1) s += dia(cx, cy, 5.2, 'th-fill');
    else if (f > 0) s += dia(cx, cy, 5.2, 'st-miss') + dia(cx, cy, Math.max(1.6, 5.2 * f), 'th-fill');
    else s += dia(cx, cy, 5.2, d === t ? 'st-pend' : 'st-miss');
  }
  return s + '</svg>';
}
function togSvg(h, f, v, done) {
  const isC = h.kind === 'count';
  const cid = 'tc-' + h.id;
  const top = r2(3 + 40 * (1 - f));
  return `<svg viewBox="0 0 46 46" aria-hidden="true" focusable="false">` +
    (f > 0 ? `<defs><clipPath id="${cid}"><rect x="0" y="${top}" width="46" height="${r2(46 - top)}"/></clipPath></defs>` : '') +
    (document.documentElement.dataset.skin === 'rings' ? '<circle cx="23" cy="23" r="20" class="t-out"/>' : `<polygon points="23,3 43,23 23,43 3,23" class="t-out"/>`) +
    (f > 0 ? (document.documentElement.dataset.skin === 'rings' ? `<circle cx="23" cy="23" r="20" class="t-fill" clip-path="url(#${cid})"/>` : `<polygon points="23,3 43,23 23,43 3,23" class="t-fill" clip-path="url(#${cid})"/>`) : '') +
    (done && !isC ? '<path d="M15 23.5l5.5 5.5 10.5-11" class="t-chk"/>' : '') +
    (isC ? `<text x="23" y="27.5" text-anchor="middle" class="t-num${f >= 0.55 ? ' on' : ''}">${v}</text>` : '') +
    `</svg>`;
}
function avatarHtml(av, cls) {
  if (av && av.kind === 'image' && IMG_RE.test(av.value)) return `<span class="av ${cls}"><img src="${esc(av.value)}" alt=""></span>`;
  return `<span class="av ${cls}" aria-hidden="true">${esc((av && av.value) || AV_ICONS[0])}</span>`;
}
function avatarPicker(av, ns) {
  return `<div class="emoji-grid" role="group" aria-label="${tr("رموز الصورة")}">${AV_ICONS.map((e, i) => `<button type="button" class="emo" data-act="${ns}-emoji" data-v="${e}" data-fk="${ns}-emoji-${i}" aria-pressed="${av.kind === 'emoji' && av.value === e}">${e}</button>`).join('')}</div>
    <div class="avp-actions"><button type="button" class="btn btn-ghost btn-sm" data-act="${ns}-upload" data-fk="${ns}-upload">${SV.image}${tr("رفع صورة من جهازك")}</button>${av.kind === 'image' ? `<button type="button" class="btn btn-ghost btn-sm" data-act="${ns}-noimg" data-fk="${ns}-noimg">${tr("إزالة الصورة")}</button>` : ''}</div>`;
}
function typeCard(t, sel, act) {
  return `<button type="button" class="type" data-act="${act}" data-v="${t.id}" data-fk="${act}-${t.id}" aria-pressed="${(sel || []).includes(t.id)}"><span class="t-ico" aria-hidden="true">${t.icon}</span><span class="t-name">${t.name}</span><span class="t-desc">${t.desc}</span></button>`;
}
