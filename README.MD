# Админка Task Manager

Панель Refine для администраторов Task Manager.

## Локальный запуск

1. В локальном `.env` бэкенда укажи `ADMIN_FRONTEND_ORIGIN=http://localhost:5174` и запусти NestJS.
2. Установи зависимости командой `npm ci` и запусти `npm run dev`.
3. Открой `http://localhost:5174` и войди под аккаунтом с ролью `ADMIN`.

По умолчанию панель обращается к `http://localhost:3001/api`. Для другого адреса задай `VITE_API_URL` в локальном окружении панели.

`npm run build` проверяет типы и собирает проект. `npm run lint` запускает ESLint.
