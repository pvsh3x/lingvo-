# Lingvo — английский и испанский (личная версия)

Статичное PWA-приложение без сервера: index.html, styles.css, js/*.js (по разделам), sw.js, manifest.json, иконки.
Данные хранятся в браузере каждого телефона (localStorage). ИИ: ключ Google Gemini API (бесплатный уровень)
или любой OpenAI-совместимый API; ключ вводится в настройках и хранится только на устройстве.

Хостинг: любой статический HTTPS-хостинг (GitHub Pages, Netlify, Cloudflare Pages). Сборка не нужна.

## Автотесты

17 тестов в `tests/` открывают приложение в Chromium (ответы Gemini подменены) и проверяют уроки, карточки, разговор, озвучку, сервер синхронизации и новые разделы. На GitHub они запускаются сами при каждом обновлении `main` (вкладка Actions). Локально:

```
npm i --no-save --prefix /tmp/pw playwright && /tmp/pw/node_modules/.bin/playwright install chromium
(cd server && npm ci)
NODE_PATH=/tmp/pw/node_modules node tests/run.js          # все
NODE_PATH=/tmp/pw/node_modules node tests/run.js test24   # один
```
