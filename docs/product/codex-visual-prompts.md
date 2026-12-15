# Промты для Codex: визуал QAJET

Codex рисует картинки встроенным навыком `imagegen`, затем сам ставит их на страницу и анимирует кодом.
Видео он не генерирует: для этого в конце есть отдельный блок V.

**Как пользоваться**

1. Откройте Codex в папке проекта и отправьте:
   `Прочитай docs/product/codex-visual-prompts.md. Выполни блок 0 и остановись, покажи результат.`
2. Когда стиль понравится, отправляйте по одному блоку: `Выполни блок 1 из docs/product/codex-visual-prompts.md`.
3. Не запускайте все блоки сразу. Если стиль уйдёт в сторону, переделывать придётся всё.

**Порядок:** 0 → 1 → 2 → 5 → 3 → 4, затем остальные. Блоки 0, 1, 2 и 5 меняют впечатление сильнее всего.

| Блок | Где | Что получится |
| --- | --- | --- |
| 0 | - | Эталон стиля, от него зависят остальные |
| 1 | Главная, первый экран | Набор в объёме: предметы слетаются и следят за курсором |
| 2 | Главная и `/collections` | Три фотореалистичных набора вместо SVG |
| 3 | Главная, «Один набор - четыре производства» | Объёмный разобранный набор |
| 4 | Главная, «Почему это проще» | Макросъёмка вышивки, гравировки и печати |
| 5 | Главная, последний блок | Тёмная сцена с лаймовым светом |
| 6 | Вход и восстановление пароля | Изображение рядом с формой |
| 7 | Страница 404 | Пустая коробка |
| 8 | Кабинеты, пустые состояния | Четыре спокойных предмета |
| 9 | Ответ поставщика и приёмка заказа | Картинка успеха |
| 10 | Ссылки в мессенджерах | Новая картинка 1200×630 |
| V | Соцсети и первый экран | Промты для видео |

**Не трогаем:** таблицы, планы, сравнение вариантов, документы, финансы и снимки интерфейса в шагах.
Там картинка мешает работе, а снимок настоящего экрана убеждает лучше рисунка.

---

## Общие правила (действуют для каждого блока)

Перед работой прочитай `agents.md` и §12 в `docs/product/qajet-master-spec.md`. Работай в новой ветке
`codex/visual-<номер блока>`. Не делай push и merge, не меняй тексты страниц.

**Генерация**

- Используй встроенный `image_gen`: один вызов на одну картинку. Не переходи на CLI и платный API.
- К каждому промту добавляй «Стиль» ниже дословно и прикладывай эталон из блока 0 как style reference.
- Сделай 2 варианта ключевой картинки, выбери лучший, объясни выбор одной фразой.
- Исходники храни вне git. В проект клади готовые файлы: `apps/web/public/visual/<блок>/`.

**Стиль (вставлять в каждый промт)**

```text
Style: premium studio product photography look, photoreal 3D render, medium-format camera, 85 mm lens,
three-quarter view from slightly above. Large softbox key light from upper left, thin cool rim light
from the right, soft contact shadows. Tactile materials: matte rigid cardboard, brushed steel, soft-touch
paper, heavy cotton with visible weave.
Palette: violet #6859CB, pale lilac #EDEBFB, ink #14141A, white. Acid lime #D6FF3F only in dark scenes.
Objects float in calm, precise balance, generous negative space, crisp focus on the subject.
Constraints: no text, no letters, no numbers, no logos, no watermark, no real brands, no people, no hands,
no flags, no money. Printed areas stay blank and clean.
Avoid: plastic toy look, neon cyberpunk, lens dirt, confetti, clutter, warped geometry, extra objects.
```

**Логотип.** Генератор искажает буквы, поэтому места под логотип остаются пустыми. Не накладывай знак
кодом на наклонную поверхность, если он заметно не совпадает с перспективой.

**Подготовка файлов**

- Прозрачный фон проси у `image_gen` напрямую. Проверь альфа-канал на белом и на чёрном: не должно быть ореола.
- Формат WebP, две ширины: 640 и 1280 px. Цель: до 120 КБ на слой, до 350 КБ на весь первый экран.
- Service worker предзагружает каждый `webp` из `public/`. Сначала исключи `visual/**` из
  `globPublicPatterns` в `apps/web/next.config.ts` и дополни тест `/sw.js` в `public-smoke.spec.ts`.
- Первый экран грузи сразу (`fetchPriority="high"`), остальное через `loading="lazy"`. Всегда задавай
  `width` и `height`, чтобы страница не прыгала.

**Анимация**

