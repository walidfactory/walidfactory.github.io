'use strict';
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const CAP = 1000;
const CATS = { food: 'أكل', strength: 'حديد', cardio: 'لياقة' };
const CAT_EMO = { food: '🥗', strength: '🏋️', cardio: '🏃' };
const GOALS = { lose: ['🔥', 'نزول وزن'], muscle: ['💪', 'بناء عضل'], fitness: ['🫀', 'لياقة'] };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-US');

const store = {
  get(k, d) { try { const v = localStorage.getItem('wf.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wf.' + k, JSON.stringify(v)); } catch {} },
};

let C = null;            // content.json
let seats = null;        // { taken, cap, left }
let member = store.get('member', null);
let saved = new Set(store.get('saved', []));

async function loadContent() {
  if (C) return C;
  const r = await fetch('/content.json');
  C = await r.json();
  return C;
}
async function loadSeats() {
  try {
    const r = await fetch('/api/members');
    if (r.ok) seats = await r.json();
  } catch {}
  return seats;
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

/* ---------- pieces ---------- */
function seatsBlock() {
  const taken = seats ? seats.taken : null;
  const left = seats ? seats.left : null;
  const pct = taken == null ? 0 : Math.min(100, (taken / CAP) * 100);
  return `<div class="seats">
    <div class="seats-top"><span>المقاعد المجانية الباقية</span><span><b>${left == null ? '—' : nf.format(left)}</b> / ${nf.format(CAP)}</span></div>
    <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${CAP}" aria-valuenow="${taken ?? 0}" aria-label="المقاعد المحجوزة"><i style="width:${pct}%"></i></div>
  </div>`;
}
function memberCard() {
  if (!member) return '';
  if (!member.memberNo) return `<div class="member"><small>أنت بقائمة الانتظار ⏳</small><h2>أهلاً ${esc(member.name)}</h2><small>المقاعد المجانية خلصت، بنبلغك أول ما يفتح شي جديد.</small></div>`;
  const until = member.freeUntil ? new Date(member.freeUntil).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return `<div class="member"><small>عضو مؤسس ⭐ أهلاً ${esc(member.name)}</small><div class="no">#${member.memberNo}</div><small>من أول 1000 عضو · كل شي ببلاش لين ${esc(until)}</small></div>`;
}
const postCard = (p) => `<a class="post" href="#/post/${p.id}"><img src="/posts/${p.id}-1.jpg" alt="" loading="lazy" width="132" height="235"><span>${esc(p.title)}</span></a>`;
const tipCard = (t) => `<a class="card tip c-${t.cat}" href="#/tip/${t.id}"><h3>${esc(t.q)}</h3><span class="num">${esc(t.num)}</span><span class="tag">${CAT_EMO[t.cat]} ${CATS[t.cat]}</span></a>`;
const giftItem = (g) => `<a class="card item c-${g.cat}" href="#/gift/${g.id}"><img src="/gifts/img/${g.id}.jpg" alt="" loading="lazy" width="56" height="56"><h3>${g.emoji} ${esc(g.title)}</h3><span class="lock" aria-label="${member ? 'مفتوح' : 'للأعضاء'}">${member ? '⬇️' : '🔒'}</span></a>`;
const recipeItem = (r) => `<a class="card item c-food" href="#/recipe/${r.id}"><span class="emo">${r.emoji}</span><h3>${esc(r.title)}</h3><span class="tag" style="background:var(--grass-soft)">${r.protein} غ</span></a>`;
const back = (href, label) => `<a class="back" href="${href}">→ ${label}</a>`;
function saveBtn(id) {
  const on = saved.has(id);
  return `<button class="btn ghost" data-save="${id}" aria-pressed="${on}">${on ? '✅ محفوظ' : '🔖 احفظ'}</button>`;
}
function shareBtn(title) {
  return navigator.share ? `<button class="btn ghost" data-share="${esc(title)}">📤 أرسلها لصاحبك</button>` : '';
}

/* ---------- views ---------- */
const views = {
  async home() {
    const day = Math.floor(Date.now() / 864e5);
    const tip = C.tips[day % C.tips.length];
    return `
    ${member ? memberCard() : `<section class="hero">
      <h1>كل نصايحي <span class="mark">ببلاش</span> بمكان واحد</h1>
      <p>أكل صحي + تمرين بالعلم. أول 1000 عضو ياخذون التطبيق كامل مجاناً لسنة، ومعه سجل الأكل والتمرين أول ما ينزل.</p>
      ${seatsBlock()}
      <a class="btn" href="#/join">احجز مقعدك المجاني ⭐</a>
    </section>`}
    <section class="sec"><div class="sec-h"><h2>🆕 هدية آخر فيديو</h2><a href="#/gifts">كل الهدايا ←</a></div>${giftItem(C.gifts[0])}</section>
    <section class="sec"><div class="sec-h"><h2>نصيحة اليوم</h2><a href="#/tips">الكل ←</a></div>${tipCard(tip)}</section>
    <section class="sec"><div class="sec-h"><h2>آخر المنشورات</h2></div><div class="row">${C.posts.map(postCard).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>وصفات بروتين</h2></div><div class="list">${C.recipes.map(recipeItem).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>الهدايا 🎁</h2><a href="#/gifts">الكل ←</a></div><div class="list">${C.gifts.slice(1, 4).map(giftItem).join('')}</div></section>
    <section class="sec"><a class="card item c-cardio" href="#/timer" style="text-decoration:none"><span class="emo">⏱️</span><div><h3>مؤقِّت الجري للمشاية</h3><p class="muted" style="font-size:14px">انترفال بروحك أو مع ربعك، وكل الجوالات تصفّر بنفس اللحظة.</p></div><span>←</span></a></section>
    <section class="sec"><a class="card item" href="#/log" style="text-decoration:none"><span class="emo">📝</span><div><h3>سجّل أكلك وتمرينك</h3><p class="muted" style="font-size:14px">السعرات والبروتين والجري بمكان واحد. قريباً، ومجاناً لأول 1000.</p></div><span>←</span></a></section>`;
  },

  async tips(q) {
    const cat = q.get('c') || 'all';
    const list = C.tips.filter((t) => cat === 'all' || t.cat === cat);
    return `<h1 style="margin-top:8px">النصايح 💡</h1>
    <p class="muted">خرافة ولا حقيقة؟ كل نصيحة معها الدراسة.</p>
    <div class="chips" role="group" aria-label="تصفية">
      ${[['all', 'الكل'], ...Object.entries(CATS)].map(([k, v]) => `<a class="chip" role="button" aria-pressed="${cat === k}" href="#/tips${k === 'all' ? '' : '?c=' + k}">${k === 'all' ? '' : CAT_EMO[k] + ' '}${v}</a>`).join('')}
    </div>
    <div class="list">${list.map(tipCard).join('')}</div>
    <section class="sec"><div class="sec-h"><h2>المنشورات</h2></div><div class="row">${C.posts.filter((p) => cat === 'all' || p.cat === cat).map(postCard).join('')}</div></section>`;
  },

  async tip(q, id) {
    const t = C.tips.find((x) => x.id === id);
    if (!t) return notFound();
    return `${back('#/tips', 'النصايح')}
    <div class="c-${t.cat}"><span class="tag">${CAT_EMO[t.cat]} ${CATS[t.cat]}</span>
    <h1 style="margin-top:8px">${esc(t.q)}</h1>
    <div class="myth"><b>خرافة ❌</b>${esc(t.myth)}</div>
    <div class="fact"><b>الحقيقة ✅</b>${esc(t.fact)}</div>
    <div class="card big"><div class="n">${esc(t.num)}</div><p class="muted">${esc(t.numText)}</p></div>
    <p class="take">${esc(t.takeaway)}</p>
    <p class="study">${esc(t.study)}${t.year ? ', ' + esc(t.year) : ''}${t.n ? ' · n = ' + esc(t.n) : ''}</p>
    <div class="actions">${saveBtn(t.id)}${shareBtn(t.q)}</div></div>`;
  },

  async post(q, id) {
    const p = C.posts.find((x) => x.id === id);
    if (!p) return notFound();
    const imgs = Array.from({ length: p.pages }, (_, i) => `<img src="/posts/${p.id}-${i + 1}.jpg" alt="${esc(p.title)}، صفحة ${i + 1}" width="720" height="1280" ${i ? 'loading="lazy"' : ''}>`).join('');
    return `${back('#/', 'الرئيسية')}<div class="c-${p.cat}"><span class="tag">${CAT_EMO[p.cat]} ${CATS[p.cat]}</span>
    <h1 style="margin-top:8px">${esc(p.title)}</h1><p style="margin-top:8px">${esc(p.text)}</p>
    ${p.src ? `<p class="study">${esc(p.src)}</p>` : ''}
    <div class="actions">${saveBtn(p.id)}${shareBtn(p.title)}</div>
    ${p.gift ? `<a class="btn" href="#/gift/${p.gift}" style="margin-top:12px">🎁 البرنامج كامل مع خطة 4 أسابيع</a>` : ''}
    <div class="pages">${imgs}</div></div>`;
  },

  async recipe(q, id) {
    const r = C.recipes.find((x) => x.id === id);
    if (!r) return notFound();
    const m = (v, l) => `<div><b>${v == null ? '—' : nf.format(v)}</b><small>${l}</small></div>`;
    return `${back('#/', 'الرئيسية')}<h1>${r.emoji} ${esc(r.title)}</h1>
    <div class="macros">${m(r.protein, 'بروتين غ')}${m(r.carbs, 'كارب غ')}${m(r.fat, 'دهون غ')}${m(r.kcal, 'سعرة')}</div>
    <ul class="ing">${r.items.map(([n, p]) => `<li><span>${esc(n)}</span><span>${p ? p + ' غ' : ''}</span></li>`).join('')}</ul>
    <p class="muted" style="font-size:13px;margin-top:10px">القيم تقريبية. زيت القلي مو محسوب.</p>
    <div class="actions">${saveBtn(r.id)}<a class="btn ghost" href="#/post/${r.post}">📸 شوف الصور</a></div>`;
  },

  async gifts() {
    return `<h1 style="margin-top:8px">الهدايا 🎁</h1>
    <p class="muted">جداول وبرامج تقدر تحفظها بجوالك. ${member ? 'كلها مفتوحة لك.' : 'تنفتح لك كلها لما تسجّل ببلاش.'}</p>
    ${member ? '' : `<a class="btn" href="#/join" style="margin-top:14px">سجّل وافتح كل الهدايا ⭐</a>`}
    <div class="list" style="margin-top:14px">${C.gifts.map(giftItem).join('')}</div>`;
  },

  async gift(q, id) {
    const g = C.gifts.find((x) => x.id === id);
    if (!g) return notFound();
    if (!member) {
      return `${back('#/gifts', 'الهدايا')}<h1>${g.emoji} ${esc(g.title)}</h1>
      <div class="pages"><img src="/gifts/img/${g.id}-1.jpg" alt="" style="filter:blur(10px);max-height:300px;object-fit:cover" width="810" height="1440"></div>
      <div class="card" style="margin-top:-60px;position:relative;text-align:center"><h2>🔒 للأعضاء بس</h2><p class="muted" style="margin:6px 0 14px">التسجيل ببلاش وياخذ دقيقة، وبعدها كل الهدايا مفتوحة.</p><a class="btn" href="#/join?next=${encodeURIComponent('/gift/' + g.id)}">سجّل ببلاش</a><a class="btn ghost" href="#/login?next=${encodeURIComponent('/gift/' + g.id)}" style="margin-top:8px">عندي عضوية، سجّل دخولي</a></div>`;
    }
    const imgs = Array.from({ length: g.pages }, (_, i) => `<img src="/gifts/img/${g.id}-${i + 1}.jpg" alt="${esc(g.title)}، صفحة ${i + 1}" width="810" height="1440" ${i ? 'loading="lazy"' : ''}>`).join('');
    return `${back('#/gifts', 'الهدايا')}<h1>${g.emoji} ${esc(g.title)}</h1>
    <p class="muted" style="margin-top:6px">اضغط مطولاً على الصورة واختر «حفظ الصورة»، أو نزّل الـ PDF.</p>
    <div class="actions"><a class="btn" href="/gifts/pdf/${g.id}.pdf" download>⬇️ تحميل PDF</a></div>
    <div class="pages">${imgs}</div>`;
  },

  async timer() {
    return WFTimer.view();
  },

  async log() {
    return `<h1 style="margin-top:8px">سجّل ❤️</h1>
    ${member ? hrSection() : `<div class="card hz"><h2>🔒 نطاقات النبض للأعضاء</h2>
      <p class="muted">احسب نطاقات نبضك من عمرك، وشوفها بالمؤقت وأنت تجري: العتبة، الانترفال القوي، والراحة.</p>
      <a class="btn" href="#/join?next=${encodeURIComponent('/log')}">سجّل ببلاش وافتحها ⭐</a>
      <a class="btn ghost" href="#/login?next=${encodeURIComponent('/log')}">عندي عضوية، سجّل دخولي</a></div>`}
    <div class="card soon" style="margin-top:16px"><div class="emo">📝</div><h2>سجّل أكلك وتمرينك</h2>
    <p class="muted" style="margin-top:6px">قاعد نبنيه الحين. أول 1000 عضو ياخذونه ببلاش لسنة كاملة.</p>
    <ul><li>🍳 سجّل وجباتك وشوف السعرات والبروتين</li><li>🏃 سجّل الجري والمشي والحديد</li><li>🎯 هدف بروتين محسوب على وزنك</li><li>🔥 تحدي الشتاء: 7,000 خطوة باليوم</li></ul>
    ${member ? `<p style="margin-top:16px;font-weight:800">أنت مسجّل ✅ بنبلغك على إيميلك أول ما ينزل.</p>` : `<a class="btn" href="#/join" style="margin-top:16px">احجز مقعدك المجاني ⭐</a>`}</div>`;
  },

  async me() {
    const items = [...C.tips, ...C.posts, ...C.recipes].filter((x) => saved.has(x.id));
    const link = (x) => x.q ? tipCard(x) : x.items ? recipeItem(x) : `<a class="card item c-${x.cat}" href="#/post/${x.id}"><img src="/posts/${x.id}-1.jpg" alt="" loading="lazy"><h3>${esc(x.title)}</h3><span>←</span></a>`;
    return `<h1 style="margin-top:8px">حسابي</h1>
    <div style="margin-top:14px">${member ? memberCard() : `<div class="hero" style="margin:0"><h2>ما سجّلت للحين</h2><p>سجّل ببلاش وخذ مقعد من أول 1000.</p>${seatsBlock()}<a class="btn" href="#/join">احجز مقعدك ⭐</a><a class="btn ghost" href="#/login" style="margin-top:8px">عندي عضوية، سجّل دخولي</a></div>`}</div>
    <section class="sec"><div class="sec-h"><h2>🔖 محفوظاتك</h2></div>${items.length ? `<div class="list">${items.map(link).join('')}</div>` : `<p class="muted">اضغط «احفظ» على أي نصيحة أو وصفة وتلقاها هنا.</p>`}</section>
    <section class="sec"><button class="btn ghost" data-install>📲 ثبّت التطبيق على جوالك</button></section>
    ${member ? `<section class="sec"><button class="btn ghost" data-logout>تسجيل خروج من هالجهاز</button></section>` : ''}
    <p class="foot"><a href="/privacy.html">الخصوصية</a> · <a dir="ltr" href="https://www.tiktok.com/@walidfactory">@walidfactory</a></p>`;
  },

  async login(q) {
    if (member) { location.hash = '#' + (q.get('next') || '/me'); return ''; }
    const next = q.get('next') || '';
    return `${back('#/', 'الرئيسية')}<h1>تسجيل الدخول</h1>
    <p class="muted" style="margin-top:6px">عندك عضوية؟ اكتب الإيميل اللي سجّلت فيه وترجع لك عضويتك ونطاقات نبضك وبرنامجك الخاص.</p>
    <form id="login" novalidate>
      <label>إيميلك<input name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" required></label>
      <p class="err" id="err" role="alert"></p>
      <button class="btn" type="submit">دخول</button>
    </form>
    <p class="muted" style="margin-top:16px;text-align:center">ما عندك عضوية؟ <a href="#/join${next ? `?next=${encodeURIComponent(next)}` : ''}">سجّل ببلاش ⭐</a></p>`;
  },

  async join(q) {
    if (member) { location.hash = '#/me'; return ''; }
    await (seats ? Promise.resolve() : loadSeats());
    const full = seats && seats.left === 0;
    return `${back('#/', 'الرئيسية')}<h1>${full ? 'سجّل بقائمة الانتظار' : 'احجز مقعدك <span class="mark">المجاني</span>'}</h1>
    <p class="muted" style="margin-top:6px">${full ? 'المقاعد المجانية خلصت، بس سجّل وبنبلغك أول.' : 'أول 1000 عضو: كل الهدايا الحين، وسجل الأكل والتمرين أول ما ينزل، ببلاش لسنة كاملة.'}</p>
    ${seatsBlock()}
    <a class="card login-hint" href="#/login${q.get('next') ? `?next=${encodeURIComponent(q.get('next'))}` : ''}">👋 سجّلت قبل؟ <b>سجّل دخولك بالإيميل</b> ←</a>
    <form id="join" novalidate>
      <label>اسمك<input name="name" autocomplete="given-name" maxlength="60" required></label>
      <label>إيميلك<input name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" required></label>
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:800;font-size:14px;margin-bottom:6px">وش هدفك؟</legend>
        <div class="goals">${Object.entries(GOALS).map(([k, [e, l]], i) => `<label><input type="radio" name="goal" value="${k}" ${i === 0 ? 'checked' : ''}><span><em>${e}</em>${l}</span></label>`).join('')}</div>
      </fieldset>
      <label>بلدك (اختياري)<input name="country" autocomplete="country-name" maxlength="40"></label>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="check"><input type="checkbox" name="consent" required><span>أوافق إن وليد يحفظ اسمي وإيميلي ويراسلني عن التطبيق. أقدر ألغي بأي وقت. <a href="/privacy.html">الخصوصية</a></span></label>
      <p class="err" id="err" role="alert"></p>
      <button class="btn" type="submit">${full ? 'سجّلني بالانتظار' : 'احجز مقعدي ⭐'}</button>
    </form>`;
  },
};

/* ---------- member settings on the server ---------- */
// Heart-rate zones and the own workout are kept with the membership, so they
// come back when the member logs in on another phone.
function applyPrefs(p) {
  if (!p) return;
  if (p.hr) store.set('hr', p.hr);
  if (p.custom && window.WFTimer) WFTimer.setCustom(p.custom);
}
let syncT = null;
function syncPrefs() {
  if (!member || !member.email) return;
  clearTimeout(syncT);
  syncT = setTimeout(() => {
    const prefs = { hr: store.get('hr', null), custom: WFTimer.customWorkout() };
    fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'prefs', email: member.email, prefs }) }).catch(() => {});
  }, 400);
}
// Ask the browser not to clear the app's data on its own.
function keepData() { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {} }
if (member) keepData();

