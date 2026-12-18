/* Lingvo · Интерфейс: звуки, конфетти, маскоты, роутер, приветствие, главная с путём уроков */
'use strict';

/* ---------- Звуки ---------- */
let actx;
function sfx(kind) {
  if (DB.settings.mute) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .09], [990, .16]], no: [[240, .12], [180, .22]], done: [[523, .1], [659, .1], [784, .1], [1047, .3]], tap: [[520, .04]], combo: [[784, .07], [988, .07], [1319, .18]] }[kind];
    let t = actx.currentTime;
    seq.forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.85;
    });
  } catch { }
  if (navigator.vibrate) navigator.vibrate(kind === 'no' ? [30, 40, 30] : 15);
}

/* ---------- Конфетти ---------- */
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'), colors = sweet() ? ['#ff8fb8', '#ffc1d6', '#c9a0ff', '#ffe27a', '#ff5c93'] : ['#5b5bf0', '#ff6a3d', '#22b55e', '#ffc83d', '#c35bf0'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 13, vy: Math.random() * -13 - 2, c: colors[Math.random() * 5 | 0], r: Math.random() * 7 + 3, a: Math.random() * 6 }));
  let t = 0; (function f() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r * .5); x.restore(); }); if (++t < 120) requestAnimationFrame(f); else c.remove(); })();
}

