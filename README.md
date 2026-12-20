# Готель для кінця світу

Мобільна романтична візуальна новела українською. У прототипі доступна повна перша серія «Порожній номер» із п’ятьма сценами, п’ятьма виборами та 12 варіантами відповіді.

## Локальний запуск

Потрібні Node.js 22.13+ або 24 та npm 11. Стек складається з React, TypeScript, Vite і Zod. Для перевірок використовуються Vitest, React Testing Library, Playwright, ESLint і Prettier.

```sh
npm ci
npm run dev
```

Щоб перевірити готову збірку, виконайте `npm run build`, а потім `npm run preview`. Результат збірки міститься в `dist/`.

## Перевірки

```sh
npm run typecheck
npm run lint
npm run format:check
npm run validate:story
npm run test
npm run test:coverage
npx playwright install chromium webkit
npm run test:e2e
```

Перед Playwright зберіть актуальний `dist/`. Результати перевірок наведено в [QA_REPORT.md](docs/QA_REPORT.md).

## Як продовжити розробку

- [Емоції, додаткові образи та позиції персонажів](docs/CHARACTER_EXPRESSIONS.md).

- [Архітектура та збереження](docs/ARCHITECTURE.md).
- [Як створити сцену, вибір або серію](docs/STORY_FORMAT.md).
- [Як додати персонажа, фон або портрет](docs/ASSET_GUIDE.md).
- Персоналізація редагується в [src/story/personalization.ts](src/story/personalization.ts). Поточні імена й напій є тимчасовими значеннями.

## GitHub Pages

Зберіть `dist/` і вручну опублікуйте вміст цієї папки через GitHub Pages, коли подарунок буде готовий. Vite використовує відносні шляхи. Маніфест і service worker мають область дії в межах папки гри. Після першого відкриття production-збірки service worker кешує її файли. На iPhone гру можна додати через меню «Поділитися» в Safari.
