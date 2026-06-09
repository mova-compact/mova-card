# MOVA Reference Link Discovery Skill v1.0

## Назначение

Найти все публичные представления бизнеса в интернете и собрать проверяемый набор reference links для последующего построения MOVA Card.

Этот скилл не строит MOVA Card.

Этот скилл не скачивает фотографии.

Этот скилл не парсит закрытые данные.

Он только находит, проверяет, классифицирует и сохраняет публичные ссылки.

---

# Главная цель

Создать максимально полный reference index бизнеса:

```text
business name
+ city/address
+ search discovery
        ↓
reference-links.json
+ link.md
```

Эти ссылки затем используются для:

```text
MOVA Card Builder
Cloudflare Page Generator
human verification
future integrations
```

---

# Входные данные

Минимум:

```text
business name
city
country
```

Желательно:

```text
address
business category
known booking link
known social link
known Google Maps link
```

Пример:

```text
Cut or Die Barbershop
Pruszcz Gdański / Straszyn / Rotmanka
PL
Bajki 13/71
barbershop
```

---

# Источники поиска

Скилл должен искать широко, не только по Booksy/Fresha.

Обязательные категории:

```text
official_website
google_maps
booking_platform
social_profile
review_platform
business_directory
local_directory
ticketing_or_reservation_platform
marketplace
press_or_article
unknown_but_relevant
```

---

# Приоритетные платформы для local services

## Booking / reservation

```text
Booksy
Fresha
Calendly
Treatwell
Moment.pl
ZnanyLekarz, если медицинские услуги
DobryMechanik, если авто
Tripadvisor, если ресторан/туризм
TheFork, если ресторан
OpenTable, если ресторан
Eventim, если события
Going, если события
```

## Maps / location

```text
Google Maps
Apple Maps
Bing Maps
OpenStreetMap
Waze
```

## Social

```text
Facebook
Instagram
TikTok
YouTube
LinkedIn
Pinterest
```

## Reviews / directories

```text
Google Business Profile
Tripadvisor
Yelp
Panorama Firm
pkt.pl
Cylex
Oferteo
AleO
GoWork
Firmy.net
```

## Local / category-specific

```text
local city portals
barbershop directories
restaurant directories
tourism portals
museum/event pages
```

---

# Search strategy

Использовать несколько поисковых запросов.

Минимальный набор:

```text
"{business name}" "{city}"
"{business name}" "{address}"
"{business name}" Booksy
"{business name}" Fresha
"{business name}" Instagram
"{business name}" Facebook
"{business name}" Google Maps
"{business name}" opinie
"{business name}" cennik
"{business name}" rezerwacja
```

Для Польши дополнительно:

```text
"{business name}" "godziny otwarcia"
"{business name}" "adres"
"{business name}" "barber"
"{business name}" "strzyżenie"
"{business name}" "Pruszcz Gdański"
"{business name}" "Straszyn"
"{business name}" "Rotmanka"
```

---

# Matching rules

Ссылка считается кандидатом, если совпадает хотя бы два признака:

```text
business name
address
city
phone
logo/name in title
category
same external link chain
same social handle
```

Если совпадает только один признак:

```text
mark as weak_candidate
```

Если данные конфликтуют:

```text
mark as conflict
do not silently merge
```

---

# Output format

Скилл должен создавать:

```text
references/link.md
references/reference-links.json
```

---

# reference-links.json schema

```json
{
  "business": {
    "name": "",
    "category": "",
    "country": "",
    "city": "",
    "address": ""
  },
  "querySet": [],
  "links": [
    {
      "url": "",
      "type": "booking_platform",
      "platform": "Booksy",
      "confidence": "high",
      "evidence": [
        "business name match",
        "address match"
      ],
      "status": "candidate",
      "notes": ""
    }
  ],
  "conflicts": [],
  "notFound": [],
  "generatedAt": ""
}
```

---

# link.md format

```md
# Reference Links

## Business

- Name:
- Category:
- City:
- Address:

## High confidence

### Booking

- Booksy: ...

### Maps

- Google Maps: ...

### Social

- Instagram: ...
- Facebook: ...

## Medium confidence

- ...

## Weak candidates

- ...

## Conflicts

- ...

## Not found

- Official website
- Fresha
- TikTok
```

---

# Confidence levels

## high

Использовать, если есть 2+ сильных совпадения:

```text
name + address
name + city + category
social handle + business name
booking page + address
```

## medium

Использовать, если совпадение вероятно, но не идеально:

```text
name + city
name + category
same logo/name but missing address
```

## low

Использовать, если ссылка потенциально полезна, но требует проверки человеком.

---

# Status values

```text
candidate
verified_public
weak_candidate
conflict
not_found
ignored
```

В v1 допускается только `candidate`, если нет ручной проверки.

---

# What to extract per link

Для каждой найденной ссылки сохранять:

```text
url
platform
type
title, если доступно
observed business name
observed address, если доступно
observed category, если доступно
confidence
evidence
notes
```

Не извлекать закрытые данные.

Не обходить логины.

Не скачивать приватный контент.

---

# Safety and platform rules

Запрещено:

```text
обходить авторизацию
использовать cookies пользователя
ломать rate limits
скачивать приватные фото
парсить данные за логином
делать вид, что ссылка verified, если это только candidate
```

Разрешено:

```text
искать через публичный веб
сохранять публичные URL
классифицировать источники
помечать степень уверенности
```

---

# Integration with MOVA Card

Этот скилл не записывает ссылки прямо в MOVA Card автоматически.

Он создаёт reference index.

Дальше MOVA Card Builder решает:

```text
какие ссылки попадут в mova-card.links
какие останутся referenceSources
какие требуют проверки
какие конфликтуют
```

---

# Canonical workflow

```text
1. User provides business name / city / address.

2. Discovery skill searches public web.

3. Skill creates reference-links.json + link.md.

4. Human reviews links.

5. MOVA Card Builder uses approved links.

6. Page Generator uses MOVA Card + approved references.
```

---

# Expected result

После выполнения скилла должно быть понятно:

```text
где бизнес представлен в интернете
какие источники надёжные
какие ссылки можно использовать в MOVA Card
какие платформы отсутствуют
где есть конфликты
```

---

# Не делать в этом скилле

Не делать:

```text
MOVA Card generation
Cloudflare Page generation
photo download
photo classification
agent runtime
MCP
Telegram
booking automation
```

---

# Каноническая формула

```text
Reference Link Discovery
  = найти публичные следы бизнеса

MOVA Card
  = превратить проверенные следы в бизнес-контракт

Page Generator
  = показать этот контракт человеку и ИИ
```
