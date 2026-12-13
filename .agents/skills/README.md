# Навыки агентов для QAJET

Сторонние инструкции, скопированные из открытых репозиториев с закреплённой
версией. Исполняемых скриптов в них нет. Правила проекта (`agents.md`,
спецификация, ADR) важнее любого навыка.

| Навык | Для чего | Источник и коммит |
| --- | --- | --- |
| `emil-design-eng` | Детали интерфейса и взаимодействия | emilkowalski/skills `8660ace` |
| `review-animations` | Ревью анимаций (вызывать явно) | emilkowalski/skills `8660ace` |
| `animation-performance` | Плавность анимаций | emilkowalski/skills `8660ace` |
| `break-ui` | Проверка экранов на худших данных | emilkowalski/skills `8660ace` |
| `fix-layout-shift` | Скачки вёрстки (CLS) | emilkowalski/skills `8660ace` |
| `web-design-guidelines` | Доступность и правила веб-интерфейсов | vercel-labs/agent-skills `18e8440` |
| `seo-audit` | SEO-аудит публичных страниц | coreyhaines31/marketingskills `64d38bd` |
| `schema` | Разметка Schema.org | coreyhaines31/marketingskills `64d38bd` |

Общий дизайн-аудит делает плагин Codex Impeccable. Второй навык, задающий
визуальный стиль, намеренно не добавлен: они противоречат друг другу.

Примеры сайтов Awwwards доступны через MCP-сервер `awwwards` (`.codex/config.toml`).
Он даёт идеи и приёмы; цвета, шрифт и правила движения задаёт §12 спецификации.
