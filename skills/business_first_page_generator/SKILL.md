# MOVA Business-First Page Generator Skill v2

## Назначение

Создать `business-first` статическую страницу бизнеса на базе готового шаблона сайта и встроить в неё machine-readable MOVA-профиль без вынесения MOVA в центр пользовательского интерфейса.

Ключевой принцип:

```text
Сначала бизнес-страница для человека.
Внизу — встроенный AI-readable блок.
MOVA Card остаётся встроенным машинным слоем, а не визуальным брендом страницы.
```

## Канонический порядок

```text
Donor business template
+ approved business references
+ validated MOVA Card
        ↓
Business-first website
+ embedded AI-readable business profile
```

## Donor template rule

В текущей реализации donor-template:

```text
шаблон/OBX-Haircut-Salon-template
```

Правило:

```text
не перепридумывать layout
не менять типографику
не менять общую visual structure
не превращать шаблон в новый дизайн
```

Разрешено:

```text
заменять тексты
заменять изображения
заменять ссылки
заменять brand color tokens
менять CTA destination
встраивать нижний AI-readable блок
```

## Источник данных

Обязательный источник истины:

```text
mova-card.json
```

Дополнительные входы:

```text
references/
  classified photos
  link.md
  reference-links.json
  brand-theme.json
```

Страница не должна руками расходиться с `mova-card.json` в услугах, ссылках и базовой идентичности бизнеса.

## Бизнес-first правило

На странице для человека:

```text
не выводить MOVA Card как главный продукт страницы
не объяснять пользователю внутреннюю архитектуру MOVA
не строить hero вокруг machine-readable semantics
```

Вместо этого:

```text
показывать локальный бизнес
услуги
команду
галерею
trust signals
локацию
booking CTA
```

## Embedded MOVA rule

Внизу страницы должен существовать отдельный блок:

```text
AI-readable business data
machine files
embedded JSON profile
structured data links
```

Блок не должен ломать human-first narrative и может обходиться без публичного брендинга `MOVA Card` в UI.

## Booking rule

Если `action mode = DEEP_LINK`, главный CTA ведёт в:

```text
action.urlTemplate
```

или fallback:

```text
links.booksy
```

Запрещено:

```text
строить fake booking form
симулировать собственный scheduler
делать вид, что страница сама записывает клиента
```

## Brand color rule

Цвет должен адаптироваться под фирменный цвет бизнеса.

Предпочтительный вход:

```text
references/brand-theme.json
```

Если файла нет, donor palette остаётся fallback.

## Output rule

Выход — Cloudflare-ready static site:

```text
public/
  index.html
  mova-card.json
  jsonld.json
  openapi.yaml
  ai-discovery.json
  robots.txt
  sitemap.xml
  manifest.json
  assets/
  components/
```

## Boundary

Не делать в этом скилле:

```text
новый booking runtime
backend
MCP runtime
Telegram adapter
agent execution
payment flow
AI-generated redesign
manual rewrite of full service catalog outside source-of-truth flow
```