/* ---------- Маскоты: лисёнок Лео (классика) и зайка Моти (розовый стиль) ---------- */
function mouthPath(mood, y, col) {
  return {
    happy: `<path d="M43 ${y} Q50 ${y + 7} 57 ${y}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    wow: `<ellipse cx="50" cy="${y + 3}" rx="4" ry="5" fill="${col}"/>`,
    sad: `<path d="M44 ${y + 5} Q50 ${y} 56 ${y + 5}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    talk: `<path d="M43 ${y} Q50 ${y + 11} 57 ${y} Z" fill="${col}"/><path d="M46 ${y + 4} Q50 ${y + 8} 54 ${y + 4}" fill="#ff8fa8"/>`,
  }[mood] || '';
}
function eyes(mood, y) {
  if (mood === 'happy' || mood === 'talk') return `<path d="M31 ${y} Q36 ${y - 6} 41 ${y}" stroke="#2b2233" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M59 ${y} Q64 ${y - 6} 69 ${y}" stroke="#2b2233" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const dy = mood === 'sad' ? 2 : 0;
  return `<ellipse cx="36" cy="${y + dy}" rx="5.2" ry="${mood === 'wow' ? 7 : 6.2}" fill="#2b2233"/><ellipse cx="64" cy="${y + dy}" rx="5.2" ry="${mood === 'wow' ? 7 : 6.2}" fill="#2b2233"/>
    <circle cx="38" cy="${y - 2 + dy}" r="2" fill="#fff"/><circle cx="66" cy="${y - 2 + dy}" r="2" fill="#fff"/>` +
    (mood === 'sad' ? `<path d="M29 ${y - 6} L41 ${y - 10}" stroke="#2b2233" stroke-width="2.5" stroke-linecap="round"/><path d="M71 ${y - 6} L59 ${y - 10}" stroke="#2b2233" stroke-width="2.5" stroke-linecap="round"/>` : '');
}
/* Лео: круглый лисёнок с шарфиком цвета языка */
function foxSVG(mood, scarf) {
  return `<path d="M17 47 L22 9 Q24 5 28 8 L47 29 Z" fill="#ff8a3d"/><path d="M83 47 L78 9 Q76 5 72 8 L53 29 Z" fill="#ff8a3d"/>
    <path d="M23 36 L25 15 L38 29 Z" fill="#ffd9bf"/><path d="M77 36 L75 15 L62 29 Z" fill="#ffd9bf"/>
    <ellipse cx="50" cy="56" rx="38" ry="33" fill="#ff8a3d"/>
    <path d="M14 58 Q30 60 42 70 Q50 64 58 70 Q70 60 86 58 Q84 84 50 88 Q16 84 14 58 Z" fill="#fff6ee"/>
    <path d="M50 26 Q44 36 50 44 Q56 36 50 26 Z" fill="#ffa868" opacity=".8"/>
    ${eyes(mood, 54)}
    <ellipse cx="50" cy="65" rx="4.6" ry="3.4" fill="#2b2233"/>
    ${mouthPath(mood, 71, '#2b2233')}
    <ellipse cx="25" cy="66" rx="6" ry="4" fill="#ff9aa8" opacity=".55"/><ellipse cx="75" cy="66" rx="6" ry="4" fill="#ff9aa8" opacity=".55"/>
    <path d="M26 86 Q50 96 74 86 L76 93 Q50 103 24 93 Z" fill="${scarf}"/><path d="M64 90 L70 99 L60 100 Z" fill="${scarf}"/>`;
}
/* Моти: пушистая зайка с цветочком */
function bunnySVG(mood, accent) {
  return `<g transform="rotate(-12 32 30)"><ellipse cx="32" cy="24" rx="10.5" ry="23" fill="#fff" stroke="#ffd1e1" stroke-width="2"/><ellipse cx="32" cy="27" rx="5.5" ry="16" fill="#ffc1d6"/></g>
    <g transform="rotate(28 70 32)"><ellipse cx="70" cy="26" rx="10.5" ry="21" fill="#fff" stroke="#ffd1e1" stroke-width="2"/><ellipse cx="70" cy="29" rx="5.5" ry="14" fill="#ffc1d6"/></g>
    <ellipse cx="50" cy="61" rx="37" ry="31" fill="#fff" stroke="#ffd1e1" stroke-width="2.2"/>
    <g transform="translate(70 37)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4.6" ry="6" fill="${accent}" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="#ffe27a"/></g>
    ${eyes(mood, 59)}
    <path d="M47 67 Q50 70 53 67 Q50 65 47 67 Z" fill="#ff8fb1"/>
    ${mouthPath(mood, 72, '#c2557d')}
    <ellipse cx="25" cy="70" rx="7" ry="4.5" fill="#ffb3cb" opacity=".75"/><ellipse cx="75" cy="70" rx="7" ry="4.5" fill="#ffb3cb" opacity=".75"/>`;
}

function sweet() { const p = me(); return !!p && p.style === 'sweet'; }
function mascotName() { return sweet() ? 'Моти' : 'Лео'; }
const MASCOT_ACC = { s: { en: '#ff8fb8', es: '#c9a0ff', fr: '#9aa5ff', pt: '#7fd3e0', ja: '#ffab85' }, c: { en: '#5b5bf0', es: '#ff6a3d', fr: '#1e88e5', pt: '#13a36b', ja: '#e5395b' } };
function mascot(mood = 'happy', size = 80, cls = '') {
  const lg = (me() && me().lang) || 'en';
  const inner = sweet() ? bunnySVG(mood, MASCOT_ACC.s[lg] || MASCOT_ACC.s.en) : foxSVG(mood, MASCOT_ACC.c[lg] || MASCOT_ACC.c.en);
  return `<svg class="mascot ${cls}" width="${size}" height="${size}" viewBox="0 0 100 104" aria-hidden="true">${inner}</svg>`;
}
const CHEERS = ['Отлично!', 'Супер!', 'Так держать!', 'Точно!', 'Великолепно!', 'Браво!', 'Идеально!'];
const CHEERS_S = ['Умничка! ✨', 'Чудесно! 💖', 'Ты солнышко! ☀️', 'Восторг! 🌸', 'Прелесть! 💕'];
/* Голос маскота. Для розового стиля: тёплая поддержка и нежные обращения, но в меру */
const PET = ['солнышко', 'зайка', 'милая', 'умничка', 'котёнок'];
const withPet = (t, p = 0.35) => Math.random() < p ? t.replace(/([!.?]?)(\s*[\p{Extended_Pictographic}\u200d\ufe0f]*)$/u, (m, q, e) => `, ${pick(PET)}${q || '!'}${e}`) : t;
const VOICE = {
  sweet: {
    ok: ['Да! Именно так', 'Умница, всё верно', 'Ты так хорошо справляешься', 'Красиво ответила', 'Я горжусь тобой', 'Вот это да, идеально'],
    combo: ['Ты сегодня в ударе! 🔥', 'Серия! Ничто тебя не остановит', 'Так держать, у тебя отлично получается'],
    no: ['Ничего страшного, это совсем рядом', 'Ошибки — это нормально, так мы и учимся', 'Почти получилось! Запомним вместе', 'Не переживай, в следующий раз точно получится', 'Ты молодец, что пробуешь'],
    skip: ['Хорошо, вернёмся к этому позже 💕'],
  },
  classic: {
    ok: ['Отлично!', 'Точно!', 'Чисто сделано', 'Верно!', 'Так держать!'],
    combo: ['Серия! 🔥', 'Ты в ударе!'],
    no: ['Почти! Запомним', 'Ошибка — это опыт', 'Бывает. Дальше будет легче'],
    skip: ['Пропустим пока'],
  },
};
function voice(kind) { const v = VOICE[sweet() ? 'sweet' : 'classic']; const t = pick(v[kind]); return sweet() && kind !== 'skip' ? withPet(t, kind === 'no' ? 0.3 : 0.35) : t; }
function homeBanners(p) {
  let h = '';
  const sess = sessionGet();
  if (sess) h += `<a class="card task resume" onclick="A.resumeLesson()"><div class="ico">▶️</div><div class="grow"><b>Продолжить урок</b><div class="small muted">${esc(sess.title)} · задание ${sess.i + 1} из ${sess.n}</div></div></a>`;
  if (p.freezeNote) { h += `<div class="card soft-note">🧊 Вчера ты пропустила день, но заморозка сохранила серию. Осталось заморозок: ${p.freezes || 0}</div>`.replace('пропустила', sweet() ? 'пропустила' : 'пропустил'); delete p.freezeNote; save(); }
  else if (p.lostStreak && dayXP(p, todayKey()) < 10) h += `<div class="card soft-note">${sweet() ? withPet(`С возвращением! Серия в ${p.lostStreak} дн. прервалась, но это совсем не страшно. Начнём с коротких 2 минут? 🌸`, 0.7) : `С возвращением! Серия в ${p.lostStreak} дн. прервалась, ничего страшного. Начнём заново с коротких 2 минут.`}</div>`;
  const ep = examPlan(p); if (ep) h += `<a class="card task" href="#exam"><div class="ico">🎓</div><div class="grow"><b>${ep.name} через ${ep.days} ${plural(ep.days, 'день', 'дня', 'дней')}</b><div class="small muted">На этой неделе: письмо ${ep.wk.write}/${ep.need.write}, устная часть ${ep.wk.speak}/${ep.need.speak}</div></div><span>›</span></a>`;
  const st = streak(p), hr = new Date().getHours();
  if (st > 0 && dayXP(p, todayKey()) < 10 && hr >= 17) h += `<a class="card task rescue" onclick="A.rescue()"><div class="ico">🔥</div><div class="grow"><b>Серия ${st} дн. ждёт тебя сегодня</b><div class="small muted">Спаси её за 2 минуты: короткая тренировка без ИИ</div></div><span>›</span></a>`;
  const qs = quests(p), nDone = qs.filter(q => q.have >= q.need).length;
  h += `<div class="card quests"><div class="row"><b class="grow">🎯 Цель дня</b><span class="small muted">${nDone}/3${p.daily.bonus ? ' · +10 ✓' : ' · бонус +10'}</span></div>
    ${qs.map(q => `<div class="quest ${q.have >= q.need ? 'ok' : ''}"><span class="qc">${q.have >= q.need ? '✓' : ''}</span><span class="grow">${q.t}</span><span class="small muted">${q.have}/${q.need}</span></div>`).join('')}</div>`;
  return h;
}
function homeGreeting() {
  const p = me(), h = new Date().getHours(), xp = dayXP(p, todayKey()), st = streak(p);
  if (!sweet()) return xp >= p.goal ? 'Цель на сегодня выполнена. Можно ещё чуть-чуть 😉' : st > 1 ? `${st} дней подряд! Не прерывай серию` : 'Начнём? Один урок — 7 минут';
  if (xp >= p.goal) return withPet('Ты сегодня всё сделала, я тобой очень горжусь 💖', 0.6);
  if (st > 1) return withPet(`Уже ${st} дня подряд! Ты такая молодец`, 0.5);
  if (h < 12) return withPet('Доброе утро! Небольшой урок за чашкой кофе? ☕', 0.5);
  if (h >= 21) return withPet('Привет! Совсем чуть-чуть перед сном, и можно отдыхать 🌙', 0.5);
  return withPet('Привет! Я так рада тебя видеть. Позанимаемся вместе? 🌸', 0.5);
}
const OOPS = ['Почти!', 'Не совсем', 'Ошибка — это опыт', 'Запомним!'];
const pick = a => a[Math.random() * a.length | 0];

/* ---------- Каркас и роутер ---------- */
const view = { name: '', data: {} };
let lastHash = null;
function setView(html) { const app = $('#app'); app.classList.toggle('noanim', lastHash === location.hash); lastHash = location.hash; app.innerHTML = html; }
function tabs(active) {
  const items = [['home', '🏠', 'Путь'], ['cards', '🗂', 'Слова'], ['chat', '💬', 'Разговор'], ['progress', '🏆', 'Прогресс'], ['settings', '⚙️', 'Профиль']];
  $('#tabs').innerHTML = items.map(([h, i, t]) => `<a href="#${h}" class="${h === active ? 'on' : ''}"><span>${i}</span>${t}</a>`).join('');
  $('#tabs').style.display = '';
}
// Новые разделы регистрируются из своих файлов: ROUTES.имя = [функция отрисовки, вкладка снизу, полноэкранный режим]
const ROUTES = {};
function route() {
  stopSpeech(); document.getElementById('wpop')?.remove();
  const h = (location.hash || '#home').slice(1).split('/')[0];
  if (h !== 'progress') view.progSynced = false;
  for (const k of Object.keys(LANGS)) if (k !== 'en') document.body.classList.toggle(k, !!me() && me().lang === k);
  document.body.classList.toggle('sweet', sweet());
  document.body.classList.toggle('talking', h === 'talk');
  requestAnimationFrame(() => { document.documentElement.style.background = getComputedStyle(document.body).getPropertyValue('--bg'); });
  document.body.classList.toggle('immersive', ['lesson', 'review', 'placement'].includes(h) || !!(ROUTES[h] || [])[2]);
  if (!me()) { $('#tabs').style.display = 'none'; return renderWelcome(); }
  const map = { home: renderHome, cards: renderCards, review: renderReview, chat: renderChatList, talk: renderTalk, lesson: renderLesson, write: renderWrite, progress: renderProgress, settings: renderSettings, placement: renderPlacement, help: renderHelp, theory: renderTheory, words: renderWords, pron: renderPron, exam: renderExam, story: renderStory };
  for (const k in ROUTES) map[k] = ROUTES[k][0];
  tabs((ROUTES[h] || [])[1] || { review: 'cards', talk: 'chat', lesson: 'home', write: 'home', placement: 'home', help: 'settings', theory: 'home', words: 'cards', pron: 'home', exam: 'home' }[h] || h);
  (map[h] || renderHome)();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
const A = window.A = {}; // обработчики из разметки
A.rescue = () => {
  if (practiceReady()) return A.quick();
  if (L().cards.length) { location.hash = '#review'; return; }
  A.openNode(prog());
};

/* ---------- Приветствие / профиль ---------- */
function renderWelcome() {
  setView(`
    <div class="center" style="margin-top:20px">${mascot('talk', 120, 'bounce')}</div>
    <h1 class="center">Привет! Я Лео 👋</h1>
    <p class="muted center">Помогу вам заговорить на новых языках. Кто учится на этом телефоне?</p>
    <div class="profile-pick" style="margin-top:18px">
      ${PRESETS.map((p, i) => `<button onclick="A.createProfile(${i})"><span class="av">${p.avatar}</span>${esc(p.name)}<div class="small muted">${Object.entries(p.levels).map(([k, l]) => LANGS[k].short + ' ' + l).join(' · ')}</div></button>`).join('')}
    </div>
    <button class="btn ghost block" style="margin-top:14px" onclick="A.createProfile(-1)">Другой человек</button>
    ${DB.profiles.length ? `<h2>Уже есть профили</h2>${DB.profiles.map(p => `<button class="opt" onclick="A.switchProfile('${p.id}')">${p.avatar} ${esc(p.name)}</button>`).join('')}` : ''}
  `);
}
A.createProfile = i => {
  let preset = PRESETS[i];
  if (!preset) {
    const name = prompt('Как тебя зовут?'); if (!name) return;
    preset = { name, avatar: '🙂', levels: { en: 'A1', es: 'A0' } };
  }
  const p = newProfile(preset);
  DB.profiles.push(p); DB.current = p.id; save();
  location.hash = aiReady() ? '#home' : '#help'; route();
};
A.switchProfile = id => { DB.current = id; save(); location.hash = '#home'; route(); };
A.setLang = l => { if (!myLangs().includes(l)) return; me().lang = l; save(); route(); };
A.toggleLang = () => { const ls = myLangs(); A.setLang(ls[(ls.indexOf(me().lang) + 1) % ls.length]); }; // по кругу по своим языкам

function langSwitch() {
  const p = me();
  const ls = myLangs(p), short = ls.length > 2; // больше двух языков — компактно: флаг и уровень
  return `<div class="seg">${ls.map(k => `<button class="${p.lang === k ? 'on' : ''}" onclick="A.setLang('${k}')">${langInfo(k).flag} ${short ? '' : LANGS[k].name + ' · '}${p.langs[k].level}</button>`).join('')}</div>`;
}
function ring(pct, size = 26) {
  const r = 10, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 26 26"><circle cx="13" cy="13" r="${r}" fill="none" stroke="var(--line2)" stroke-width="4"/><circle cx="13" cy="13" r="${r}" fill="none" stroke="${pct >= 100 ? 'var(--good)' : 'var(--lang)'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct / 100))}"/></svg>`;
}
function topbar() {
  const p = me(), xp = dayXP(p, todayKey());
  return `<div class="topbar">
    <button class="chip flag" onclick="A.toggleLang()" title="Сменить язык">${langInfo().flag} <span class="small">${L().level}</span> ⇄</button>
    <span class="chip fire" title="Дней подряд">🔥 ${streak(p)}${p.freezes ? `<span class="frz" title="Заморозки серии">🧊${p.freezes > 1 ? p.freezes : ''}</span>` : ''}</span>
    <span class="chip bolt" title="Очки сегодня">${ring(xp / p.goal * 100)} ${xp}</span>
  </div>`;
}

