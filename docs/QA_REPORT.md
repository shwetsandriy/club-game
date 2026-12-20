# Перевірка першої серії

| Команда                  | Результат                                                    |
| ------------------------ | ------------------------------------------------------------ |
| `npm run typecheck`      | TypeScript пройшов у strict mode                             |
| `npm run lint`           | ESLint пройшов                                               |
| `npm run format:check`   | Prettier пройшов                                             |
| `npm run validate:story` | 5 сцен, 211 вузлів, 72 завершені маршрути                    |
| `npm run test`           | 20 пройшли, 0 невдалих                                       |
| `npm run test:coverage`  | 20 пройшли, 0 невдалих                                       |
| `npm run build`          | Vite зібрав `dist/` зі статичними ресурсами й service worker |
| `npm run test:e2e`       | 15 пройшли, 0 невдалих, 1 пропущено за конфігурацією         |

Покриття V8 для рушія, обходу графа, збереження, ресурсів, режисури і компонента Artwork становить 89,15% інструкцій, 85,06% гілок, 89,65% функцій і 93,15% рядків. Окреме порівняння із текстом, вилученим із DOCX, підтвердило 222 точні збіги, включно із запитаннями та варіантами відповідей.

Playwright прогнав production-збірку під `/hotel-story/` у WebKit і Chromium. Меню та вибір перевірено на 320 × 568, 375 × 667, 390 × 844, 393 × 852 і 430 × 932 CSS px. Тести перевірили натискання на діалог, подвійне натискання на варіант відповіді, відновлення до та після вибору, збільшений текст, скасування нової гри, фінал і декодування всіх 17 ілюстрацій. У Chromium також підтверджено офлайн перезавантаження та наявність усіх 17 WebP у кеші. Цей сценарій пропускається в WebKit.

Реальний iPhone, Safari поза емуляцією та встановлення на домашній екран потребують окремого проходження на пристрої.

Обидва браузери завантажили всі запитані накреслення Cormorant Garamond і Lora для літер Ґ, Є, І, Ї, ґ, є, і та ї. Після блокування Google Fonts читабельний шрифт Georgia залишався доступним на 320 × 568. Курсив Lora, довгий опис і багаторядковий вибір перевірено на ігрових екранах. [Огляд дев’яти екранів](../artifacts/redesign/typography-review.jpg)

## Скриншоти WebKit

- [Головне меню](../artifacts/redesign/iphone-webkit/01-menu.png) · [вибір](../artifacts/redesign/iphone-webkit/03-choice.png) · [завершення](../artifacts/redesign/iphone-webkit/04-complete.png)
- [Історія](../artifacts/redesign/iphone-webkit/05-history.png) · [серії](../artifacts/redesign/iphone-webkit/06-episodes.png) · [налаштування](../artifacts/redesign/iphone-webkit/07-settings.png) · [підтвердження нової гри](../artifacts/redesign/iphone-webkit/08-restart.png)
- Локації — [під’їзд до готелю](../artifacts/redesign/iphone-webkit/location-s1.png), [хол](../artifacts/redesign/iphone-webkit/location-lobby.png), [їдальня](../artifacts/redesign/iphone-webkit/location-s2.png), [коридор](../artifacts/redesign/iphone-webkit/location-s3.png), [спальня](../artifacts/redesign/iphone-webkit/location-s4.png), [підвал](../artifacts/redesign/iphone-webkit/location-s5.png)
- Діалоги — [героїня](../artifacts/redesign/iphone-webkit/portrait-heroine-neutral.png), [доглядач](../artifacts/redesign/iphone-webkit/portrait-caretaker-neutral.png), [Агата](../artifacts/redesign/iphone-webkit/portrait-agatha-neutral.png), [Фелікс](../artifacts/redesign/iphone-webkit/portrait-felix-neutral.png), [Морель](../artifacts/redesign/iphone-webkit/portrait-morel-neutral.png)
- Довгий текст — [внутрішні думки](../artifacts/redesign/iphone-webkit/09-thought.png), [опис оповідача](../artifacts/redesign/iphone-webkit/10-long-narration.png)

## Емоції першої серії

Розмічено 70 реплік Софії, 52 Андрія та 31 репліку другорядних персонажів. Додано реакції у 12 описах дій. Після вилучення цих 12 пар полів `character` і `emotion` контрольна сума сценарію збігається з початковою.

Перевірено всі [шість нових виразів](../artifacts/expressions.png), відновлення збереження, повторне використання спрайта, відмову завантаження і швидку зміну образів. На п’яти ширинах перевірено розташування верхніх 30% портрета над діалогом при 25 px. У WebKit і Chromium на 150-й мілісекунді переходу обидва зображення мають однакові координати й розміри та непрозорість 0,5. Кадри WebKit показують реакції [Софії](../artifacts/expressions/iphone-webkit-7.png) та [Андрія](../artifacts/expressions/iphone-webkit-14.png).
