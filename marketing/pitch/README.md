# QAJET · Питч для Алматы

[Открыть PDF](../../apps/web/public/startupbattle/QAJET-pitch.pdf)

Восемь слайдов 16:9. Каждый JPG содержит готовый слайд с текстом и фотографией.
PDF хранит по одному JPG на страницу без повторного сжатия, шрифтов и векторных слоёв.
Файлы 01.jpg по 08.jpg идут в порядке показа.

## Текст и источники

1. Мерч для команды под ключ. От выбора поставщиков до доставки.
2. Сооснователь потратил около двух недель на закупки для события на 200 человек. Бюджет составил 2 млн ₸.
3. Заказчик задаёт тираж, бюджет и срок. QAJET подбирает поставщиков и координирует производство и доставку.
4. Демонстрация сравнения 100 наборов. Разница между вариантами по 1 316 500 ₸ и 1 250 650 ₸ составляет 65 850 ₸. Это [пример из продукта](../../apps/web/app/startupbattle/startupbattle-client.tsx), без обещания экономии.
5. В исследовании спроса участвовали 6 университетов, 2 event-агентства и дочерняя компания банка. Платные заказы этой статистикой не подтверждаются.
6. [Модель launch-1](../../packages/engine/src/economics/index.ts) при закупке на 500 000 ₸ и наценке 25% даёт 625 000 ₸ выручки. После вычета закупки, 30 000 ₸ за 5 часов работы и 7 500 ₸ резерва остаётся 87 500 ₸ до постоянных расходов и налогов. Это гипотеза для проверки.
7. Цели пилота в Алматы включают 5 компаний, 10 заказов и 2 повторных клиента. Приз 500 000 ₸ условный.
8. Ильяс Азелханов и Аружан Каримова. Обсудить набор для команды можно через [@qajet.io](https://www.instagram.com/qajet.io/).

История основателя и данные об исследовании взяты из презентации команды в коммите `ee78976`. Цели и контакт сверены со [страницей питча](../../apps/web/app/startupbattle/page.tsx). Иллюстрации мерча концептуальные. Портреты на финальном слайде созданы по фотографиям из проекта.

## Промты для встроенного ImageGen

Общая часть для всех изображений с выбранным логотипом QAJET в качестве референса. Для последнего слайда дополнительно использованы портреты из `apps/web/public/startupbattle`.

Use case: ads-marketing. A finished 16:9 landscape presentation slide, edge to edge 1920x1080. One image, not a mockup. Creative direction for QAJET: high-contrast studio campaign for premium corporate merchandise. Reference is the exact QAJET logo, reproduce its typography and slash through Q and A precisely, recoloring allowed. Art-directed contemporary Swiss editorial layout. Bold grotesk Cyrillic type, confident tight tracking, clean baselines, strong left margin 6%, excellent legibility, sharp photographic detail, directional lighting. No diagrams, no emojis, no decorative lines, no cards or rounded boxes, no frames, no other type or writing, no long dashes, no watermark. All copy must be spelled exactly as specified in Russian.

### 1

Cover. A deep vivid saturated royal purple seamless studio background, moody violet hard shadows. At upper left, the supplied QAJET wordmark in white, width 25% of slide. Under it, massive white headline, exactly these lines: "Мерч для" / "команды" / "под ключ" (last line fluorescent chartreuse). Under headline neatly typeset small white subtitle "От выбора поставщиков до доставки". On right, a huge luxury photorealistic open black rigid gift box at a dynamic tipped diagonal, colliding slightly with right edge, revealing very tangible precisely folded purple heavyweight T-shirt, pearl steel tumbler with black lid, black notebook with an acid yellow-green elastic strap, vibrant acid lime crinkle paper. Crisp paper grain and textile, hard shadows. A single small white logo from reference foil-stamped on the black notebook. No other lettering. The photo visually dominates the right 55 percent. Beautifully balanced and dramatic.

### 2

Problem slide. Nearly black charcoal seamless backdrop. Right side a beautifully art-directed kinetic photograph: a tangled ball of dozens of dark purple event lanyards with silver clasps and blank chartreuse conference badges. Bold editorial hard light, iconic sculptural silhouette. Top left small white supplied logo. Center-left huge headline exactly "Две недели" in acid yellow-green on first line then "на закупки" in white. Below it in smaller clear white, exactly "Столько времени ушло у сооснователя" / "на подготовку к событию для 200 гостей." At bottom left a bold medium line "Бюджет 2 млн ₸". No quote marks, no labels on badges, no other text.

### 3

Solution. Clean warm off-white seamless background. Entire LEFT half a dramatic fashion campaign photograph of a sculptural vertical stack of precisely folded purple and black heavy cotton tees, matte black baseball cap with a small lime QAJET logo embroidered on it on top, violet boxes at base cropped off lower left. Sharp shadows, screenprinted details, tangible seams. RIGHT half type flush left, with small supplied purple logo above it. Typeset huge headline on two lines first "Одна заявка." black, then "Один подрядчик." saturated purple. Beneath, in clear medium black type, exact text "Вы задаёте тираж, бюджет и срок." then "Мы подбираем поставщиков, следим" then "за производством и доставкой." No additional type.

### 4

Make a striking number-driven demonstration slide. Rich ultraviolet purple background, high contrast. Small white supplied logo top left. Editorial still life in right 38 percent: extreme close-up of two identical matte silver thermo bottles with jet black lids, one leaning across the other, physically real, lime identification band on one, directional hard shadows, items cropped at right. Use generous empty space behind copy. Left large white headline "Сравним полную" / "цену 100 наборов". Directly below two smaller but legible left aligned white lines of text: "Вариант А     1 250 650 ₸" and "Вариант Б     1 316 500 ₸". Below the lines the dominant oversized lime type "65 850 ₸" then medium white caption "разницы с учётом работ и доставки". Small white bottom-left note: "Демонстрационный расчёт". Double-check every single digit. No other text.

### 5

Very dark near black background. Right side striking macro studio photo of brightly saturated purple textile canvas tote bag with fluorescent yellow-green woven handles. Peeking out are a rolled black tee and a chrome flask. Editorial confident fashion styling. Upper left small white supplied logo. Left side white large heading "Наборы для новичков" / "и участников событий". Below in bold acid yellow-green huge typography "9 организаций" and immediately below this the smaller white text "участвовали в исследовании спроса." A short white text block below: "6 университетов, 2 event-агентства" / "и дочерняя компания банка." Exact copy. No other letters, no other numbers.

### 6

Unit economics slide. Warm near-white studio seamless backdrop. Huge high-end photorealistic close-up of tightly rolled printed purple packing tape with bold repeated white reference QAJET logo angled diagonally at the right edge. High contrast hard shadow. Left 62 percent for editorial typography. Top left small purple supplied logo. Headline in bold black "Экономика заказа". Medium black letters directly below: "Модель с наценкой 25%". Then two medium large lines in black: "Закупка     500 000 ₸" / "Выручка     625 000 ₸". Below enormous purple figure "87 500 ₸" and a readable black caption on two lines "остаётся после оплаты труда" / "и резерва на потери." No additional words. Check every digit.

### 7

Bold full-bleed acid yellow-lime background with black typography. A dramatic black and violet photo of a tall dynamic stack of matte black shipping cartons sealed with violet packing tape with white QAJET wordmarks on right, cropped off the right edge, strong diagonal hard shadows. Top left small black supplied logo. Top third bold type "Цели пилота в Алматы". Very large stacked black type, left aligned: "5 компаний" / "10 заказов" / "2 повторных клиента". Then below in smaller black type "Если выиграем 500 000 ₸, направим их" / "на образцы, логистику и проверку спроса." No other marks or numbers. All copy must be spelled exactly as specified in Russian.

### 8

Closing slide. Saturated royal purple studio seamless backdrop. Photorealistic montage using the two supplied actual cut-out portraits. Keep both people exactly as provided, same faces, hair, natural poses and black clothes, no changes to identity, no added people. Place both founders side by side on RIGHT half, male left then female right, head to waist cropped by bottom edge. Small white supplied wordmark upper left. Bold white headline large on left exactly "Обсудим набор" / "для вашей" / "команды?" Below large bold fluorescent lime contact "@qajet.io". Under contact, smaller white left aligned founder credits as three lines exactly "Сооснователи QAJET" / "Ильяс Азелханов" / "Аружан Каримова". No extra letters or text. No quotes.