/* ---------- heart-rate zones (members) ---------- */
const HZ = [
  ['خفيف جداً', 'إحماء وتهدئة'],
  ['هادئ', 'جري سهل وأساس اللياقة'],
  ['متوسط', 'جري ثابت'],
  ['عتبة', 'تمرين العتبة مثل 4×6 دقايق'],
  ['أقصى', 'انترفال قوي مثل 4×4 و30/30'],
];
function hrSection() {
  const hr = store.get('hr', null) || {};
  const z = WFTimer.zones(hr);
  const val = (v) => (v ? esc(String(v)) : '');
  return `<div class="card hz"><h2>نطاقات النبض</h2>
    <p class="muted">حط عمرك ونحسب لك نطاقاتك. تطلع لك بالمؤقت تحت الوقت، وبالشاشة الكبيرة وأنت تجري.</p>
    <form id="hrForm" class="hz-form" novalidate>
      <label>عمرك<input name="age" type="number" inputmode="numeric" min="10" max="90" dir="ltr" value="${val(hr.age)}" placeholder="30"></label>
      <label>أقصى نبض <small class="muted">(اختياري)</small><input name="max" type="number" inputmode="numeric" min="120" max="230" dir="ltr" value="${val(hr.max)}"></label>
      <label>نبض الراحة <small class="muted">(اختياري)</small><input name="rest" type="number" inputmode="numeric" min="30" max="100" dir="ltr" value="${val(hr.rest)}"></label>
      <p class="err" id="hrErr" role="alert"></p>
      <button class="btn" type="submit">احسب واحفظ ❤️</button>
    </form>
    ${z ? `<p style="font-weight:800">أقصى نبض: <b dir="ltr">${z.max}</b> ${z.own ? '(رقمك)' : '(محسوب من عمرك)'}${z.rest ? ` · محسوبة على نبض الراحة <b dir="ltr">${z.rest}</b>` : ''}</p>
    <div class="hz-list">${z.zones.map((r, i) => `<div class="hz-row hz-z${r.n}"><b>Z${r.n}</b><span>${HZ[i][0]}<small>${HZ[i][1]}</small></span><span class="bpm" dir="ltr">${r.lo}–${r.hi}</span></div>`).join('')}</div>
    <p class="muted" style="font-size:13px">بالمؤقت: العتبة (انترفال 5 دقايق أو أطول) على Z4، والانترفال القوي الأقصر على Z5، والإحماء والراحة والتهدئة على Z1–2.</p>
    <a class="btn ghost" href="#/timer">⏱️ روح للمؤقت</a>` : ''}
    <p class="muted" style="font-size:12px">نحسب أقصى نبض من عمرك بمعادلة تاناكا (<span dir="ltr">208 − 0.7 × age</span>). هذا تقدير. أقصى نبض حقيقي يختلف من شخص لشخص بـ ±10 نبضات أو أكثر، وأفضل شي تقيسه بنفسك. إذا عندك مشكلة بالقلب أو تاخذ دوا يأثر على النبض، استشر دكتورك قبل التمارين القوية.</p>
  </div>`;
}
function bindHr() {
  const f = $('#hrForm'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const n = (v) => (String(v).trim() === '' ? null : Math.round(Number(v)));
    const hr = { age: n(d.age), max: n(d.max), rest: n(d.rest) };
    const err = $('#hrErr');
    if (hr.age !== null && (hr.age < 10 || hr.age > 90)) { err.textContent = 'العمر لازم يكون بين 10 و90'; return; }
    if (hr.max !== null && (hr.max < 120 || hr.max > 230)) { err.textContent = 'أقصى نبض لازم يكون بين 120 و230'; return; }
    if (hr.rest !== null && (hr.rest < 30 || hr.rest > 100)) { err.textContent = 'نبض الراحة لازم يكون بين 30 و100'; return; }
    if (!WFTimer.zones(hr)) { err.textContent = 'حط عمرك أو أقصى نبض عندك'; return; }
    store.set('hr', hr);
    syncPrefs();
    toast('انحفظت نطاقاتك ✅');
    render();
  });
}

