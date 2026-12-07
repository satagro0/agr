САЙТИ АГРОПІДПРИЄМСТВА «Зелена Нива» (Vercel + база даних Postgres)

СТРУКТУРА
index.html, css/style.css, js/app.js  - сайт і адмін-панель
api/*.js        - серверна частина (працює на Vercel сама)
package.json    - залежності

ЯК ПІДКЛЮЧИТИ (один раз)
1. GitHub: завантажте ВСІ файли цього проєкту в репозиторій (з папками api, css, js).
2. Vercel -> ваш проєкт -> вкладка Storage -> Create Database -> Neon (Postgres)
   -> підключіть до цього проєкту (Connect Project, усі середовища).
   Vercel сам додасть змінну DATABASE_URL. Таблиці та товари створяться самі.
3. Vercel -> проєкт -> Settings -> Environment Variables:
   ADMIN_PASSWORD = ваш надійний пароль адміністратора (обов'язково)
   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID = для повідомлень у Telegram (необов'язково)
4. Deployments -> останній деплой -> ⋯ -> Redeploy.
5. Відкрийте сайт, зробіть замовлення, а в розділі «Адмін» введіть ADMIN_PASSWORD.

TELEGRAM
Створіть бота в @BotFather (отримаєте токен). Напишіть боту будь-яке повідомлення,
а свій chat_id дізнайтесь у @userinfobot.

ЩО ЗМІНИТИ В ПЕРШУ ЧЕРГУ
- Телефон, пошта, адреса: js/app.js, функції home() і contacts().
- Назва компанії: index.html та js/app.js.
- Кольори: css/style.css, змінні на початку..
