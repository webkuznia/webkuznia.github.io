# Сайт веб-студии (Jekyll, GitHub Pages)

Двуязычный сайт: украинский в корне (`/services/`), английский в `/en/` (`/en/services/`).

## Где что лежит

| Что | Файл |
|---|---|
| Название студии, контакты, baseurl | `_config.yml` |
| Все тексты EN / UK | `_data/en.yml`, `_data/uk.yml` |
| Кейсы (портфолио) | `_data/cases.yml` + картинки в `assets/work/` |
| Шапка / подвал | `_includes/header.html`, `_includes/footer.html` |
| Разметка страниц (общая для обоих языков) | `_includes/pages/*.html` |
| Сами страницы (только front matter) | `index.html`, `services/index.html`, … `en/…` |
| Стили / скрипты | `assets/css/main.css`, `assets/js/main.js` |

Чтобы поменять текст, правьте YAML: разметку трогать не нужно.

## Новый кейс

1. Скриншоты: `assets/work/<id>.webp` (1280×800, первый экран) и, по желанию, `assets/work/<id>-long.webp`
   (ширина 960, длинная страница: она прокручивается в рамке при наведении).
2. Добавьте блок в `_data/cases.yml` (`long: true`, если есть длинный скриншот; `featured: true`, чтобы кейс попал на главную).
3. В `_data/en.yml` / `uk.yml` обновите «15» в `work.more` и `work_page.hero`.

## Публикация на GitHub Pages

- Репозиторий `webkuznia/webkuznia.github.io`, `baseurl: ""`, сайт: `https://webkuznia.github.io/`.
- Репозиторий с другим именем (например `website`): `baseurl: "/website"`.
- Settings → Pages → Deploy from a branch → `main` / root. Jekyll GitHub соберёт сам.

## Локальный просмотр без Ruby

```
cd _dev
npm install
npm run preview
```

Откроется `http://localhost:4000`. Это упрощённый рендер на liquidjs, только для проверки; на GitHub сайт собирает настоящий Jekyll.

## Что заполнить до запуска

- Логотип: `assets/logo/` (SVG + аватар 512 px для GitHub), знак в шапке: `_includes/logo-mark.html`.
- Цены в `pricing_page` — ориентировочные, поставьте свои.