- Анимируй только `transform` и `opacity`. Движение играет один раз или отвечает на курсор и прокрутку.
  Бесконечных циклов нет.
- Свет, тени и блики живут внутри картинки. Карточки, кнопки и фон остаются плоскими, как требует §12.
- При `prefers-reduced-motion` показывай готовый финальный кадр. На тач-экранах отключи слежение за курсором.
- Бери примитивы из `packages/ui/src/motion`. Новых библиотек не добавляй.

**Честность.** Это примеры, а не фотографии выполненных заказов. Не подписывай их «наши работы» и не убирай
со страницы фразу «Примеры для планирования».

**Готово, когда** прошли `pnpm lint`, `pnpm typecheck`, `pnpm test`, сборка и `public-smoke`,
`program-brief` в Playwright; сделаны снимки 375, 768 и 1440 px; нет горизонтальной прокрутки; текст читается
с контрастом не ниже 4.5:1. Покажи снимки до и после, вес файлов и итоговые промты.

---

## Блок 0. Эталон стиля

Задача: найти один стиль для всех остальных картинок. Код не меняй.

```text
Use case: product-mockup
Asset type: style reference for a whole website, 3:2 landscape
Primary request: an open premium welcome kit for a new employee, arranged as a floating still life.
Subject: a rigid violet gift box with its lid lifted, a brushed steel thermal bottle with a black cap, a white
soft-touch notebook with a violet elastic band, a folded heavyweight ink-black T-shirt.
Scene/backdrop: seamless pale lilac studio background.
Composition: the box is the anchor at the bottom, the other three objects hover above it in a gentle arc,
clearly separated, nothing cropped.
```

Сделай 3 варианта с разным светом: мягкий дневной, контрастный студийный, вечерний с лиловым отсветом.
Сохрани их вне git, покажи мне и **жди моего выбора**.

## Блок 1. Первый экран главной

Где: `apps/web/app/page.tsx`, секция `.hero`, вместо `<Kit program="welcome" />`.

Сначала сгенерируй сцену целиком, затем четырьмя правками вырежи из неё отдельные слои. Так свет и ракурс
совпадут.

```text
Use case: product-mockup
Asset type: website hero, square 1:1, transparent background
Input images: Image 1: style reference chosen in block 0
Primary request: the same welcome kit as one floating composition on a genuinely transparent background.
Composition: open violet box lower centre, steel bottle upper left tilted 12 degrees, white notebook upper right
tilted -10 degrees, folded black T-shirt rising from the box. Every object fully visible, 8% margin on all sides.
```

Правка для каждого слоя (`box`, `bottle`, `notebook`, `shirt`):

```text
Use case: background-extraction
Input images: Image 1: edit target
Primary request: keep only the <box | bottle | notebook | shirt>. Remove everything else.
Constraints: keep exactly the same position, scale, angle, lighting and canvas size. Rebuild hidden parts
naturally. Genuinely transparent background, no shadow from removed objects.
```

Анимация:

1. При загрузке предметы по очереди вылетают из коробки на свои места: 700 мс, шаг 60 мс,
   `cubic-bezier(0.2, 0.8, 0.2, 1)`.
2. За курсором слои сдвигаются на разную глубину: коробка до 4 px, футболка до 8, блокнот до 14, бутылка до 20.
3. По стали бутылки один раз проходит блик: полупрозрачная полоса движется через `translateX`, форма ограничена
   `mask-image` по слою бутылки.
4. При прокрутке набор мягко складывается обратно в коробку.

Заголовок и кнопка видны сразу и не ждут картинку.

## Блок 2. Три набора

Где: `apps/web/app/page.tsx`, раздел «Для кого собираем?», и `apps/web/app/collections/_brief-builder.tsx`.
Замени содержимое компонента `Kit`, чтобы обе страницы обновились вместе. Фон прозрачный, 4:3.

```text
Use case: product-mockup
Asset type: category card image, 4:3, transparent background
Input images: Image 1: style reference
Primary request: compact welcome kit: closed violet rigid box standing behind, steel bottle and white notebook
leaning against it.
Composition: tight group, centred, same camera height and same ground line as the other two category images.
```

```text
Use case: product-mockup
Asset type: category card image, 4:3, transparent background
Input images: Image 1: style reference
Primary request: event merchandise: an ink-black heavyweight T-shirt floating as if worn by an invisible body,
a matching black cap with a lime underside of the visor in front of it, a small blank roll-up banner behind.
Composition: tight group, centred, same camera height and same ground line as the other two category images.
```

