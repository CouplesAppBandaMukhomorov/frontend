# Фронтенд

Приложение React/Vite находится в `we-together/`. Для локального запуска выполните
там `npm ci` и `npm run dev`. Укажите в `VITE_API_URL` адрес API без `/api/v1`;
пример — в `we-together/.env.example`.

## CI/CD

Пайплайн `.github/workflows/ci-cd.yml` проверяет pull request и push в `main`:
на Node.js 22 выполняет `npm ci`, сборку и тест переключения релиза.
После успешного push в `main` он загружает полученный `dist/` по SSH на ВМ и
активирует релиз. Ручной запуск через `workflow_dispatch` публикует релиз только
при запуске из `main`.

Для окружения GitHub `production` нужны следующие **секреты**:

| Имя | Значение |
| --- | --- |
| `SSH_HOST` | Адрес общей ВМ фронтенда и API |
| `SSH_PORT` | Порт SSH |
| `SSH_USER` | Пользователь с правом записи в `/var/www/coupled` |
| `SSH_PRIVATE_KEY` | Приватный SSH-ключ этого пользователя |
| `SSH_KNOWN_HOSTS` | Проверенная запись с публичным SSH-ключом сервера |

Добавьте **переменную репозитория** `VITE_API_URL` со значением
`https://api.coupled.ru`. Vite встраивает этот публичный адрес в сборку; при
отсутствии переменной или другом значении сборка не запустится. Проверьте, что
`CORS_ORIGINS` бэкенда содержит `https://coupled.ru`. Перед добавлением
`SSH_KNOWN_HOSTS` сверьте отпечаток ключа сервера по доверенному каналу. Для
нестандартного SSH-порта запись использует форму `[host]:port`.

## Первичная настройка общей ВМ

Фронтенд и API работают на одной ВМ. Один nginx-конфиг из репозитория бэкенда
обслуживает `coupled.ru`, `www.coupled.ru` и `api.coupled.ru`. Установите его по
`deploy/nginx/README.md` репозитория бэкенда. Там же описан сертификат на все
три домена. Для фронтенда nginx читает `/var/www/coupled/current`.

На ВМ установите `rsync` и `curl`, затем подготовьте каталог для пользователя из
секрета `SSH_USER` (здесь — `grib`):

```bash
sudo apt install -y rsync curl
DEPLOY_USER=grib
sudo install -d -o "$DEPLOY_USER" -g www-data -m 755 \
  /var/www/coupled /var/www/coupled/releases
```

Перед первым деплоем фронтенда должны работать HTTPS nginx и сертификат
`coupled.ru`: скрипт проверяет новый релиз через локальный HTTPS. Ссылка `current`
создаётся при первом деплое; до него главная страница отвечает 404. В GitHub
окружении `production` фронтенда укажите SSH-доступ к той же новой ВМ, что и у
бэкенда.

При деплое сборка помещается в отдельный каталог внутри
`/var/www/coupled/releases/`, затем ссылка `current` переключается атомарно.
Скрипт проверяет `/` и `/login` через локальный HTTPS nginx и при ошибке
возвращает прежний релиз. Ручной откат:

```bash
cd /var/www/coupled
PREVIOUS_RELEASE_ID=... # имя нужного каталога в releases/
ln -s "releases/$PREVIOUS_RELEASE_ID" .current-rollback
mv -Tf .current-rollback current
```

Скрипт сохраняет активный релиз, предыдущий и три последних автоматических
релиза. Каталог `legacy` автоматически не удаляется.
