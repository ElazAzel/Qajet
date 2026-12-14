# Схемы и симуляции

Исходники наглядных материалов по [аудиту рынка](../../docs/product/market-audit-2026-12-14.md).

| Что | Чем сделано | Как пересобрать |
| --- | --- | --- |
| Схема набора на главной, четыре слоя SVG | геометрия [Anatomy](https://github.com/wheresryan22/anatomy), `1482e84`, MIT, копия одного файла в `vendor/` | `node tools/figures/kit-anatomy/build.mjs` |
| Симуляция линии закупки | [Factory](https://github.com/airsuphq/factory-skill), `9fde755`, MIT, в репозиторий не копируется | в папке навыка: `node scripts/check.mjs <путь>/procurement-line/spec.js --days 60` для цифр, `node scripts/build.mjs <путь>/spec.js line.html` для страницы |
| Ролик «Один набор», 30 секунд, 9:16, без звука | сценарная схема [Anima](https://github.com/rajendrakrdangi/anima), `e0bfc07`; кадры рисует свой код | `node tools/figures/kit-film/render.mjs out.mp4` |
| Разбор печати и цены тиража | принципы [Teardown](https://github.com/elvarofficial/teardown), `a91262a`; код свой, без 3D | открыть `print-teardown/index.html` |

Цены в разборе печати условные (`ASSUMPTION`). До публикации на сайте их нужно сверить с поставщиком.

`vendor/iso-kit.mjs` взят без изменений. Обновлять его только целиком, вместе с `LICENSE`.

Минуты в `procurement-line/spec.js` взяты из генератора демо-данных. Сроки ожидания помечены как
`ASSUMPTION`: после первых десяти заказов их нужно заменить замерами.