```text
Use case: product-mockup
Asset type: category card image, 4:3, transparent background
Input images: Image 1: style reference
Primary request: corporate holiday gift: a warm terracotta rigid box tied with a cream fabric ribbon, lid slightly
open, tissue paper inside, a ceramic mug and a small candle beside it.
Constraints: no Christmas tree, no religious or national symbols, suitable for any company holiday.
Composition: tight group, centred, same camera height and same ground line as the other two category images.
```

Анимация: при наведении и при фокусе с клавиатуры набор приподнимается на 10 px и поворачивается на 3°,
по нему один раз проходит блик. На странице `/collections` при смене повода новый набор проявляется за 240 мс.

## Блок 3. Один набор - четыре производства

Где: `apps/web/app/_landing/kit-anatomy.tsx`, слои `box`, `notebook`, `tumbler`, `shirt`. Холст 4:5.
Сохрани `data-layer`, раскрывающийся список и затемнение остальных слоёв: их проверяет тест.

```text
Use case: product-mockup
Asset type: exploded product view, portrait 4:5, transparent background
Input images: Image 1: style reference
Primary request: an exploded vertical stack of one welcome kit, seen in isometric view. From bottom to top:
open white rigid box, violet notebook, steel and white tumbler with violet lid, folded white T-shirt.
Composition: all four on one vertical axis, equal gaps, no overlap, consistent isometric angle.
```

Затем вырежи четыре слоя той же правкой, что в блоке 1.

Анимация: при прокрутке закрытый набор раскладывается на слои. Открытая часть списка остаётся яркой и
приближается до `scale(1.04)`, остальные слои отступают до `opacity: 0.22`.

## Блок 4. Качество вблизи

Где: `apps/web/app/page.tsx`, раздел `#why`, полоса из трёх изображений под списком. Фон непрозрачный, 4:5.
Новых обещаний о качестве в текст не добавляй. Подписи: «Вышивка», «Гравировка», «Печать».

```text
Use case: product-mockup
Asset type: macro detail, portrait 4:5
Input images: Image 1: style reference
Primary request: extreme macro of violet thread embroidery on heavy ink-black cotton: a simple abstract arrow
shape, individual threads catching the light.
Composition: shallow depth of field, the stitched edge runs diagonally, calm dark area at the bottom.
```

```text
Use case: product-mockup
Asset type: macro detail, portrait 4:5
Input images: Image 1: style reference
Primary request: extreme macro of fresh laser engraving on brushed steel: a simple abstract arrow shape, fine
metal grain, one thin violet reflection.
Composition: shallow depth of field, the engraved edge runs diagonally, calm dark area at the bottom.
```

```text
Use case: product-mockup
Asset type: macro detail, portrait 4:5
Input images: Image 1: style reference
Primary request: extreme macro of a screen-printing squeegee pulling thick violet ink across a fine mesh,
glossy wet ink ridge in sharp focus.
Composition: shallow depth of field, the ink line runs diagonally, calm dark area at the bottom.
```

Анимация: картинка внутри рамки медленно сдвигается при прокрутке (`scale(1.12)` → `scale(1)`), рамка стоит на
месте. На телефоне изображения идут горизонтальной лентой с привязкой к краю.

## Блок 5. Последний экран главной

Где: `apps/web/app/page.tsx`, секция `cta-heading`, вместо `<Kit program="team-gifts" />`. Фон секции `#14141A`.

```text
Use case: product-mockup
Asset type: dark call-to-action visual, 4:3, transparent background
Input images: Image 1: style reference
Primary request: a closed ink-black rigid box with its lid just starting to open, intense acid-lime light
spilling from inside and raking across the edges of a bottle and a notebook beside it.
Lighting: dark scene, lime light is the only strong source, faint violet rim light behind.
Constraints: the light fades to full transparency before the canvas edge, no hard cut.
```

Сделай второй кадр правкой первого: тот же ракурс, крышка закрыта, света нет.

Анимация: когда блок входит в экран, закрытый кадр за 600 мс плавно сменяется открытым, один раз.
Сейчас картинка скрыта на телефоне. Покажи её и там, под кнопками, если страница не станет тяжелее на 80 КБ.

## Блок 6. Вход и пароль

Где: `/login`, `/auth/recover`, `/auth/set-password`. От 1024 px экран делится пополам: форма слева, картинка
справа. На телефоне остаётся только форма. Серверные действия и `force-dynamic` не меняй.

```text
Use case: product-mockup
Asset type: login side panel, portrait 3:4
Input images: Image 1: style reference
Primary request: a precise stack of matte boxes in violet, lilac, white and ink, the top one slightly rotated,
standing on a seamless lilac floor in long morning light.
Composition: the stack sits in the lower right third, large calm empty area at the top left.
```

