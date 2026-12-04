'use strict';
/* Interval timer for treadmill runs, in Arabic and English.
   Solo: runs in the browser, works offline.
   Group: one leader, friends join with a 4-digit code (api/timer.js). Every phone
   works out the phase from the same start time on the server clock, so all of
   them beep together. Loaded before app.js, which calls WFTimer.view/mount/unmount. */
window.WFTimer = (() => {
  /* ---------- text ---------- */
  const T = {
    ar: {
      title: 'مؤقِّت الجري ⏱️', sub: 'انترفال على المشاية بروحك أو مع ربعك. كل الجوالات تصفّر بنفس اللحظة.',
      lang: 'English', mode: 'طريقة التمرين', solo: 'بروحي', group: 'مع ربعي',
      countdown: 'استعد', warmup: 'إحماء', work: 'جري', rest: 'راحة', cooldown: 'تهدئة', done: 'خلصت 🎉', ready: 'جاهز', paused: 'موقّف', waiting: 'ننتظر القائد يبدأ',
      start: '▶️ ابدأ', pause: '⏸️ وقّف', resume: '▶️ كمّل', again: '↺ من جديد', reset: 'إعادة',
      interval: 'الجولة', total: 'المدة كاملة', program: 'البرنامج', custom: '✏️ خاص', tabata: 'تاباتا', threshold: 'عتبة 4×6د', warmToggle: 'إحماء ١٠ دقايق قبل التمرين', customize: 'سوّ برنامجك',
      fWork: 'جري (ثواني)', fRest: 'راحة (ثواني)', fReps: 'كم جولة', fCool: 'تهدئة (دقايق)', saveUse: 'احفظ واستخدمه', savedHere: 'برنامجك ينحفظ على هالجوال.', lockTitle: '🔒 للأعضاء بس', lockText: 'سوّ برنامجك الخاص واحفظه. التسجيل ببلاش وياخذ دقيقة.', lockBtn: 'سجّل ببلاش ⭐', big: '⛶ شاشة كبيرة', close: 'إغلاق', next: 'بعدها', last: 'آخر مرحلة! 🏁', back15: 'رجّع 15 ثانية', fwd15: 'قدّم 15 ثانية',
      hrSetup: '❤️ حط عمرك وتشوف نطاق النبض بالمؤقت', hrOn: '❤️ نطاقات النبض شغّالة · أقصى نبض', hrEdit: 'عدّل', hrLocked: '🔒 نطاقات النبض بالمؤقت للأعضاء',
      cheers: ['عاش يا بطل! 💪', 'خلصتها! فخور فيك 🔥', 'تمرين قوي، كفو عليك 👏', 'جسمك يشكرك اليوم 🙌', 'وحش! كمّل على كذا 🚀'], doneTitle: 'عاش! خلصت التمرين 💪', doneText: 'سجّل ببلاش وسوّ برامجك الخاصة وافتح كل الهدايا.',
      resetToChange: 'اضغط «إعادة» عشان تغيّر البرنامج.', m: 'د', s: 'ث',
      create: 'سوّ جلسة وأنت القائد', or: 'أو', joinLabel: 'عندك كود من صاحبك؟', join: 'ادخل',
      code: 'كود الجلسة', share: 'أرسل', leader: 'أنت القائد 👑 تبدأ وتوقّف للكل.', follower: 'تتبع القائد. الوقت يمشي لحاله.',
      followNote: 'القائد يتحكم بالوقت. خلّ الشاشة قدامك واركض 🏃', leave: 'اطلع من الجلسة',
      synced: '✅ متصل', offline: '⚠️ ما فيه اتصال، الوقت يمشي على آخر تحديث',
      soundOn: '🔊 الصوت شغّال', muted: '🔇 صامت', enableSound: 'اضغط عشان تشغّل الصفّارة',
      iphone: 'بالآيفون شيل الوضع الصامت عشان تسمع الصفّارة. الشاشة تبقى شغّالة طول التمرين.',
      shareText: 'تعال اركض معي! كود الجلسة:', copied: 'انسخ الرابط ✅',
      badCode: 'الكود ٤ أرقام', noSession: 'ما لقينا جلسة بهالكود', expired: 'الجلسة خلصت', err: 'صار خطأ، جرّب مرة ثانية',
    },
    en: {
      title: 'Interval timer ⏱️', sub: 'Treadmill intervals alone or with friends. Every phone beeps at the same moment.',
      lang: 'عربي', mode: 'Workout mode', solo: 'Solo', group: 'With friends',
      countdown: 'Get ready', warmup: 'Warm-up', work: 'Run', rest: 'Rest', cooldown: 'Cool-down', done: 'Done 🎉', ready: 'Ready', paused: 'Paused', waiting: 'Waiting for the leader',
      start: '▶️ Start', pause: '⏸️ Pause', resume: '▶️ Resume', again: '↺ Again', reset: 'Reset',
      interval: 'Interval', total: 'Total', program: 'Workout', custom: '✏️ Custom', tabata: 'Tabata', threshold: 'Threshold 4×6m', warmToggle: '10 min warm-up first', customize: 'Make your own',
      fWork: 'Run (sec)', fRest: 'Rest (sec)', fReps: 'Intervals', fCool: 'Cool-down (min)', saveUse: 'Save and use', savedHere: 'Your workout is saved on this phone.', lockTitle: '🔒 Members only', lockText: 'Build and save your own workout. Signing up is free and takes a minute.', lockBtn: 'Sign up free ⭐', big: '⛶ Big screen', close: 'Close', next: 'Next', last: 'Last stretch! 🏁', back15: 'Back 15 seconds', fwd15: 'Forward 15 seconds',
      hrSetup: '❤️ Add your age to see heart-rate targets in the timer', hrOn: '❤️ Heart-rate targets on · max HR', hrEdit: 'edit', hrLocked: '🔒 Heart-rate targets in the timer are for members',
      cheers: ['Great job, champion! 💪', 'You crushed it! 🔥', 'Strong session, well done 👏', 'Your body thanks you today 🙌', 'Beast mode! Keep it up 🚀'], doneTitle: 'Well done! Workout finished 💪', doneText: 'Sign up free to build your own workouts and unlock all gifts.',
      resetToChange: 'Press Reset to change the workout.', m: 'm', s: 's',
      create: 'Start a session as leader', or: 'or', joinLabel: 'Got a code from a friend?', join: 'Join',
      code: 'Session code', share: 'Send', leader: 'You are the leader 👑 You start and pause for everyone.', follower: 'Following the leader. The clock runs by itself.',
      followNote: 'The leader controls the clock. Keep the screen in front of you and run 🏃', leave: 'Leave session',
      synced: '✅ In sync', offline: '⚠️ No connection, running on the last update',
      soundOn: '🔊 Sound on', muted: '🔇 Muted', enableSound: 'Tap to turn on the beeps',
      iphone: 'On iPhone, turn off silent mode to hear the beeps. The screen stays on during the workout.',
      shareText: 'Run with me! Session code:', copied: 'Link copied ✅',
      badCode: 'The code is 4 digits', noSession: 'No session with that code', expired: 'The session has ended', err: 'Something went wrong, try again',
    },
  };

  /* ---------- saved settings ---------- */
  const LS = 'wf.timer';
  const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
  const P = Object.assign({
    lang: /^ar/i.test(navigator.language || 'ar') ? 'ar' : 'en',
    preset: 'threshold',
    warm: true,       // 10 min warm-up before the first interval
    custom: { work: 120, rest: 60, reps: 6, cooldown: 300 },
    muted: false,
    group: null, // { code, token } — token only on the leader's phone
  }, read());
  // Earlier versions stored the preset as a list position.
  if (typeof P.preset === 'number') P.preset = ['1-1', '4x4', '90-60', '30-30', 'tabata', 'custom'][P.preset] || 'threshold';
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(P)); } catch {} };
  const tr = (k) => T[P.lang][k] ?? T.en[k] ?? k;
  const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Signed-up visitors (app.js keeps them in `member`) can build their own workouts.
  const isMember = () => typeof member !== 'undefined' && !!member;
  const joinLink = '#/join?next=' + encodeURIComponent('/timer');

  /* ---------- heart-rate zones (set up on the #/log page, shown in the timer) ---------- */
  // Max HR is the member's own number, or 208 − 0.7 × age (Tanaka). With a resting
  // HR, zones are worked out on the heart-rate reserve (Karvonen).
  function zonesFor(hr) {
    if (!hr) return null;
    const age = Number(hr.age) || 0, given = Number(hr.max) || 0, rest = Number(hr.rest) || 0;
    const own = given >= 120 && given <= 230;
    const max = own ? Math.round(given) : age >= 10 && age <= 90 ? Math.round(208 - 0.7 * age) : 0;
    if (!max) return null;
    const useRest = rest >= 30 && rest <= 100 && rest < max - 40;
    const at = (pct) => Math.round(useRest ? rest + pct * (max - rest) : pct * max);
    const cuts = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
    return { max, rest: useRest ? rest : null, own, at, zones: [1, 2, 3, 4, 5].map((n) => ({ n, lo: at(cuts[n - 1]), hi: at(cuts[n]) })) };
  }
  const readHr = () => { try { return JSON.parse(localStorage.getItem('wf.hr')); } catch { return null; } };
  let hrZ = null;
  const loadHr = () => { hrZ = isMember() ? zonesFor(readHr()) : null; };
  // Target for the phase: long work intervals (5 min or more, like threshold 4 × 6) in Z4,
  // shorter hard ones (4 × 4, 30/30, Tabata) in Z5, everything easy in Z1–2.
  function hrText(pi) {
    if (!hrZ) return '';
    const z = hrZ;
    if (pi.ph === 'warmup' || pi.ph === 'cooldown') return `❤️ ${z.at(0.5)}–${z.at(0.7)} · Z1–2`;
    if (pi.ph === 'rest') return `❤️ < ${z.at(0.7)} · Z1–2`;
    if (pi.ph === 'work') return S.program.work >= 300 ? `❤️ ${z.at(0.85)}–${z.at(0.9)} · Z4` : `❤️ ${z.at(0.9)}+ · Z5`;
    return '';
  }
  const say = (msg) => (typeof toast === 'function' ? toast(msg) : alert(msg));

  /* ---------- workouts ---------- */
  // Built-in workouts. Warm-up is added from the 10-minute switch.
  const PRESETS = {
    threshold: { work: 360, rest: 120, reps: 4, cooldown: 300, name: 'threshold' },
    '1-1': { work: 60, rest: 60, reps: 10, cooldown: 300 },
    '4x4': { work: 240, rest: 180, reps: 4, cooldown: 300 },
    '90-60': { work: 90, rest: 60, reps: 8, cooldown: 300 },
    '30-30': { work: 30, rest: 30, reps: 15, cooldown: 300 },
    tabata: { work: 20, rest: 10, reps: 8, cooldown: 180, name: 'tabata' },
  };
  const CUSTOM = 'custom';
  const LEAD = 10; // seconds of "get ready" before every start
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
  const clean = (p = {}) => ({
    warmup: clamp(p.warmup, 0, 1800), work: clamp(p.work, 5, 3600), rest: clamp(p.rest, 0, 3600),
    reps: clamp(p.reps, 1, 99), cooldown: clamp(p.cooldown, 0, 1800),
  });
  const progOf = (k) => clean({ ...(k === CUSTOM ? P.custom : PRESETS[k] || PRESETS.threshold), warmup: P.warm ? 600 : 0 });
  const same = (a, b) => JSON.stringify(clean(a)) === JSON.stringify(clean(b));
  const totalSec = (p) => LEAD + p.warmup + p.reps * p.work + (p.reps - 1) * p.rest + p.cooldown;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const dur = (s) => (s % 60 === 0 ? `${s / 60}${tr('m')}` : `${s}${tr('s')}`);
  const label = (p) => (p.name ? tr(p.name) : `${dur(p.work)}/${dur(p.rest)} × ${p.reps}`);

  // The phase is worked out from elapsed time only, so every phone shows the same.
  function phaseAt(p, t) {
    const lead = LEAD * 1000;
    if (t < lead) return { ph: 'countdown', rep: 0, left: lead - t, len: lead };
    t -= lead;
    const w = p.warmup * 1000;
    if (t < w) return { ph: 'warmup', rep: 0, left: w - t, len: w };
    t -= w;
    const wk = p.work * 1000, rs = p.rest * 1000;
    for (let r = 1; r <= p.reps; r++) {
      if (t < wk) return { ph: 'work', rep: r, left: wk - t, len: wk };
      t -= wk;
      if (r < p.reps) { // no rest after the last interval
        if (t < rs) return { ph: 'rest', rep: r, left: rs - t, len: rs };
        t -= rs;
      }
    }
    const c = p.cooldown * 1000;
    if (t < c) return { ph: 'cooldown', rep: p.reps, left: c - t, len: c };
    return { ph: 'done', rep: p.reps, left: 0, len: 0 };
  }

  /* ---------- state ---------- */
  const fresh = () => {
    // app.js loads after this file, so `member` is only known once the page runs.
    if (P.preset === CUSTOM && typeof member !== 'undefined' && !member) P.preset = 'threshold';
    return { state: 'idle', startedAt: 0, pausedMs: 0, program: progOf(P.preset) };
  };
  let S = fresh();
  let role = null;          // null = solo, 'leader' or 'follower'
  let mode = P.group ? 'group' : 'solo';
  let offset = 0, bestRtt = Infinity, lastSync = 0;
  let mounted = false, tickT = null, pollT = null;
  const now = () => Date.now() + (role ? offset : 0);
  const elapsed = () => (S.state === 'running' ? Math.max(0, now() - S.startedAt) : S.state === 'paused' ? S.pausedMs : 0);

  /* ---------- sound, vibration, screen ---------- */
  let ac = null;
  function unlock() {
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch {}
  }
  function beep(ms, hz = 880) {
    if (navigator.vibrate) { try { navigator.vibrate(Math.min(ms, 600)); } catch {} }
    if (P.muted || !ac || ac.state !== 'running') return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime, d = ms / 1000;
    o.type = 'square'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01);
    g.gain.setValueAtTime(0.35, t0 + Math.max(0.02, d - 0.03));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(ac.destination);
    o.start(t0); o.stop(t0 + d + 0.02);
  }
  let lastKey = null, lastSec = -1, lastState = 'idle';
  function beeps(pi) {
    const key = S.state === 'idle' ? null : pi.ph + pi.rep;
    const sec = Math.ceil(pi.left / 1000);
    if (lastState === 'idle' && S.state === 'running') beep(300, 660);              // start
    else if (S.state === 'running') {
      if (lastKey !== null && key !== lastKey) beep(pi.ph === 'done' ? 1200 : 600, pi.ph === 'work' ? 990 : 660); // new phase
      else if (key === lastKey && sec !== lastSec && sec >= 1 && sec <= 3 && pi.len >= 6000) beep(120);    // 3-2-1
    }
    lastKey = key; lastSec = sec; lastState = S.state;
  }
  function resetBeeps() {
    const pi = phaseAt(S.program, elapsed());
    lastKey = S.state === 'idle' ? null : pi.ph + pi.rep;
    lastSec = Math.ceil(pi.left / 1000);
    lastState = S.state;
  }
  let wl = null, wantWake = false;
  async function wake(on) {
    try {
      if (on && !wl && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        wl = await navigator.wakeLock.request('screen');
        wl.addEventListener('release', () => { wl = null; });
      } else if (!on && wl) { const w = wl; wl = null; await w.release(); }
    } catch {}
  }

  /* ---------- server ---------- */
  async function api(payload) {
    const t0 = Date.now();
    const r = await fetch(payload ? '/api/timer' : `/api/timer?code=${encodeURIComponent(P.group.code)}`,
      payload ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) } : { cache: 'no-store' });
    const t1 = Date.now();
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const er = new Error(j.error || 'server'); er.status = r.status; throw er; }
    // Line up with the server clock, trusting the fastest round trip seen lately.
    const rtt = t1 - t0;
    bestRtt += 10;
    if (j.serverNow && rtt <= bestRtt) { bestRtt = rtt; offset = j.serverNow - (t0 + rtt / 2); }
    lastSync = Date.now();
    return j;
  }
  function applyState(j) {
    const next = { state: j.state, startedAt: Number(j.startedAt) || 0, pausedMs: Number(j.pausedMs) || 0, program: clean(j.program) };
    const changed = next.state !== S.state || next.startedAt !== S.startedAt || next.pausedMs !== S.pausedMs || !same(next.program, S.program);
    S = next;
    if (changed) renderPanel();
  }
  const leaderBody = (action, extra) => ({ action, code: P.group.code, token: P.group.token, ...extra });

  async function poll() {
    if (!P.group || !role || document.visibilityState !== 'visible') return;
    try { applyState(await api()); } catch (er) { if (er.status === 404) { say(tr('expired')); leaveGroup(); } }
  }
  function startPolling() { stopPolling(); pollT = setInterval(poll, 2000); }
  function stopPolling() { clearInterval(pollT); pollT = null; }

  async function createGroup(btn) {
    unlock();
    if (btn) btn.disabled = true;
    try {
      const j = await api({ action: 'create', program: S.program });
      P.group = { code: j.code, token: j.token }; save();
      role = 'leader'; mode = 'group';
      S = { ...S, state: 'idle' }; applyState(j); renderPanel(); startPolling();
    } catch { say(tr('err')); if (btn) btn.disabled = false; }
  }
  async function joinGroup(raw, fromTap) {
    if (fromTap) unlock();
    const code = String(raw ?? '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) return say(tr('badCode'));
    const prev = P.group;
    P.group = { code, token: prev && prev.code === code ? prev.token : null };
    try {
      const j = await api();
      role = P.group.token ? 'leader' : 'follower'; mode = 'group'; save();
      applyState(j); resetBeeps(); renderPanel(); startPolling();
    } catch (er) {
      P.group = prev; role = prev ? role : null;
      say(er.status === 404 ? tr('noSession') : tr('err'));
      renderPanel();
    }
  }
  function leaveGroup() {
    stopPolling();
    P.group = null; save();
    role = null; offset = 0; bestRtt = Infinity;
    S = fresh(); resetBeeps();
    if (/[?&]join=/.test(location.hash)) history.replaceState(null, '', '#/timer');
    renderPanel();
  }
  async function shareCode() {
    const url = `${location.origin}/#/timer?join=${P.group.code}`;
    const text = `${tr('shareText')} ${P.group.code}`;
    if (navigator.share) { try { await navigator.share({ title: tr('title'), text, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); say(tr('copied')); } catch { say(url); }
  }

  /* ---------- controls ---------- */
  async function control(action) {
    unlock();
    if (role === 'follower') return;
    const t = now(), el = elapsed();
    if (action === 'toggle') {
      if (S.state === 'running') action = phaseAt(S.program, el).ph === 'done' ? 'reset' : 'pause';
      else action = 'start';
    }
    if (action === 'start') S = { ...S, state: 'running', startedAt: t - el };
    else if (action === 'pause') S = { ...S, state: 'paused', pausedMs: el };
    else if (action === 'reset') S = { ...S, state: 'idle', startedAt: 0, pausedMs: 0 };
    renderPanel();
    if (role === 'leader') {
      try { applyState(await api(leaderBody(action))); } catch { say(tr('err')); poll(); }
    }
  }
  // Jump 15 s forward or back while running or paused (leader or solo).
  async function seek(d) {
    unlock();
    if (role === 'follower' || S.state === 'idle') return;
    const el = Math.min(totalSec(S.program) * 1000, Math.max(0, elapsed() + d));
    S = S.state === 'running' ? { ...S, startedAt: now() - el } : { ...S, pausedMs: el };
    resetBeeps(); tick();
    if (role === 'leader') {
      try { applyState(await api(leaderBody('seek', { deltaMs: d }))); resetBeeps(); } catch { say(tr('err')); poll(); }
    }
  }

  // Big screen: the clock fills the whole screen, portrait or landscape.
  let big = false;
  function setBig(on) {
    big = on;
    document.body.classList.toggle('tm-noscroll', on);
    try {
      if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch {}
    renderPanel();
  }

  async function setProgram(k, custom) {
    if (role === 'follower' || S.state !== 'idle') return;
    if (k === CUSTOM && !isMember()) { location.hash = joinLink; return; }
    P.preset = k;
    if (custom) { const c = clean(custom); P.custom = { work: c.work, rest: c.rest, reps: c.reps, cooldown: c.cooldown }; }
    save();
    if (custom && typeof syncPrefs === 'function') syncPrefs(); // keep it on the member's account
    S = { ...S, program: progOf(k) };
    renderPanel();
    if (role === 'leader') {
      try { applyState(await api(leaderBody('program', { program: S.program }))); } catch { say(tr('err')); poll(); }
    }
  }

  /* ---------- drawing ---------- */
  const $ = (s) => document.querySelector(s);
  const set = (sel, txt) => { const el = $(sel); if (el && el.textContent !== txt) el.textContent = txt; };

  function renderPanel() {
    const root = document.getElementById('tm');
    if (!root || !mounted) return;
    root.dir = P.lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = P.lang;
    const idle = S.state === 'idle', follower = role === 'follower';
    const c = clean(P.custom);
    const chips = [...Object.entries(PRESETS).map(([k, p]) => [k, label(p)]), [CUSTOM, tr('custom') + (isMember() ? '' : ' 🔒')]].map(([k, l]) =>
      `<button class="chip" data-tm="preset" data-v="${k}" aria-pressed="${P.preset === k && same(progOf(k), S.program)}" ${idle ? '' : 'disabled'}><span dir="auto">${e(l)}</span></button>`).join('');

    root.innerHTML = `
    <div class="tm-head"><h1>${tr('title')}</h1><button class="chip" data-tm="lang" lang="${P.lang === 'ar' ? 'en' : 'ar'}">${tr('lang')}</button></div>
    <p class="muted">${tr('sub')}</p>
    ${role ? '' : `<div class="chips" role="group" aria-label="${tr('mode')}">
      <button class="chip" data-tm="mode" data-v="solo" aria-pressed="${mode === 'solo'}">🏃 ${tr('solo')}</button>
      <button class="chip" data-tm="mode" data-v="group" aria-pressed="${mode === 'group'}">👥 ${tr('group')}</button></div>`}
    ${!role && mode === 'group' ? `<div class="card tm-setup">
      <button class="btn" data-tm="create">👑 ${tr('create')}</button>
      <p class="muted tm-or">${tr('or')}</p>
      <form id="tmJoin" class="tm-join" novalidate><label>${tr('joinLabel')}<input name="code" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" dir="ltr" placeholder="1234"></label><button class="btn ghost" type="submit">${tr('join')}</button></form>
    </div>` : ''}
    ${role ? `<div class="card tm-session">
      <div class="tm-session-top"><div><small class="muted">${tr('code')}</small><div class="tm-code" dir="ltr">${e(P.group.code)}</div></div>
      <button class="chip" data-tm="share">📤 ${tr('share')}</button></div>
      <p class="tm-role">${follower ? tr('follower') : tr('leader')}</p>
      <p class="tm-sync muted" id="tmSync"></p>
      <button class="tm-link" data-tm="leave">${tr('leave')}</button>
    </div>` : ''}
    <div class="tm-face p-ready" data-face="tm-face">
      <div class="tm-phase" data-f="phase"></div>
      <div class="tm-time" data-f="time" dir="ltr">0:00</div>
      <div class="tm-hr" data-f="hr" dir="ltr"></div>
      <div class="tm-rep" data-f="rep"></div>
      <div class="tm-bar"><i data-f="bar"></i></div>
    </div>
    <div class="card tm-lock" id="tmDone" hidden><h3>${tr('doneTitle')}</h3><p class="muted">${tr('doneText')}</p><a class="btn" href="${joinLink}">${tr('lockBtn')}</a></div>
    ${follower ? `<p class="tm-note">${tr('followNote')}</p>` : `<div class="tm-ctrl" dir="ltr">
      <button class="btn ghost" data-tm="back" aria-label="${tr('back15')}" ${idle ? 'disabled' : ''}>−15</button>
      <button class="btn" data-tm="toggle" data-f="toggle">${tr('start')}</button>
      <button class="btn ghost" data-tm="fwd" aria-label="${tr('fwd15')}" ${idle ? 'disabled' : ''}>+15</button></div>`}
    <div class="tm-ctrl2${follower ? ' one' : ''}">
      ${follower ? '' : `<button class="btn ghost" data-tm="reset" ${idle ? 'disabled' : ''}>${tr('reset')}</button>`}
      <button class="btn ghost" data-tm="big">${tr('big')}</button></div>
    <div class="tm-sound">
      <button class="chip" data-tm="mute" aria-pressed="${!P.muted}">${P.muted ? tr('muted') : tr('soundOn')}</button>
      <button class="chip tm-unlock" id="tmUnlock" data-tm="sound" hidden>🔊 ${tr('enableSound')}</button>
    </div>
    <p class="muted tm-hint">${tr('iphone')}</p>
    <p class="tm-hint tm-hrlink">${!isMember() ? `<a href="#/join?next=${encodeURIComponent('/log')}">${tr('hrLocked')}</a>` : hrZ ? `${tr('hrOn')} <b dir="ltr">${hrZ.max}</b> · <a href="#/log">${tr('hrEdit')}</a>` : `<a href="#/log">${tr('hrSetup')}</a>`}</p>
    ${follower ? `<p class="tm-hint"><b>${tr('program')}:</b> <span dir="ltr">${e(label(S.program))}</span> · ${tr('total')} <b dir="ltr">${mmss(totalSec(S.program))}</b></p>` : `<section class="sec">
      <div class="sec-h"><h2>${tr('program')}</h2><span class="muted">${tr('total')} <b dir="ltr">${mmss(totalSec(S.program))}</b></span></div>
      <label class="check tm-warm"><input type="checkbox" id="tmWarm" ${P.warm ? 'checked' : ''} ${idle ? '' : 'disabled'}><span>🔥 ${tr('warmToggle')}</span></label>
      <div class="chips">${chips}</div>
      ${idle ? '' : `<p class="muted tm-hint">${tr('resetToChange')}</p>`}
      ${isMember() ? `<details class="card tm-custom" ${P.preset === CUSTOM ? 'open' : ''}><summary>${tr('customize')}</summary>
        <form id="tmCustom" novalidate><div class="tm-grid">
          <label>${tr('fWork')}<input name="wk" type="number" inputmode="numeric" min="5" max="3600" value="${c.work}" dir="ltr"></label>
          <label>${tr('fRest')}<input name="rs" type="number" inputmode="numeric" min="0" max="3600" value="${c.rest}" dir="ltr"></label>
          <label>${tr('fReps')}<input name="rp" type="number" inputmode="numeric" min="1" max="99" value="${c.reps}" dir="ltr"></label>
          <label>${tr('fCool')}<input name="cd" type="number" inputmode="numeric" min="0" max="30" value="${Math.round(c.cooldown / 60)}" dir="ltr"></label>
        </div><button class="btn" type="submit" ${idle ? '' : 'disabled'}>${tr('saveUse')}</button>
        <p class="muted tm-hint">${tr('savedHere')}</p></form>
      </details>` : `<div class="card tm-lock"><h3>${tr('lockTitle')}</h3><p class="muted">${tr('lockText')}</p><a class="btn" href="${joinLink}">${tr('lockBtn')}</a></div>`}</section>`}
    ${big ? `<div class="tm-big p-ready" data-face="tm-big" role="dialog" aria-modal="true" aria-label="${tr('big')}">
      <div class="tm-big-top"><span class="tm-big-phase" data-f="phase"></span><span class="tm-big-rep" data-f="rep" dir="ltr"></span>
        <button class="tm-big-x" data-tm="big" aria-label="${tr('close')}">✕</button></div>
      <div class="tm-big-time" data-f="time" dir="ltr">0:00</div>
      <div class="tm-big-hr" data-f="hr" dir="ltr"></div>
      <div class="tm-big-next" data-f="next"></div>
      <div class="tm-bar"><i data-f="bar"></i></div>
      ${follower ? '' : `<div class="tm-big-ctrl" dir="ltr">
        <button data-tm="back" aria-label="${tr('back15')}" ${idle ? 'disabled' : ''}>−15</button>
        <button class="main" data-tm="toggle" data-f="toggle">${tr('start')}</button>
        <button data-tm="fwd" aria-label="${tr('fwd15')}" ${idle ? 'disabled' : ''}>+15</button></div>`}
    </div>` : ''}`;
    tick();
  }

  function tick() {
    if (!mounted) return;
    const el = elapsed(), pi = phaseAt(S.program, el);
    beeps(pi);
    const w = S.state === 'running' && pi.ph !== 'done';
    if (w !== wantWake) { wantWake = w; wake(w); }
    const faces = document.querySelectorAll('#tm [data-face]');
    if (!faces.length) return;
    const idle = S.state === 'idle', done = !idle && pi.ph === 'done';
    const ph = idle ? 'ready' : pi.ph;
    const cheers = tr('cheers');
    let next = '';
    if (!idle && !done) {
      const nx = phaseAt(S.program, el + pi.left + 1);
      next = nx.ph === 'done' ? tr('last') : `${tr('next')}: ${tr(nx.ph)} ${mmss(Math.round(nx.len / 1000))}`;
    }
    const txt = {
      phase: idle ? (role === 'follower' ? tr('waiting') : tr('ready')) : S.state === 'paused' && !done ? tr('paused') : tr(ph),
      time: mmss(idle ? totalSec(S.program) : done ? 0 : Math.ceil(pi.left / 1000)),
      rep: idle ? tr('total') : done ? cheers[S.startedAt % cheers.length] : pi.ph === 'work' || pi.ph === 'rest' ? `${tr('interval')} ${pi.rep}/${S.program.reps}` : '',
      next: done ? cheers[S.startedAt % cheers.length] : next,
      hr: idle || done ? '' : hrText(pi),
      toggle: S.state === 'running' ? (done ? tr('again') : tr('pause')) : S.state === 'paused' ? tr('resume') : tr('start'),
    };
    // On the big screen the cheer sits under the clock, so the top line stays empty.
    document.querySelectorAll('#tm [data-f]').forEach((n) => {
      const k = n.dataset.f;
      if (k === 'bar') return;
      const v = k === 'rep' && done && n.closest('.tm-big') ? '' : txt[k] ?? '';
      if (n.textContent !== v) n.textContent = v;
      if (k === 'time' && n.style.getPropertyValue('--n') !== String(v.length)) n.style.setProperty('--n', v.length); // big screen sizes the digits to fit
    });
    const pct = idle ? 0 : done ? 100 : Math.min(100, (1 - pi.left / pi.len) * 100);
    document.querySelectorAll('#tm [data-f=bar]').forEach((b) => { b.style.width = pct.toFixed(1) + '%'; });
    const flash = S.state === 'running' && !done && pi.left < 3000 && pi.len >= 6000;
    faces.forEach((f) => {
      const cls = `${f.dataset.face} p-${ph}${flash ? ' flash' : ''}${S.state === 'paused' && !done ? ' paused' : ''}`;
      if (f.className !== cls) f.className = cls;
    });
    if (role) set('#tmSync', Date.now() - lastSync > 6000 ? tr('offline') : tr('synced'));
    const dn = $('#tmDone');
    if (dn) dn.hidden = !(done && !isMember());
    const un = $('#tmUnlock');
    if (un) un.hidden = !(role === 'follower' && !P.muted && !(ac && ac.state === 'running'));
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tm]');
    if (!b || !mounted) return;
    const a = b.dataset.tm;
    if (a === 'toggle' || a === 'reset') control(a);
    else if (a === 'back') seek(-15000);
    else if (a === 'fwd') seek(15000);
    else if (a === 'big') setBig(!big);
    else if (a === 'lang') { P.lang = P.lang === 'ar' ? 'en' : 'ar'; save(); renderPanel(); }
    else if (a === 'mute') { P.muted = !P.muted; save(); unlock(); renderPanel(); }
    else if (a === 'sound') { unlock(); setTimeout(() => beep(150), 50); }
    else if (a === 'mode') { mode = b.dataset.v; renderPanel(); }
    else if (a === 'preset') setProgram(b.dataset.v);
    else if (a === 'create') createGroup(b);
    else if (a === 'leave') leaveGroup();
    else if (a === 'share') shareCode();
  });
  document.addEventListener('submit', (ev) => {
    if (!mounted) return;
    const f = ev.target;
    if (f.id === 'tmJoin') { ev.preventDefault(); joinGroup(new FormData(f).get('code'), true); }
    if (f.id === 'tmCustom') {
      ev.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      setProgram(CUSTOM, { work: d.wk, rest: d.rs, reps: d.rp, cooldown: d.cd * 60 });
    }
  });
  document.addEventListener('change', (ev) => {
    if (!mounted || ev.target.id !== 'tmWarm') return;
    P.warm = ev.target.checked; save();
    setProgram(P.preset);
  });
  document.addEventListener('keydown', (ev) => { if (mounted && big && ev.key === 'Escape') setBig(false); });
  document.addEventListener('visibilitychange', () => {
    if (!mounted || document.visibilityState !== 'visible') return;
    poll();
    if (wantWake) wake(true);
  });

  /* ---------- page hooks for app.js ---------- */
  return {
    view: () => '<div class="tm" id="tm"></div>',
    zones: zonesFor, // used by the heart-rate page in app.js
    customWorkout: () => clean(P.custom),
    // A member who logs in on a new phone gets their own workout back.
    setCustom(c) {
      if (!c) return;
      const x = clean(c);
      P.custom = { work: x.work, rest: x.rest, reps: x.reps, cooldown: x.cooldown };
      save();
    },
    mount(q) {
      mounted = true;
      clearInterval(tickT);
      if (!role && S.state === 'idle') S = fresh();
      loadHr();
      const join = (q && q.get('join')) || '';
      if (join && (!P.group || P.group.code !== join.replace(/\D/g, ''))) {
        mode = 'group'; renderPanel(); joinGroup(join, false);
      } else if (P.group) {
        role = role || (P.group.token ? 'leader' : 'follower'); mode = 'group';
        renderPanel(); poll(); startPolling();
      } else renderPanel();
      resetBeeps();
      tickT = setInterval(tick, 100);
    },
    unmount() {
      if (!mounted) return;
      if (big) setBig(false);
      mounted = false;
      clearInterval(tickT); stopPolling();
      wantWake = false; wake(false);
    },
  };
})();
