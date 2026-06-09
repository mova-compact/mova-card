# MOVA Business Page Generator Skill v1.1

## Назначение

Создать Cloudflare-hosted страницу бизнеса на основе MOVA Card и заранее классифицированных референсных материалов.

Главная цель страницы:

```text
Сделать бизнес понятным человеку.
Сделать бизнес обнаруживаемым для ИИ.
```

Страница не является источником истины.

Источник истины:

```text
MOVA Card
```

Страница является визуальной и поисковой проекцией MOVA Card.

---

# Канонический принцип

```text
Website = для человека.
MOVA Card = для ИИ.
Cloudflare Page = визуальная проекция MOVA Card.
```

Главная связка:

```text
MOVA Card
+
Classified Reference Assets
+
Reference Links
        ↓
Cloudflare Business Page
```

---

# Входные данные

Обязательный вход:

```text
MOVA Card
```

Дополнительные источники:

```text
Booksy
Fresha
Google Maps
Facebook
Instagram
Website, если существует
```

Дополнительные материалы:

```text
references/
  classified photos
  link.md
```

---

# Источник истины

MOVA Card определяет:

```text
название бизнеса
категорию
адрес
услуги
цены
длительность
доступные действия
режим действия
ссылки
политики
доверие
```

Запрещено вручную дублировать эти данные в HTML.

Если данные изменились, нужно изменить MOVA Card и заново сгенерировать страницу.

---

# Reference Links

Файл:

```text
references/link.md
```

Содержит публичные ссылки на источники:

```text
Booksy
Fresha
Google Maps
Facebook
Instagram
Website
```

Правила:

```text
использовать только публично наблюдаемые данные
не выдумывать отсутствующие поля
не считать социальные сети структурированным источником, если данные там неочевидны
```

---

# Reference Assets

Фотографии являются главным источником визуального языка страницы.

Но генератор НЕ должен угадывать смысл фотографии.

Смысл фотографии заранее назначает человек через имя файла или структуру папок.

---

# Photo role rule

Поддерживаемые роли фотографий:

```text
hero
location
interior
atmosphere
process
result
team
detail
review
```

---

# Filename format

Рекомендуемый формат:

```text
hero_01.jpg
location_01.jpg
interior_01.jpg
interior_02.jpg
atmosphere_01.jpg
process_01.jpg
process_02.jpg
result_01.jpg
result_02.jpg
team_01.jpg
detail_01.jpg
review_01.jpg
```

Допустимые расширения:

```text
.jpg
.jpeg
.png
.webp
.avif
```

---

# Folder format

Альтернативный допустимый формат:

```text
references/
  hero/
    01.jpg
  location/
    01.jpg
  interior/
    01.jpg
    02.jpg
  atmosphere/
    01.jpg
  process/
    01.jpg
  result/
    01.jpg
  team/
    01.jpg
  detail/
    01.jpg
```

---

# Правило приоритета

Если одновременно используются папка и префикс имени файла:

```text
роль из папки имеет приоритет
```

Пример:

```text
references/hero/process_01.jpg
```

будет считаться:

```text
hero
```

---

# Unclassified images

Если фотография не имеет поддерживаемой роли:

```text
IMG_1234.jpg
random-photo.jpeg
photo1.png
```

она получает статус:

```text
unclassified
```

Правила:

```text
не использовать unclassified фото автоматически в layout
не ставить unclassified фото в hero
не ставить unclassified фото в gallery
вывести generation warning
```

Пример warning:

```text
Unclassified reference image skipped: references/IMG_1234.jpg
```

---

# Required photo minimum

Для production-ready страницы желательно:

```text
1 hero
1-3 location
3-5 interior
2-4 atmosphere
2-4 process
2-6 result
1-5 team, если есть команда
```

Минимум для генерации v1:

```text
1 hero
3 любых classified фото для gallery
```

Если нет `hero`:

```text
генератор должен завершиться с понятной ошибкой
```

Ошибка:

```text
No hero image found. Add hero_01.* or references/hero/.
```