Анимация: одно проявление за 420 мс. Форма доступна сразу и не ждёт картинку.

## Блок 7. Страница 404

Где: `apps/web/app/not-found.tsx`, над текстом. Фон прозрачный, 1:1.

```text
Use case: product-mockup
Asset type: 404 page illustration, square, transparent background
Input images: Image 1: style reference
Primary request: an open empty violet rigid box seen from above, its lid leaning beside it, one sheet of lilac
tissue paper inside, nothing else. Quiet, slightly humorous mood.
```

Анимация: крышка один раз съезжает с коробки. Для этого вырежи крышку отдельным слоем.

## Блок 8. Пустые состояния кабинетов

Где: покупатель (`/buyer`, `/buyer/messages`, `/buyer/analytics`) и поставщик (`/supplier`). Размер на экране
до 160 px. Админку и консьержа не трогай: там работают весь день, картинки мешают. Оставь текущий текст и
кнопку. Если кнопки нет, предложи её отдельно, не добавляй молча.

```text
Use case: product-mockup
Asset type: small empty-state object, square, transparent background
Input images: Image 1: style reference
Primary request: <SUBJECT>
Composition: single object, centred, readable at 120 px, simple silhouette, very soft shadow.
```

Подставь по очереди вместо `<SUBJECT>`:

- заказы: `one flat unfolded violet cardboard box, ready to be assembled`
- сообщения: `one blank lilac envelope, slightly open, with a blank white card inside`
- аналитика: `three matte blocks of rising height in lilac, violet and ink`
- заявки поставщика: `one blank white clipboard with a violet clip`

Анимации нет.

## Блок 9. Картинка успеха

Где: `apps/web/app/rfq/respond/[token]/_public-response.tsx` (КП отправлено) и подтверждённая приёмка заказа
у покупателя. Показывай только после ответа сервера. При ошибке и при повторном открытии ссылки старый экран
остаётся без изменений.

```text
Use case: product-mockup
Asset type: success state, square, transparent background
Input images: Image 1: style reference
Primary request: a closed violet rigid box with a neat lilac paper band, a simple embossed check mark on the lid,
standing upright in clean light. Calm and confident, not festive.
```

Анимация: коробка один раз опускается на место за 420 мс.

## Блок 10. Картинка для ссылок

Где: `apps/web/app/opengraph-image.png`, исходник `tools/figures/og.html`. Размер 1200×630.

```text
Use case: ads-marketing
Asset type: social link preview background, 1200x630 landscape
Input images: Image 1: style reference; Image 2: final hero composition from block 1
Primary request: the same floating welcome kit on a seamless pale lilac background.
Composition: the kit occupies the right 40% of the frame, the left 60% stays empty and even for a headline.
```

Заголовок набирай в `og.html` кодом, не генератором. Обнови `opengraph-image.alt.txt`, если изменится состав.

---

## Блок V. Видео (не для Codex)

Откройте сервис, который делает видео из картинки (Veo, Kling, Runway и похожие), и загрузите готовый кадр.
Готовый файл отдайте Codex: он сожмёт его и поставит на сайт.

**Первый экран**, исходный кадр из блока 0, 6 секунд, 16:9:

```text
Locked camera. The violet box lid lifts slowly, the bottle, notebook and T-shirt rise out one after another and
settle into a floating arc. A soft highlight travels across the steel bottle. Slow, precise, weightless motion
that comes to a complete stop. No camera shake, no new objects, no text, no morphing, shapes stay rigid.
```

**Последний экран**, исходный кадр из блока 5, 5 секунд, 4:3:

```text
Locked camera, dark scene. The black box lid opens a few centimetres and acid-lime light gradually spills out,
raking across the bottle and notebook. Fine dust drifts in the light. Ends on a still frame. No text, no flicker,
no morphing.
```

**Соцсети**, кадр гравировки из блока 4, 5 секунд, 9:16:

```text
Extreme macro, slow lateral slide. A fine laser point travels along brushed steel and leaves a clean engraved
line, tiny sparks, shallow depth of field. No text, no hands, no logo.
```

Промт для Codex, когда видео готово:

```text
Поставь ролик <путь> на первый экран главной вместо слоёв блока 1. Сожми ffmpeg до 1,5 МБ, H.264, без звука,
сделай WebP-постер из последнего кадра. Ролик играет один раз и замирает. При prefers-reduced-motion и экономии
трафика показывай только постер. Не добавляй ролик в предзагрузку service worker. Общие правила из
docs/product/codex-visual-prompts.md действуют полностью.
```