/* ---------- Путь (главная) ---------- */
function prog() { const s = L(); s.prog = s.prog || {}; return s.prog[s.level] || 0; }
function setProg(i) { const s = L(); s.prog = s.prog || {}; s.prog[s.level] = Math.max(s.prog[s.level] || 0, i); save(); }
function units() { return CURRICULUM[L().level]; }
function renderHome() {
  const p = me(), s = L(), cur = prog(), us = units(), due = dueCards().length;
  const total = us.length * NODES.length;
  const offs = [0, 62, 88, 62, 0, -62, -88, -62];
  let html = topbar();
  if (!aiReady()) html += `<a class="card task" href="#help" style="border-color:var(--warn)"><div class="ico">🔑</div><div><b>Подключи ИИ</b><div class="small muted">2 минуты, бесплатно. Без него работают только карточки.</div></div></a>`;
  html += `<div class="greet">${mascot('talk', 54)}<div class="bubble">${esc(homeGreeting())}</div></div>`;
  html += homeBanners(p);
  us.forEach((u, ui) => {
    const first = ui * NODES.length, unitDone = cur >= first + NODES.length, locked = cur < first;
    html += `<div class="unit ${unitDone ? 'done' : locked ? 'locked' : ''}"><small>Юнит ${ui + 1} · ${s.level}</small><b>${u[4]} ${esc(u[0])}</b><div class="g">📐 ${esc(gram(u))}</div><button class="unit-theory" onclick="A.theory(${ui})">📖 Теория</button></div><div class="path">`;
    NODES.forEach((n, ni) => {
      const idx = first + ni, st = idx < cur ? 'done' : idx === cur ? 'cur' : 'locked';
      const off = offs[(ui * NODES.length + ni) % offs.length];
      html += `<button class="node ${st}" style="transform:translateX(${off}px)" onclick="A.openNode(${idx})" aria-label="${n.t}">${st === 'done' ? (sweet() ? '💖' : '⭐') : n.e}${st === 'cur' ? `<span class="start">${idx === 0 ? 'НАЧАТЬ' : n.t.toUpperCase()}</span>` : ''}</button>`;
    });
    if (ui === Math.min(Math.floor(cur / NODES.length), us.length - 1)) {
      const off = offs[(ui * NODES.length + 2) % offs.length];
      html += `<div class="mascot-side" style="top:110px;${off > 0 ? 'left:4%' : 'right:4%'}">${mascot(unitDone ? 'happy' : 'talk', 90, 'bounce')}</div>`;
    }
    html += `</div>`;
  });
  if (cur >= total) {
    const next = LEVELS[LEVELS.indexOf(s.level) + 1];
    html += `<div class="card center">${mascot('wow', 90)}<h2>Уровень ${s.level} пройден!</h2>
      ${next ? `<p class="muted">Готов к ${next}? Можно сначала пройти тест уровня.</p><button class="btn block" onclick="A.levelUp()">Перейти на ${next}</button><a class="btn ghost block" style="margin-top:10px" href="#placement">Тест уровня</a>` : '<p>Это C2. Ты великолепен! Продолжай общаться и читать.</p>'}</div>`;
  }
  const reps = dueReplays(), wrongN = (s.wrong || []).length;
  html += `<h2>Практика</h2>
    ${reps.length ? `<a class="card task" onclick="A.replay(${reps[0].idx})"><div class="ico">📚</div><div class="grow"><b>Повтори урок: ${esc(reps[0].title || 'урок ' + (reps[0].idx + 1))}</b><div class="small muted">Пора освежить, чтобы не забылось${reps.length > 1 ? ` · ещё ${reps.length - 1} ждут` : ''}. Открывается мгновенно</div></div></a>` : ''}
    ${wrongN >= 3 ? `<a class="card task" onclick="A.fixes()"><div class="ico">🩹</div><div class="grow"><b>Работа над ошибками</b><div class="small muted">${wrongN} заданий, где были ошибки. Правильный ответ убирает задание из списка</div></div></a>` : ''}
    <a class="card task" onclick="A.quick()"><div class="ico">⚡</div><div class="grow"><b>Быстрая тренировка</b><div class="small muted">${practiceReady() ? 'Мгновенно, по твоим словам и ошибкам — без ожидания' : 'Откроется, когда в карточках будет 6+ слов'}</div></div></a>
    <a class="card task ${due ? '' : 'done'}" href="#review"><div class="ico">🔁</div><div class="grow"><b>Повторение слов</b><div class="small muted">${due ? `${due} карточек ждут — самое полезное за 5 минут` : 'Всё повторено ✓'}</div></div></a>
    <a class="card task" href="#write"><div class="ico">✍️</div><div class="grow"><b>Письмо</b><div class="small muted">Напиши текст — разбор как на экзамене</div></div></a>
    <a class="card task" href="#chat"><div class="ico">🎭</div><div class="grow"><b>Ролевые диалоги</b><div class="small muted">Любая ситуация, исправление ошибок</div></div></a>
    <a class="card task" href="#story"><div class="ico">🎧</div><div class="grow"><b>Аудиоистории</b><div class="small muted">Живые истории на слух, shadowing и вопросы</div></div></a>
    <a class="card task" href="#pron"><div class="ico">🗣</div><div class="grow"><b>Произношение</b><div class="small muted">Правила, живая речь, упражнения вслух</div></div></a>
    <div class="tools">
      <a href="#mytext"><span>📰</span>Свой текст</a><a href="#photo"><span>📸</span>Фото → слова</a><a href="#diary"><span>📔</span>Дневник</a>
      <a href="#explain"><span>🎓</span>Объясни ${mascotName()}</a><a href="#pairs" onclick="view.name=''"><span>👂</span>Пары звуков</a><a href="#levelexam" onclick="view.name=''"><span>🏁</span>Экзамен уровня</a></div>
    <a class="card task" href="#exam"><div class="ico">🎓</div><div class="grow"><b>${exOf().name}</b><div class="small muted">Письмо и устная часть в формате экзамена</div></div></a>
    <a class="card task" href="#placement"><div class="ico">🎯</div><div class="grow"><b>Тест уровня</b><div class="small muted">18 вопросов, A1–C2</div></div></a>`;
  setView(html);
  setTimeout(() => prefetchLesson(cur), 800); setTimeout(() => prefetchLesson(cur + 1), 25000);
  setTimeout(() => { if (aiReady()) fetchTheory(Math.floor(cur / NODES.length)).catch(() => { }); }, 6000);
  const curNode = document.querySelector('.node.cur');
  if (curNode && cur > 2) setTimeout(() => curNode.scrollIntoView({ block: 'center' }), 50);
}
A.quick = () => { if (!practiceReady()) return toast('Сначала пройди пару уроков — нужно 6+ слов'); view.node = null; view.quick = true; view.name = ''; location.hash = '#lesson'; };