Если gallery недостаточна:

```text
страница может быть создана,
но должен быть warning
```

---

# Photo placement rules

Генератор размещает фото строго по роли.

## hero

Используется только в hero section.

Если hero несколько:

```text
hero_01 = главный кадр
hero_02+ = дополнительные hero/media кадры
```

---

## location

Используется только в contact/location section.

Назначение:

```text
показать фасад, вход, вывеску, улицу, реальность места
```

---

## interior

Используется в about/gallery.

Назначение:

```text
показать пространство бизнеса
```

---

## atmosphere

Используется в about/gallery.

Назначение:

```text
передать ощущение места
```

---

## process

Используется в gallery/services-support.

Назначение:

```text
показать работу
```

---

## result

Используется в gallery.

Назначение:

```text
показать результат услуги
```

---

## team

Используется только в team section.

Если team данных нет в MOVA Card, фото можно использовать как атмосферные только при явном разрешении в будущей версии. В v1.1 — не использовать автоматически вне team.

---

## detail

Используется в gallery/about.

Назначение:

```text
показать материалы, инструменты, элементы интерьера, фактуру бренда
```

---

## review

Используется только рядом с блоком отзывов, если такой блок создаётся.

---

# Human selects meaning, generator extracts style

Каноническое правило:

```text
Фото выбирает человек.
Роль фото назначает человек.
Стиль извлекает генератор.
Страницу собирает генератор.
```

Генератор не должен превращаться в AI-классификатор изображений.

---

# Design Extraction

Дизайн не выбирается вручную.

Дизайн извлекается из классифицированных reference assets.

Генератор анализирует все classified фото для определения:

```text
основной палитры
вторичной палитры
акцентного цвета
контраста
плотности
визуального характера
уровня строгости
уровня премиальности
уровня локальности/семейности
```

---

# Запрещено

Запрещено выбирать без опоры на фото:

```text
dark theme
light theme
premium gold style
AI gradient style
generic SaaS layout
```

Запрещено использовать:

```text
стоковые изображения
иконки в цветных кружках
шаблонные блоки “3 преимущества”
фразы “unlock your potential”
абстрактные AI-градиенты
```

---

# Style inference

Из референсов можно вывести один или несколько стилей:

```text
street
industrial
premium
minimal
family
luxury
sport
creative
medical
corporate
artisan
vintage
natural
urban
```

Стиль должен подтверждаться фотографиями.

---

# Content principles

Текста должно быть мало.

Фото должны не украшать страницу, а доказывать реальность бизнеса.

Каждый текстовый блок отвечает на вопрос:

```text
Что должен понять клиент?
```

а не:

```text
Что хочет рассказать владелец?
```

---

# Language

Язык страницы определяется:

```text
MOVA Card business.location.country
MOVA Card business.languages
референсными источниками
```

Для польского бизнеса по умолчанию:

```text
pl
```

если MOVA Card не задаёт другое.

---

# Page structure

## 1. Hero

Источник:

```text
MOVA Card.business
MOVA Card.actions
references/hero
```

Содержит:

```text
название
короткий девиз
основную кнопку действия
secondary link
hero фото
ключевые метаданные, если есть
```

Hero должен передать характер бизнеса за 5 секунд.

---

## 2. About

Источник:

```text
MOVA Card.business
reference links
interior/atmosphere photos
```

2-4 коротких абзаца.

Без длинной истории.

Без выдуманных фактов.

---

## 3. Services

Источник:

```text
MOVA Card.services
```

Отображает:

```text
название услуги
описание, если есть
длительность, если есть
цену, если есть
```

Запрещено вручную переписывать список услуг.

---

## 4. Gallery

Источник:

```text
interior
atmosphere
process
result
detail
```

Галерея должна быть photo-first.

Если фото мало, галерея должна быть компактной.

---

## 5. Team

Источник:

```text
MOVA Card.metadata.observedStaff
references/team
```

Показывать только если есть реальные данные.

Не выдумывать должности, опыт и биографии.

---

## 6. Reviews

Источник:

```text
MOVA Card.metadata.publicRating
реальные отзывы из публичных источников, если они были явно извлечены
```

Если есть только рейтинг без текстов:

```text
показывать рейтинг
не выдумывать отзывы
```

---

## 7. Location / Contact

Источник:

```text
MOVA Card.business.location
MOVA Card.links.googleMaps
references/location
```

Показывает:

```text
адрес
карта или ссылка на карту
фасад/вход, если есть
социальные ссылки
кнопка действия
```

Не выдумывать часы работы, телефон или email.

---

# Action behavior

Основное действие строится из:

```text
MOVA Card.actions
```

---

## DIRECT_API

CTA:

```text
Zarezerwuj online
```

или локализованный аналог.

---

## ADMIN_CONFIRM

CTA:

```text
Wyślij zapytanie
```

Если нет endpoint:

```text
вести к contact section
```

---

## DEEP_LINK

CTA:

```text
Zarezerwuj przez Booksy
```

или:

```text
Otwórz rezerwację
```

URL:

```text
action.urlTemplate
```

fallback:

```text
MOVA Card.links.booksy
```

---

## INFO_ONLY

CTA:

```text
Zobacz usługi
```

target:

```text
#services
```

---

# AI Discovery requirements

Страница должна генерировать:

```text
JSON-LD
Schema.org
Open Graph meta
Twitter Card meta
robots.txt
sitemap.xml
manifest.json
```

Из MOVA Card.

---

# Cloudflare Pages output

Результат должен быть статическим пакетом:

```text
public/
  index.html
  styles.css
  mova-card.json
  openapi.yaml
  jsonld.json
  robots.txt
  sitemap.xml
  manifest.json
  assets/
    images/
```

Дополнительно допустимо:

```text
script.js
```

если он не требует внешнего backend.

---

# Static page rules

Страница должна:

```text
работать без сервера
быть готовой для Cloudflare Pages
быть mobile-first
иметь semantic HTML
иметь accessibility labels
иметь lazy loading для изображений
иметь width/height для изображений, если возможно
```

Запрещено:

```text
требовать live backend
требовать JavaScript для основного контента
делать SPA без необходимости
```

---

# Generated files

## index.html

Human-facing page.

## styles.css

Photo-driven visual system.

## mova-card.json

Exact copy of source MOVA Card.

## jsonld.json

Generated or copied JSON-LD.

## openapi.yaml

Generated or copied OpenAPI.

## robots.txt

Crawler access.

## sitemap.xml

Discovery map.

## manifest.json

Basic web manifest.

---

# Generation warnings

Генератор должен выводить предупреждения:

```text
unclassified image skipped
no location image found
no team image found
no reviews found
no opening hours found
no phone found
```

Warnings не всегда являются ошибками.

Ошибка только если отсутствует минимум:

```text
MOVA Card
hero image
```

---

# Documentation output

Для каждого бизнес-примера желательно создать:

```text
docs/PAGE_GENERATION_NOTES_<business_id>.md
```

В документе указать:

```text
использованная MOVA Card
использованные reference links
найденные роли фотографий
пропущенные unclassified фото
выбранный action mode
ограничения страницы
что нужно добавить владельцу бизнеса
```

---

# Verification

Минимальные проверки:

```text
MOVA Card validation PASS
JSON-LD parse PASS
OpenAPI parse PASS
index.html exists
styles.css exists
hero image copied
unclassified images reported
```

---

# Не делать в этом скилле

Не реализовывать:

```text
Cloudflare Agent
MCP
Telegram adapter
booking runtime
payment
admin panel
calendar sync
live scraping
image AI classifier
```

---

# Каноническая формула

```text
MOVA Card
  = источник истины

Reference photos
  = визуальный язык

Photo roles
  = назначает человек

Generator
  = собирает Cloudflare Page

Cloudflare Page
  = Human Discovery + AI Discovery
```

---

# Короткое правило

```text
Не угадывай, куда поставить фото.
Поставь фото туда, куда его заранее назначил человек.
```
