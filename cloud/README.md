# Тестовый стенд приёма заявок

Отдельный Worker `timekeeper-staging` со своей базой `timekeeper-staging-leads` и адресом на workers.dev. Домен, DNS, main, живой сайт и нынешняя функция Яндекса не затрагиваются. `FORWARD_URL` не задан, никуда ничего не пересылается. Инструмент: wrangler 4.176.2.

**Внешнее развёртывание только после разрешения владельца.**

1. `tools/dist.sh staging` собирает `dist/` (519 файлов, 38 МБ; тесты, отчёты, схема и код обработчика туда не входят; поисковикам закрыто)
2. `wrangler d1 create timekeeper-staging-leads`, полученный id вписать в `cloud/wrangler.staging.jsonc`
3. `wrangler d1 execute LEADS --remote -c cloud/wrangler.staging.jsonc --file db/requests.sql`
4. `wrangler deploy -c cloud/wrangler.staging.jsonc`
5. `STAND=https://<адрес стенда> WRANGLER=wrangler node tests/stand.mjs`, затем заявка руками с iPhone в Safari: главная и Mini
6. убрать стенд: `wrangler delete -c cloud/wrangler.staging.jsonc` и `wrangler d1 delete timekeeper-staging-leads`

Локально то же самое без аккаунта: `wrangler d1 execute LEADS --local …`, `wrangler dev --local --port 8790 …`, затем `STATE=<папка> node tests/stand.mjs`.

Почему не Pages: `wrangler` 4.176.2 на конфигурации Pages отвечает `does not support "ratelimits"`, то есть LIMITER там не включился бы, а обработчик без него молча работает без ограничения.
Счётчик частоты у Cloudflare приблизительный и свой в каждом дата-центре: это защита от потока, не точный предел.