function notFound() { return `${back('#/', 'الرئيسية')}<h1>ما لقينا الصفحة 🤔</h1>`; }

/* ---------- router ---------- */
async function render() {
  const raw = location.hash.slice(1) || '/';
  const [path, qs] = raw.split('?');
  const q = new URLSearchParams(qs || '');
  const [, name = '', id] = path.split('/');
  const key = name || 'home';
  const fn = views[key] || notFound;
  if (key !== 'timer') WFTimer.unmount();
  await loadContent();
  view.innerHTML = await fn(q, id);
  if (key === 'timer') WFTimer.mount(q);
  const tab = { tip: 'tips', post: 'home', recipe: 'home', gift: 'gifts', join: 'me', login: 'me' }[key] || key;
  document.querySelectorAll('.tabs a').forEach((a) => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
  if (key === 'join') bindJoin(q);
  if (key === 'login') bindLogin(q);
  if (key === 'log') bindHr();
  // refresh the seat counter in the background
  if ((key === 'home' || key === 'me') && !member && !seats) loadSeats().then(() => { if (seats) document.querySelectorAll('.seats').forEach((el) => (el.outerHTML = seatsBlock())); });
}

function bindJoin(q) {
  const f = $('#join'); if (!f) return;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#err'); err.textContent = '';
    const d = Object.fromEntries(new FormData(f));
    d.consent = f.consent.checked;
    if (!d.name.trim()) return (err.textContent = 'اكتب اسمك');
    if (!/^\S+@\S+\.\S{2,}$/.test(d.email.trim())) return (err.textContent = 'الإيميل مو صحيح، تأكد منه');
    if (!d.consent) return (err.textContent = 'لازم توافق عشان نقدر نحفظ تسجيلك');
    const b = f.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'لحظة...';
    try {
      const r = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'server');
      member = { name: j.existing && j.name ? j.name : d.name.trim(), email: d.email.trim().toLowerCase(), goal: d.goal, memberNo: j.memberNo, freeUntil: j.freeUntil };
      store.set('member', member);
      applyPrefs(j.prefs);
      keepData();
      seats = null;
      toast(j.existing ? 'أهلاً فيك مرة ثانية 👋' : j.founding ? `مبروك! أنت العضو رقم ${j.memberNo} 🎉` : 'تم تسجيلك بالانتظار ✅');
      location.hash = '#' + (q.get('next') || '/me');
    } catch (ex) {
      err.textContent = ex.message === 'email' ? 'الإيميل مو صحيح، تأكد منه' : 'صار خطأ، جرّب مرة ثانية بعد شوي';
      b.disabled = false; b.textContent = 'جرّب مرة ثانية';
    }
  });
}

