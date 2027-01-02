/* Lingvo · Настройки, помощь, теория к юниту */
'use strict';

/* ---------- Настройки ---------- */
/* Профиль разбит на короткие вкладки: #settings/<вкладка> */
const SET_TABS = [['me', 'Обо мне'], ['langs', 'Языки'], ['look', 'Вид'], ['voice', 'Голос'], ['more', 'Ещё']];
const setTab = () => { const k = location.hash.split('/')[1]; return SET_TABS.some(t => t[0] === k) ? k : 'me'; };
A.setTab = k => { history.replaceState(null, '', '#settings/' + k); renderSettings(); };
function renderSettings() {
  const p = me(), st = DB.settings, tab = setTab(), sub = i => `${(view.sub || {})[i] ? 'open' : ''} ontoggle="(view.sub=view.sub||{})[${i}]=this.open"`;
  const body = {
    me: () => `
    <a class="streak" href="#progress"><span class="grow"><small>Серия</small><b>${streak(p)} <em>${plural(streak(p), 'день', 'дня', 'дней')}</em></b><i>Прогресс, баллы и ваш парный зачёт</i></span><span class="wk">${Array.from({ length: 7 }, (_, i) => `<i class="${dayOk(p, todayKey(dayAgo(6 - i))) ? 'on' : ''}"></i>`).join('')}</span><span>›</span></a>
    <div class="card">
      <label>Имя</label><input type="text" value="${esc(p.name)}" onchange="A.setP('name',this.value)">
      <label>Дневная цель</label><select onchange="A.setP('goal',+this.value)">${[[30, 'Легко · 30'], [50, 'Нормально · 50'], [80, 'Серьёзно · 80'], [120, 'Интенсив · 120']].map(([v, t]) => `<option value="${v}" ${p.goal === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <label>Интересы (уроки и темы подстроятся)</label><input type="text" value="${esc(p.interests)}" placeholder="футбол, психология, IT, кулинария…" onchange="A.setP('interests',this.value)">
    </div>`,
    langs: () => `
    <div class="card"><b>Мои языки и уровни</b>${langRows(p)}</div>`,
    look: () => `
    <div class="card">
      <label>Стиль</label><div class="seg">${[['ink', 'Афиша'], ['classic', 'Классика'], ['sweet', 'Розовый']].map(([k, t]) => `<button class="${(p.style || 'classic') === k ? 'on' : ''}" onclick="A.setStyle('${k}')">${t}</button>`).join('')}</div>
      <label>Тема</label><div class="seg">${[['light', '☀️ Светлая'], ['dark', '🌙 Тёмная'], ['auto', '📱 Авто']].map(([k, t]) => `<button class="${st.theme === k ? 'on' : ''}" onclick="A.setTheme('${k}')">${t}</button>`).join('')}</div>
      <label class="row" style="justify-content:space-between">Звуки в уроках <input type="checkbox" ${st.mute ? '' : 'checked'} onchange="A.setMute(!this.checked)" class="sw"></label>
    </div>`,
    voice: () => `
    <div class="card">
      <label>Скорость озвучки</label><input type="range" min="0.6" max="1.2" step="0.05" value="${st.rate}" style="width:100%" onchange="A.setRate(this.value)">
      <button class="btn ghost block" style="margin-top:12px" onclick="A.say(${attr(langInfo().hello)})">🔊 Проверить голос</button>
    </div>
    <div class="card"><b>🎙 Голос озвучки</b>
      ${(ownAny() && ownLang(view.voiceLang || p.lang)) || (DB.settings.provider === 'gemini' && (DB.settings.key || srvAI())) ? `<div class="seg wrap" style="margin-top:10px"><button class="${ttsOn(view.voiceLang || p.lang) && (ownOn(view.voiceLang || p.lang) || !(ownAny() && ownLang(view.voiceLang || p.lang))) ? 'on' : ''}" onclick="A.ttsMode('ai')">✨ Живые голоса</button>${(ownAny() && ownLang(view.voiceLang || p.lang)) && DB.settings.provider === 'gemini' && (DB.settings.key || srvAI()) ? `<button class="${ttsOn(view.voiceLang || p.lang) && !ownOn(view.voiceLang || p.lang) ? 'on' : ''}" onclick="A.ttsMode('google')">Голоса Google</button>` : ''}<button class="${ttsOn(view.voiceLang || p.lang) ? '' : 'on'}" onclick="A.ttsMode('system')">📱 Голоса телефона</button></div>` : ''}
      <p class="small muted">${ownOn(view.voiceLang || p.lang) ? 'Голоса живут на нашем сервере: без лимитов, а слова, тексты и уроки записываются заранее. Нажми на голос, чтобы послушать и выбрать.' : ttsOn(view.voiceLang || p.lang) ? 'Нейросетевые голоса Google звучат как живые люди. Нажми на голос, чтобы послушать и выбрать. Первый раз фраза грузится секунду-две, потом звучит сразу.' : 'Нажми на голос, чтобы послушать и выбрать его.'}</p>
      <div class="seg wrap">${myLangs(p).map(l => `<button class="${(view.voiceLang || p.lang) === l ? 'on' : ''}" onclick="A.voiceTab('${l}')">${langInfo(l).flag} ${LANGS[l].name}</button>`).join('')}</div>
      ${ttsOn(view.voiceLang || p.lang) && !ownOn(view.voiceLang || p.lang) ? `<div class="seg" style="margin-top:8px">${TTS_ACCENTS[view.voiceLang || p.lang].map(([k, t]) => `<button class="${ttsCfg(view.voiceLang || p.lang).accent === k ? 'on' : ''}" onclick="A.ttsAccent('${k}')">${t}</button>`).join('')}</div>` : ''}
      <div class="seg" style="margin-top:8px">${[['', 'Все'], ['f', 'Женские'], ['m', 'Мужские']].map(([k, t]) => `<button class="${(view.voiceG || '') === k ? 'on' : ''}" onclick="A.voiceG('${k}')">${t}</button>`).join('')}</div>
      <div id="voiceList" class="voice-list"></div>
      ${ownOn(view.voiceLang || p.lang) ? `<p class="small muted" style="margin-top:10px">Без связи с сервером звучит то, что уже сохранено в телефоне, остальное читает голос телефона.</p>` : ttsOn(view.voiceLang || p.lang) ? `<p class="small muted" style="margin-top:10px">Бесплатный лимит Google на живые голоса небольшой. Всё, что уже прозвучало, сохраняется в телефоне и больше лимит не тратит. Если лимит закончится, на время включится голос телефона.</p>` : `<details class="small muted" style="margin-top:10px"><summary>Хочешь голоса ещё красивее?</summary>
        <p>На iPhone можно бесплатно скачать улучшенные голоса: Настройки → Универсальный доступ → Read &amp; Speak (Устный контент) → Голоса. Но Safari показывает приложениям не все голоса, поэтому лучше включить «✨ Живые голоса» выше.</p></details>`}
    </div>
    <div class="card"><b>Сохранённая озвучка</b><p class="small muted">В телефоне: <span id="ttsSize">считаю…</span>. Больше 60 МБ не займёт: давно не звучавшее удаляется само.</p><button class="btn ghost block sm" onclick="A.ttsClear()">Очистить</button></div>
`,
    more: () => `
    ${remCard()}${syncOn() ? tgCard() : ''}${moveCard()}
    ${st.admin !== false ? `<details class="card admin" ${view.adminOpen ? 'open' : ''} ontoggle="view.adminOpen=this.open"><summary>🔧 Администратор</summary>
    <p class="small muted">Технические настройки. Вероника их не увидит, если настроить её телефон по ссылке ниже.</p>
    <details class="sub" ${sub(0)}><summary>🔗 Настроить телефон Вероники</summary>
      <p class="small muted">Создай ссылку и отправь её Веронике в личные сообщения. Она откроет ссылку в Safari, и приложение само настроится: ключ ИИ, её профиль, уровни и розовый стиль. Ссылка содержит ключ, поэтому не публикуй её.</p>
      <select id="setupWho">${PRESETS.map((x, i) => `<option value="${i}" ${x.name === 'Вероника' ? 'selected' : ''}>${x.avatar} ${esc(x.name)} · ${Object.entries(x.levels).map(([k, l]) => LANGS[k].short + ' ' + l).join(' · ')}</option>`).join('')}</select>
      <label>Отдельный ключ Gemini для неё (по желанию)</label><input type="password" id="setupKey" value="${esc(st.setupKey || '')}" placeholder="если пусто, будет твой ключ" autocomplete="off" onchange="DB.settings.setupKey=this.value.trim();save()">
      <p class="small muted">Ключ из другого проекта Google даёт ей свой бесплатный лимит, и вы не будете тратить общий.</p>
      <button class="btn block" style="margin-top:10px" onclick="A.setupLink()">Создать ссылку</button></details>
    <details class="sub" ${sub(1)}><summary>🛰 Сервер Lingvo на хабе</summary>
      <p class="small muted">Синхронизация, копия прогресса, парный стрик и Telegram-бот. Адрес вида https://имя.duckdns.org/lingvo, работает внутри VPN.</p>
      <label>Адрес сервера</label><input type="text" id="srvUrl" value="${esc(syncCfg().url || '')}" placeholder="https://<имя>.duckdns.org/lingvo" autocomplete="off">
      <label>Мой токен (${esc(p.name)})</label><input type="password" id="srvTok" value="${esc(syncCfg().token || '')}" autocomplete="off">
      <label>Токен Вероники (попадёт в ссылку настройки)</label><input type="password" id="srvTok2" value="${esc(syncCfg().partnerToken || '')}" autocomplete="off">
      <button class="btn block" style="margin-top:10px" onclick="A.srvSave()">Сохранить и проверить</button>
      <p id="srvres" class="small">${DB.syncInfo?.at ? 'Последняя синхронизация: ' + new Date(DB.syncInfo.at).toLocaleString('ru') : ''}${DB.syncInfo?.err ? '<br>⚠️ ' + esc(DB.syncInfo.err) : ''}</p>
      ${syncOn() ? `<button class="btn ghost block sm" onclick="A.srvRestore()">⬇️ Восстановить мой прогресс с сервера</button>` : ''}</details>
    <details class="sub" ${sub(2)}><summary>🔑 Искусственный интеллект</summary>
      <div class="seg" style="margin-top:10px"><button class="${st.provider === 'gemini' ? 'on' : ''}" onclick="A.setProv('gemini')">Google Gemini</button><button class="${st.provider === 'openai' ? 'on' : ''}" onclick="A.setProv('openai')">Другой (OpenAI-совм.)</button></div>
      ${st.provider === 'gemini' ? `
        <label>Ключ Gemini API</label><input type="password" id="key" value="${esc(st.key)}" placeholder="AIza…" autocomplete="off">
        <p class="small muted">Как получить ключ — <a href="#help">инструкция</a>. Ключ хранится только на этом телефоне.</p>
        ${st.models?.length ? `<label>Модель</label><select onchange="A.setModel(this.value)">${st.models.map(m => `<option ${m === st.model ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}
      ` : `
        <label>Адрес API</label><input type="text" id="base" value="${esc(st.baseUrl)}">
        <label>Ключ</label><input type="password" id="okey" value="${esc(st.oaKey)}" autocomplete="off">
        <label>Модель</label><input type="text" id="omodel" value="${esc(st.oaModel)}" placeholder="например, deepseek/deepseek-chat:free">
        <p class="small muted">Подойдёт OpenRouter, Groq, OpenAI, DeepSeek и любой сервис с OpenAI-совместимым API.</p>`}
      <button class="btn block" style="margin-top:12px" onclick="A.saveKey()">Сохранить и проверить</button>
      <p id="keyres" class="small"></p>
      ${st.provider === 'gemini' && st.key ? `<button class="btn ghost block sm" onclick="A.diag()">🩺 Диагностика связи с Google</button><pre id="diag" class="small" style="white-space:pre-wrap;margin:8px 0 0"></pre>` : ''}
    </details>
    <details class="sub" ${sub(3)}><summary>👥 Профили на этом телефоне</summary>
      ${DB.profiles.map(x => `<div class="list-item"><span>${x.avatar} ${esc(x.name)} ${x.id === p.id ? '<span class="pill">сейчас</span>' : ''}</span>${x.id !== p.id ? `<button class="btn sm ghost" onclick="A.switchProfile('${x.id}')">Переключиться</button>` : ''}</div>`).join('')}
      <button class="btn ghost block" style="margin-top:8px" onclick="A.addProfile()">＋ Добавить профиль</button></details>
    <details class="sub" ${sub(4)}><summary>💾 Резервная копия</summary><p class="small muted">Все данные хранятся только на этом устройстве. Иногда сохраняй копию — например, перед сменой телефона.</p>
      <div class="row"><button class="btn ghost grow" onclick="A.backup()">Скачать</button><label class="btn ghost grow" style="margin:0">Восстановить<input type="file" accept=".json" style="display:none" onchange="A.restore(this)"></label></div></details>
    <button class="btn ghost block sm" onclick="A.hideAdmin()">Скрыть панель администратора на этом телефоне</button>
    </details>` : ''}
    ${syncOn() ? `<button class="btn ghost block" onclick="A.bug()">🐞 Сообщить о баге</button>` : ''}
    <p class="center small muted" onclick="A.tapVer()" style="padding:12px">Lingvo · личная версия</p>
`,
  };
  setView(`<h1>Профиль</h1><div class="seg stabs">${SET_TABS.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" onclick="A.setTab('${k}')">${t}</button>`).join('')}</div>${body[tab]()}`);
  if (tab === 'voice') fillVoiceList();
}
/* Карточка Telegram-напоминаний (видна всем, если подключён сервер) */
function tgCard() {
  const h = view.hello;
  if (!h) { syncApi('/api/hello').then(j => { view.hello = j; if (j.partner) { takePartner(j.partner, j.pairStreak); syncMute = true; save(); syncMute = false; } if (here('settings')) renderSettings(); }).catch(e => { view.hello = { err: e instanceof TypeError || e.name === 'TimeoutError' ? 'Нет связи с сервером. Проверь, что VPN включён. Если браузер спрашивал про доступ к устройствам в локальной сети, нужно разрешить.' : e.message }; if (here('settings')) renderSettings(); }); }
  const bot = h?.bot, sw = sweet();
  const times = ['08:00', '12:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  if (h?.remindAt && !times.includes(h.remindAt)) times.push(h.remindAt);
  return `<div class="card"><b>🔔 Напоминания${NAT ? ' в Telegram' : ''}</b>
    <p class="small muted">${sw ? 'Зайка Моти будет тихонько напоминать про занятия, если ты ещё не позанималась, и присылать фразу дня 🐰' : 'Лео напомнит про урок, если сегодня ещё не было практики, и пришлёт фразу дня 🦊'}</p>
    ${!h ? '<div class="spinner" style="width:22px;height:22px"></div>' : h.err ? `<p class="small">⚠️ ${esc(h.err)}</p><button class="btn ghost sm" onclick="view.hello=null;renderSettings()">Повторить</button>` : !bot ? '<p class="small muted">Бот на сервере пока не настроен.</p>' : `
      ${bot.linked ? `<p>✅ Подключено к <b>@${esc(bot.username)}</b></p><button class="btn sm ghost" onclick="A.tgRelink(${attr(bot.link)})">Привязать другой Telegram</button>` : `<a class="btn block" href="${esc(bot.link)}" target="_blank" rel="noopener" onclick="setTimeout(()=>{view.hello=null},3000)">${sw ? '🌸' : '✈️'} Подключить Telegram</a><p class="small muted">Откроется бот. Нажми в нём «Start» (или «Запустить»), и всё готово.</p>`}
      ${NAT ? '' : `<label>Во сколько напоминать</label><select onchange="A.tgTime(this.value)">${times.sort().map(t => `<option ${t === h.remindAt ? 'selected' : ''}>${t}</option>`).join('')}</select>`}
      <label class="row" style="justify-content:space-between">Напоминания включены <input type="checkbox" ${h.muted ? '' : 'checked'} onchange="A.tgMute(!this.checked)" class="sw"></label>`}
    ${h && !h.err && h.pushKey && !NAT ? pushBlock() : ''}
  </div>`;
}
/* Веб-пуш: на iPhone работает, только если приложение добавлено на экран «Домой» */
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function pushBlock() {
  const on = DB.settings.pushOn && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  if (!pushSupported()) return `<p class="small muted" style="margin-top:10px">📲 ${isIOS() && !standalone() ? 'Пуш-уведомления на iPhone работают, если открыть Lingvo с экрана «Домой» (Поделиться → На экран «Домой»).' : 'Этот браузер не умеет пуш-уведомления, используй Telegram.'}</p>`;
  return `<label class="row" style="justify-content:space-between;margin-top:6px">📲 Пуш на этот телефон <input type="checkbox" ${on ? 'checked' : ''} onchange="A.pushToggle(this.checked)" class="sw"></label>
    <p class="small muted">Те же напоминания придут и обычным уведомлением${typeof Notification !== 'undefined' && Notification.permission === 'denied' ? '. ⚠️ Уведомления запрещены в настройках телефона для этого приложения' : ''}.</p>`;
}
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
A.pushToggle = async on => {
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!on) { if (sub) { await syncApi('/api/push', { method: 'POST', body: JSON.stringify({ off: true, subscription: sub.toJSON() }) }).catch(() => { }); await sub.unsubscribe(); } DB.settings.pushOn = false; save(); return toast('Пуш выключен'); }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Уведомления не разрешены'); return renderSettings(); }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(view.hello.pushKey) });
    await syncApi('/api/push', { method: 'POST', body: JSON.stringify({ subscription: sub.toJSON(), test: true }) });
    DB.settings.pushOn = true; save(); toast('Готово! Сейчас придёт тестовое уведомление');
  } catch (e) { toast('Не получилось: ' + e.message); renderSettings(); }
};
A.tgRelink = async link => { try { await syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ relinkTg: true }) }); view.hello = null; window.open(link, '_blank'); toast('Открой бота в новом Telegram в течение 15 минут'); } catch (e) { toast(e.message); } };
A.tgTime = async t => { try { const j = await syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ remindAt: t }) }); view.hello.remindAt = j.remindAt; toast('Напомню в ' + j.remindAt + ' ⏰'); } catch (e) { toast('Не получилось: ' + e.message); } };
A.tgMute = async m => { try { const j = await syncApi('/api/settings', { method: 'POST', body: JSON.stringify({ muted: m }) }); view.hello.muted = j.muted; toast(m ? 'Напоминания на паузе' : 'Напоминания включены'); } catch (e) { toast('Не получилось: ' + e.message); } };
A.srvSave = async () => {
  const url = $('#srvUrl').value.trim().replace(/\/+$/, ''), token = $('#srvTok').value.trim(), partnerToken = $('#srvTok2').value.trim();
  DB.settings.sync = url && token ? { url, token, partnerToken, pid: me().id } : (partnerToken ? { partnerToken } : undefined); save(); view.hello = null;
  const out = $('#srvres'); if (!url || !token) { out.textContent = 'Сервер отключён'; return; }
  out.textContent = 'Проверяю…';
  try { const j = await syncApi('/api/hello'); out.textContent = `✅ Сервер на связи. Ты: ${j.name}.${j.bot ? ' Бот @' + j.bot.username + '.' : ' Бот не настроен.'}`; await syncNow(); }
  catch (e) { out.textContent = '❌ ' + (e instanceof TypeError || e.name === 'TimeoutError' ? 'Нет связи. Включён VPN? Верный адрес? Разрешён ли браузеру доступ к локальной сети?' : e.message); }
};
A.srvRestore = async () => {
  if (!confirm('Заменить прогресс на этом телефоне копией с сервера?')) return;
  try {
    const j = await syncApi('/api/backup'), p = me();
    if (!j.profile?.langs) throw new Error('Копия пустая');
    Object.assign(p, fixLangs(j.profile), { id: p.id }); baseDrop(); save(); toast('Прогресс восстановлен из копии от ' + new Date(j.at).toLocaleString('ru')); route();
  } catch (e) { toast('Не получилось: ' + e.message); }
};
A.setP = (k, v) => { if (k === 'name' && !(v = String(v).trim())) return renderSettings(); me()[k] = v; save(); };
A.setLvl = (l, v) => { me().langs[l].level = v; save(); toast('Уровень: ' + v); };
/* Языки: подключить новый (с A0), выключить (прогресс сохраняется и вернётся при включении), вариант португальского */
function langRows(p) {
  const on = myLangs(p);
  return `<div class="lang-rows">${Object.entries(LANGS).map(([k, v]) => { const act = on.includes(k), s = p.langs[k];
    return `<div class="row lang-row"><label class="row grow" style="gap:8px;margin:0;cursor:pointer"><input type="checkbox" ${act ? 'checked' : ''} ${act && on.length === 1 ? 'disabled' : ''} onchange="A.langOn('${k}',this.checked)">${langInfo(k).flag} ${v.name}</label>
      ${act ? `<select style="width:auto" onchange="A.setLvl('${k}',this.value)">${LEVELS.map(l => `<option ${s.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div>
      ${act && k === 'pt' ? `<div class="seg" style="margin:4px 0 8px">${[['eu', '🇵🇹 Португалия'], ['br', '🇧🇷 Бразилия']].map(([x, t]) => `<button class="${(p.ptVariant || 'eu') === x ? 'on' : ''}" onclick="A.ptVariant('${x}')">${t}</button>`).join('')}</div>` : ''}`; }).join('')}
    <p class="small muted">Отметь язык, чтобы начать его учить. Если снять галочку, язык спрячется, а прогресс сохранится.</p></div>`;
}
A.langOn = (k, on) => {
  const p = me(); p.langsOff = (p.langsOff || []).filter(x => x !== k);
  if (on) { if (!p.langs[k]) p.langs[k] = newLangState('A0'); toast(`${LANGS[k].flag} ${LANGS[k].name}: добавлен. Уровень можно поменять рядом`); }
  else { if (myLangs(p).length <= 1) return renderSettings(); p.langsOff.push(k); if (p.lang === k) p.lang = myLangs(p)[0]; }
  if (view.voiceLang && !myLangs(p).includes(view.voiceLang)) view.voiceLang = '';
  save(); renderSettings();
};
A.ptVariant = x => { const p = me(); p.ptVariant = x; setTts('pt', { accent: langInfo('pt').tts }); save(); renderSettings(); toast(x === 'br' ? '🇧🇷 Теперь уроки по-бразильски, отличия Португалии будут в пояснениях' : '🇵🇹 Теперь уроки как в Португалии, отличия Бразилии будут в пояснениях'); };
/* Проверка запросов разного размера: помогает найти проблемы VPN (MTU) и блокировки DNS */
A.diag = async () => {
  const out = $('#diag'), st = DB.settings, log = t => { out.textContent += t + '\n'; };
  out.textContent = '';
  if (!st.model) { try { await pickGeminiModel(); } catch (e) { return log('❌ Список моделей: ' + e.message); } }
  log('Модель: ' + st.model);
  for (const kb of [0.3, 2, 6, 20]) {
    const t0 = Date.now();
    try {
      const r = await tfetch(`${GEMINI}/models/${st.model}:countTokens`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, keyHeaders(st.key)), body: JSON.stringify({ contents: [{ parts: [{ text: 'Привет hola '.repeat(Math.round(kb * 1024 / 18)) }] }] }) }, 20000);
      log(`${r.ok ? '✅' : '⚠️ HTTP ' + r.status} запрос ${kb} КБ · ${Date.now() - t0} мс`);
    } catch (e) { log(`❌ запрос ${kb} КБ: ${e.message.replace('NETWORK: ', '')} · ${Date.now() - t0} мс`); }
  }
  log('\nГенерация ответа:');
  for (const m of (st.models || [st.model]).slice(0, 4)) {
    const t0 = Date.now();
    try {
      const r = await tfetch(`${GEMINI}/models/${m}:generateContent`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, keyHeaders(st.key)), body: JSON.stringify({ contents: [{ parts: [{ text: 'Write 3 short sentences about coffee in Spanish. JSON: {"s":["..."]}' }] }], generationConfig: { responseMimeType: 'application/json' } }) }, 60000);
      log(`${r.ok ? '✅' : '⚠️'} ${m} · ${r.ok ? 'OK' : (await errText(r)).slice(0, 120)} · ${((Date.now() - t0) / 1000).toFixed(1)} с`);
    } catch (e) { log(`❌ ${m} · ${e.message.replace('NETWORK: ', '')} · ${((Date.now() - t0) / 1000).toFixed(1)} с`); }
  }
  log('\nПришли скриншот этого текста, если ИИ не работает.');
};
/* Ссылка настройки: всё нужное лежит после # и не уходит на сервер */
A.setupLink = async () => {
  const st = DB.settings, pr = PRESETS[+$('#setupWho').value], own = pr.name === me().name; // ссылка для себя: то же приложение на втором устройстве, прогресс придёт с сервера
  if (!aiReady()) return toast('Сначала подключи ИИ у себя');
  const cfg = { v: 1, provider: st.provider, key: (pr.name !== me().name && st.setupKey) || (srvAI() ? '' : st.key), ai: srvAI(), baseUrl: st.baseUrl, oaKey: st.oaKey, oaModel: st.oaModel, models: st.models, model: st.model, theme: st.theme, sync: syncCfg().url && (own ? syncCfg().token : syncCfg().partnerToken) ? { url: syncCfg().url, token: own ? syncCfg().token : syncCfg().partnerToken } : undefined, profile: { name: pr.name, avatar: pr.avatar, style: pr.style || 'ink', levels: pr.levels } };
  const url = location.origin + location.pathname + '#setup=' + btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  const text = own ? `Lingvo на втором моём устройстве. Открой ссылку там, прогресс подтянется сам. Никому её не отправляй, в ней твой доступ:\n${url}` : `Привет! Это наше приложение для изучения языков 💕 Открой ссылку в браузере (Chrome или Safari) и добавь приложение на главный экран:\n${url}`;
  if (navigator.share) { try { await navigator.share({ text }); return; } catch { } }
  try { await navigator.clipboard.writeText(text); toast('Ссылка скопирована'); } catch { prompt('Скопируй ссылку:', url); }
};
function applySetupFromHash() {
  const m = location.hash.match(/^#setup=([A-Za-z0-9+/=]+)/); if (!m) return;
  try {
    const cfg = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    Object.assign(DB.settings, { provider: cfg.provider || 'gemini', key: cfg.key || '', baseUrl: cfg.baseUrl || DB.settings.baseUrl, oaKey: cfg.oaKey || '', oaModel: cfg.oaModel || '', models: cfg.models || [], model: cfg.model || '', theme: cfg.theme || 'auto', admin: false });
    if (cfg.sync?.url && cfg.sync?.token) { DB.settings.sync = { url: cfg.sync.url, token: cfg.sync.token }; if (cfg.ai) DB.syncInfo = Object.assign(DB.syncInfo || {}, { ai: true }); }
    const pr = cfg.profile;
    let p = DB.profiles.find(x => x.name === pr.name);
    if (!p) { p = newProfile(pr); DB.profiles.push(p); }
    else { p.style = pr.style; for (const [k, l] of Object.entries(pr.levels || {})) if (LANGS[k] && !p.langs[k]) p.langs[k] = newLangState(l); } // новые языки из ссылки добавляются, старый прогресс не трогаем
    DB.current = p.id; if (DB.settings.sync) DB.settings.sync.pid = p.id; save();
    history.replaceState(null, '', location.pathname + '#home');
    setTimeout(() => { toast(`Всё готово, ${pr.name}! Можно учиться 🌸`); confetti(); }, 400);
  } catch { history.replaceState(null, '', location.pathname + '#home'); }
}
let verTaps = 0;
A.tapVer = () => { if (++verTaps >= 7) { verTaps = 0; DB.settings.admin = true; save(); toast('Панель администратора включена'); renderSettings(); } };
A.hideAdmin = () => { if (!confirm('Скрыть технические настройки? Вернуть: 7 раз нажми на «Lingvo · личная версия» внизу.')) return; DB.settings.admin = false; save(); renderSettings(); };
A.setStyle = v => { me().style = v; save(); route(); toast(v === 'sweet' ? 'Привет! Я зайка Моти 🌸' : 'Привет! Я лисёнок Лео 🦊'); };
A.setTheme = t => { DB.settings.theme = t; save(); applyTheme(); renderSettings(); };
A.setMute = m => { DB.settings.mute = m; save(); };
function applyTheme() {
  const t = DB.settings.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  requestAnimationFrame(applyBg);
}
function applyBg() { // фон за страницей и строка состояния телефона в цвет стиля
  const bg = getComputedStyle(document.body).getPropertyValue('--bg').trim(); document.documentElement.style.background = bg; document.querySelector('meta[name=theme-color]').content = bg;
  if (NAT) { const hex = /^#[0-9a-f]{6}$/i.test(bg) ? bg : ''; if (hex) NAT.bars(hex, parseInt(hex.slice(1, 3), 16) < 110); }
}
A.setRate = v => { DB.settings.rate = +v; save(); };
const VOICE_SAMPLE = { en: "Hey! I'm so glad you're here. Let's practise a little today, shall we?", es: '¡Hola! Qué bien que estés aquí. ¿Practicamos un poquito hoy?',
  fr: "Coucou ! Je suis trop contente que tu sois là. On pratique un peu aujourd'hui ?", pt: 'Olá! Que bom que estás aqui. Vamos praticar um bocadinho hoje?', ja: 'こんにちは！きてくれて うれしいです。きょうも すこし れんしゅう しましょうか？' };
const voiceSample = l => l === 'pt' && me().ptVariant === 'br' ? 'Oi! Que bom que você está aqui. Vamos praticar um pouquinho hoje?' : VOICE_SAMPLE[l] || VOICE_SAMPLE.en;
function fillVoiceList() {
  const box = document.getElementById('voiceList'); if (!box) return;
  const lang = view.voiceLang || me().lang, g = view.voiceG || '';
  ttsSizeShow();
  if (ownOn(lang)) {
    const cur = ownVoice(ttsCfg(lang));
    box.innerHTML = OWN_VOICES.map(([gg, n], i) => g && gg !== g ? '' : `<button class="voice-item ${cur === i ? 'on' : ''}" onclick="A.pickOwnVoice(${i})">
      <span class="vg">${gg === 'f' ? '♀' : '♂'}</span><span class="grow"><b>${n}</b></span><span class="vplay">${cur === i ? '✓' : '▶'}</span></button>`).join('');
    return;
  }
  if (ttsOn(lang)) {
    const cur = ttsCfg(lang).voice;
    box.innerHTML = AI_VOICES.filter(x => !g || x[1] === g).map(([n, gg, d]) => `<button class="voice-item ${cur === n ? 'on' : ''}" onclick="A.pickAiVoice('${n}')">
      <span class="vg">${gg === 'f' ? '♀' : '♂'}</span><span class="grow"><b>${n}</b><br><span class="small muted">${d}</span></span>
      <span class="vplay">${cur === n ? '✓' : '▶'}</span></button>`).join('');
    return;
  }
  const cur = pickVoice(lang), list = voicesFor(lang).filter(x => !g || x.g === g);
  window.__voices = list.map(x => x.v);
  box.innerHTML = list.length ? list.map((x, i) => `<button class="voice-item ${cur && cur.name === x.v.name ? 'on' : ''}" onclick="A.pickVoice(${i})">
      <span class="vg">${x.g === 'f' ? '♀' : x.g === 'm' ? '♂' : '🔈'}</span>
      <span class="grow"><b>${esc(x.name)}</b>${x.q ? ' <span class="tag">✨ высокое качество</span>' : ''}<br><span class="small muted">${esc(x.acc)}</span></span>
      <span class="vplay">${cur && cur.name === x.v.name ? '✓' : '▶'}</span></button>`).join('')
    : `<p class="small muted">${voices.length ? 'Таких голосов на этом устройстве нет. Попробуй «Все».' : 'Голоса ещё загружаются… Если список не появится, закрой и снова открой приложение.'}</p>`;
}
A.ttsMode = m => { DB.settings.tts = Object.assign({}, DB.settings.tts, { mode: m }); save(); renderSettings(); };
function setTts(lang, patch) { const t = DB.settings.tts = Object.assign({}, DB.settings.tts); t[lang] = Object.assign({}, t[lang], patch); save(); }
A.ttsAccent = k => { const lang = view.voiceLang || me().lang; setTts(lang, { accent: k }); renderSettings(); speak(voiceSample(lang), lang); };
A.pickOwnVoice = i => { const lang = view.voiceLang || me().lang; setTts(lang, { own: i }); fillVoiceList(); speak(voiceSample(lang), lang); setTimeout(voiceDaily, 3000); };
A.pickAiVoice = n => {
  const lang = view.voiceLang || me().lang; setTts(lang, { voice: n }); fillVoiceList();
  const el = [...document.querySelectorAll('.voice-item')].find(e => e.querySelector('b').textContent === n);
  if (el) { el.classList.add('loading'); setTimeout(() => el.classList.remove('loading'), 2500); }
  speak(voiceSample(lang), lang);
};
A.voiceTab = l => { view.voiceLang = l; renderSettings(); };
A.voiceG = g => { view.voiceG = g; renderSettings(); };
A.pickVoice = i => {
  const v = (window.__voices || [])[i]; if (!v) return;
  const lang = v.lang.slice(0, 2);
  DB.settings.voice = Object.assign({}, DB.settings.voice, { [lang]: v.name }); save();
  speak(voiceSample(lang), lang, v); fillVoiceList();
};
A.setProv = v => { DB.settings.provider = v; save(); renderSettings(); };
A.setModel = v => { DB.settings.model = v; save(); toast('Модель: ' + v); };
A.saveKey = async () => {
  const st = DB.settings, res = $('#keyres');
  if (st.provider === 'gemini') { const k = $('#key').value.trim(); if (k !== st.key) { st.key = k; st.model = ''; st.models = []; } }
  else { st.baseUrl = $('#base').value.trim(); st.oaKey = $('#okey').value.trim(); st.oaModel = $('#omodel').value.trim(); }
  save(); res.dataset.busy = 1; res.textContent = 'Проверяю…';
  try {
    const still = stay(), r = await ai('Answer with JSON only.', 'Say hello to a language learner in Spanish. JSON: {"text":"..."}', { temperature: 0.5 });
    delete res.dataset.busy; res.innerHTML = `✅ Работает! ИИ говорит: «${esc(r.text)}»`; if (st.provider === 'gemini') setTimeout(() => { if (still()) renderSettings(); }, 1500);
  } catch (e) { delete res.dataset.busy; res.textContent = '❌ ' + e.message; }
};
A.addProfile = () => { DB.current = null; save(); route(); };
A.backup = () => {
  const blob = new Blob([JSON.stringify(Object.assign({}, DB, { settings: Object.assign({}, DB.settings, { key: '', oaKey: '', setupKey: '', sync: undefined }) }))] // без ключей и токенов: файл могут переслать
  , { type: 'application/json' });
  if (NAT) { blob.text().then(t => toast(NAT.saveFile(`lingvo-${todayKey()}.json`, t) ? 'Копия сохранена в «Загрузки»' : 'Не получилось сохранить копию')); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lingvo-${todayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
A.restore = inp => {
  const f = inp.files[0]; if (!f) return;
  f.text().then(t => {
    const d = JSON.parse(t); if (!d.profiles) throw 0;
    if (!confirm('Заменить все данные на этом телефоне данными из файла?')) return;
    const keep = DB.settings; DB = fixDB(d); baseDrop(); DB.settings = Object.assign(keep, { rate: d.settings?.rate || keep.rate }); save(); toast('Восстановлено'); route();
  }).catch(() => toast('Файл не подходит'));
};

/* ---------- Помощь ---------- */
function renderHelp() {
  setView(`
    <div class="row"><a href="#settings" class="icon-btn">←</a></div>
    <h1>🔑 Подключить ИИ (бесплатно)</h1>
    <div class="card"><ol class="steps">
      <li>Открой <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> и войди в любой Google-аккаунт.</li>
      <li>Нажми <b>Create API key</b> (если спросит про проект — создай новый).</li>
      <li>Скопируй ключ, он начинается на <code>AIza</code>.</li>
      <li>Вставь его ниже и нажми «Сохранить».</li></ol>
      <input type="password" id="key" placeholder="AIza…" value="${esc(DB.settings.key)}" autocomplete="off">
      <button class="btn block" style="margin-top:10px" onclick="A.helpKey()">Сохранить</button><p id="keyres" class="small"></p>
      <p class="small muted">Карту привязывать не нужно. Бесплатного лимита хватает на обычные занятия. Если Google пишет, что страна не поддерживается, — нужен VPN при получении ключа и во время занятий, либо другой провайдер в настройках.</p></div>
    <h2>📱 Установить на iPhone</h2>
    <div class="card"><ol class="steps"><li>Открой это приложение в <b>Safari</b>.</li><li>Нажми «Поделиться» ⬆️ → <b>«На экран Домой»</b>.</li><li>Готово: иконка как у обычного приложения, работает на весь экран.</li></ol></div>
    <h2>Как заниматься эффективно</h2>
    <div class="card small"><p>• Каждый день: повторение карточек (5 мин) + урок дня (7 мин). Это ядро.</p><p>• 2–3 раза в неделю: разговор с ИИ хотя бы на 10 реплик. Пытайся отвечать вслух через микрофон.</p><p>• Раз в неделю: письмо. Ошибки сами превращаются в карточки.</p><p>• Раз в месяц: тест уровня.</p></div>
  `);
}
A.helpKey = async () => { DB.settings.provider = 'gemini'; const k = $('#key').value.trim(); DB.settings.key = k; DB.settings.model = ''; DB.settings.models = []; save(); A.saveKeyHelp(); };
A.saveKeyHelp = async () => {
  const res = $('#keyres'); res.dataset.busy = 1; res.textContent = 'Проверяю…';
  try { const r = await ai('Answer with JSON only.', 'Say hello to a language learner in Spanish. JSON: {"text":"..."}'); delete res.dataset.busy; res.innerHTML = `✅ Работает! «${esc(r.text)}» <a href="#home">На главную →</a>`; }
  catch (e) { delete res.dataset.busy; res.textContent = '❌ ' + e.message; }
};

/* ---------- Теория к юниту ---------- */
const THEORY_KEY = 'lingvo-theory';
function cacheGet(store, k) { try { return JSON.parse(localStorage.getItem(store) || '{}')[k]; } catch { return null; } }
function cacheSet(store, k, v) { let o = {}; try { o = JSON.parse(localStorage.getItem(store) || '{}'); } catch { } o[k] = v; lsSet(store, JSON.stringify(o)); }
A.theory = ui => { view.name = ''; location.hash = '#theory/' + ui; };
const theoryJobs = {};
function fetchTheory(ui) {
  const u = units()[ui], lang = me().lang, s = L(), k = `${lkey(lang)}:${s.level}:${ui}`;
  const have = cacheGet(THEORY_KEY, k); if (have) return Promise.resolve(have);
  if (theoryJobs[k]) return theoryJobs[k];
  return theoryJobs[k] = ai(teacher(), `Write a clear, friendly theory page for the unit "${u[1]}", grammar focus: ${gram(u, lang)}. Level ${s.level}. Explain in Russian like the best tutor would: simple words, comparisons with Russian, memory tricks, a compact table where useful. Examples must be natural, the way natives really speak today (not textbook clichés). Mention register (formal vs everyday) and regional variant differences when relevant. Every example, including table cells, is in the target language with a Russian translation. "mistakes": real wrong sentences in the target language that Russian speakers say because of THIS grammar, never a description and never a correct sentence; "right" differs from "wrong"; say in why_ru what exactly is wrong. "real_life": both phrases mean the same and are about this unit. Explain only what belongs to this topic.
JSON: {"title_ru":"","intro_ru":"1-2 sentences: why this matters in real life","sections":[{"h":"section title in Russian","text_ru":"explanation, 2-6 sentences","table":[["header1","header2"],["row","row"]] or [],"examples":[{"t":"natural target sentence","ru":"Russian"}]}] (2-3 sections),"mistakes":[{"wrong":"typical mistake of Russian speakers","right":"correct","why_ru":""}] (3),"real_life":[{"book":"textbook way","real":"what natives actually say","note_ru":"when/why"}] (3-4),"summary_ru":"3 bullet-style lines, separated by \\n"}`, { timeout: 45000, temperature: 0.5 })
    .then(t => { t = theoryClean(t, lang); cacheSet(THEORY_KEY, k, t); return t; }).finally(() => delete theoryJobs[k]);
}
// «ошибка», которая совпадает с правильным вариантом или написана по-русски, только путает
function theoryClean(t, lang) {
  t.mistakes = (t.mistakes || []).filter(m => m && m.wrong && m.right && norm(m.wrong) !== norm(m.right) && !(CYR.test(m.wrong + m.right) && !JA_RE.test(m.wrong))).map(m => Object.assign(m, { why_ru: whyRu(m) }));
  t.real_life = realLife(t.real_life); t.sections = (Array.isArray(t.sections) ? t.sections : []).filter(x => x && typeof x === 'object');
  t.sections.forEach(x => { x.table = (Array.isArray(x.table) ? x.table : []).filter(Array.isArray); x.examples = Array.isArray(x.examples) ? x.examples : []; x.examples = (x.examples || []).filter(e => e && e.t && !CYR.test(e.t) && (lang !== 'ja' || JA_RE.test(e.t))); });
  return t;
}
async function renderTheory() {
  const ui = +(location.hash.split('/')[1] || 0), u = units()[ui], lang = me().lang, s = L(), still = stay(); if (!u) return (location.hash = '#grammar');
  const k = `${lkey(lang)}:${s.level}:${ui}`;
  let t = cacheGet(THEORY_KEY, k);
  if (!t) {
    setView(spinner('Готовлю понятное объяснение темы…'));
    try {
      t = await fetchTheory(ui); if (!still()) return;
    } catch (e) { if (still()) setView(errorCard(e, 'route()')); return; }
  }
  const say = []; const sp = x => { say.push(x); return `A.sayById(${say.length - 1})`; };
  const html = `
    <div class="row"><a href="#grammar" class="icon-btn">←</a><span class="pill ${lang}">${u[4]} Юнит ${ui + 1} · ${s.level}</span></div>
    <h1>📖 ${esc(t.title_ru || u[0])}</h1><p class="muted">${esc(t.intro_ru || '')}</p>
    ${(t.sections || []).map(sec => `<div class="card"><h3>${esc(sec.h)}</h3><p>${esc(sec.text_ru)}</p>
      ${(sec.table || []).length > 1 ? `<div style="overflow-x:auto"><table class="tbl">${sec.table.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
      ${(sec.examples || []).map(e => `<p onclick="${sp(e.t)}" style="cursor:pointer">🔊 <b>${esc(e.t)}</b><br><span class="small muted">${esc(e.ru)}</span></p>`).join('')}</div>`).join('')}
    ${(t.real_life || []).length ? `<div class="card"><h3>💬 Как говорят в жизни</h3>${t.real_life.map(r => `<div class="list-item"><div><span class="small muted">По учебнику:</span> <s class="muted">${esc(r.book)}</s><br><span class="small muted">В жизни:</span> <b onclick="${sp(r.real)}" style="cursor:pointer">🔊 ${esc(r.real)}</b><div class="small muted">${esc(r.note_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${(t.mistakes || []).length ? `<div class="card"><h3>⚠️ Типичные ошибки</h3>${t.mistakes.map(m => `<div class="list-item"><div><s class="muted">${esc(m.wrong)}</s> → <b style="color:var(--good-d)">${esc(m.right)}</b><div class="small muted">${esc(m.why_ru)}</div></div></div>`).join('')}</div>` : ''}
    ${t.summary_ru ? `<div class="card" style="border-color:var(--lang)"><h3>📌 Коротко</h3><p style="white-space:pre-wrap">${esc(t.summary_ru)}</p></div>` : ''}
    <button class="btn ghost block" onclick="A.refreshTheory('${k}')">🔄 Объяснить иначе</button>`;
  window.__say = say; setView(html);
}
A.refreshTheory = k => { let o = {}; try { o = JSON.parse(localStorage.getItem(THEORY_KEY) || '{}'); } catch { } delete o[k]; lsSet(THEORY_KEY, JSON.stringify(o)); renderTheory(); };