function bindLogin(q) {
  const f = $('#login'); if (!f) return;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#err'); err.textContent = '';
    const email = String(new FormData(f).get('email') || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S{2,}$/.test(email)) return (err.textContent = 'الإيميل مو صحيح، تأكد منه');
    const b = f.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'لحظة...';
    try {
      const r = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'login', email }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 404) {
        const next = q.get('next');
        err.innerHTML = `ما لقينا عضوية بهالإيميل. <a href="#/join${next ? `?next=${encodeURIComponent(next)}` : ''}">سجّل ببلاش ⭐</a>`;
        b.disabled = false; b.textContent = 'دخول';
        return;
      }
      if (!r.ok) throw new Error(j.error || 'server');
      member = { name: j.name, email, goal: j.goal, memberNo: j.memberNo, freeUntil: j.freeUntil };
      store.set('member', member);
      applyPrefs(j.prefs);
      keepData();
      toast(`أهلاً فيك من جديد يا ${j.name} 👋`);
      location.hash = '#' + (q.get('next') || '/me');
    } catch {
      err.textContent = 'صار خطأ، جرّب مرة ثانية بعد شوي';
      b.disabled = false; b.textContent = 'جرّب مرة ثانية';
    }
  });
}

/* ---------- actions ---------- */
document.addEventListener('click', async (e) => {
  const s = e.target.closest('[data-save]');
  if (s) {
    const id = s.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    store.set('saved', [...saved]);
    s.outerHTML = saveBtn(id);
    toast(saved.has(id) ? 'انحفظت بحسابي 🔖' : 'انشالت من المحفوظات');
    return;
  }
  const sh = e.target.closest('[data-share]');
  if (sh) { try { await navigator.share({ title: sh.dataset.share, text: sh.dataset.share + ' 👇', url: location.href }); } catch {} return; }
  if (e.target.closest('[data-logout]')) { member = null; store.set('member', null); render(); return; }
  if (e.target.closest('[data-install]') || e.target.closest('#installBtn')) { install(); return; }
  if (e.target.closest('[data-close]') || e.target.id === 'sheet') closeSheet();
});

/* ---------- install ---------- */
let deferred = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (!standalone) $('#installBtn').hidden = false; });
if (isIOS && !standalone) $('#installBtn').hidden = false;
async function install() {
  if (standalone) return toast('التطبيق مثبّت عندك ✅');
  if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $('#installBtn').hidden = true; return; }
  openSheet(isIOS
    ? `<h2>ثبّت التطبيق على الآيفون</h2><ol class="steps"><li>افتح الرابط بـ Safari</li><li>اضغط زر المشاركة <b>⬆️</b> تحت</li><li>اختر «إضافة إلى الشاشة الرئيسية»</li><li>اضغط «إضافة» ✅</li></ol>`
    : `<h2>ثبّت التطبيق على جوالك</h2><ol class="steps"><li>افتح الرابط بـ Chrome</li><li>اضغط النقاط الثلاث <b>⋮</b> فوق</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»</li></ol>`);
}
function openSheet(html) { $('#sheetBody').innerHTML = html; $('#sheet').hidden = false; $('.x').focus(); }
function closeSheet() { $('#sheet').hidden = true; }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

window.addEventListener('hashchange', render);
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
