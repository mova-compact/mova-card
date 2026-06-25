

## Главная линия

```text
MOVA Card
→ machine-readable files
→ page structure
→ mobile-first conversion
→ local SEO
→ schema/AI discovery
→ performance
→ deploy/indexing
→ reusable skills
```

## Чек-лист до готовности

### 1. MOVA Card как источник истины

Цель: страница не должна жить отдельно от данных бизнеса.

Проверить:

* `mova-card.json` валиден;
* все услуги имеют `id`, `name`, `duration`, `price`, `currency`, `active`;
* есть бизнес-данные: название, категория, адрес, город, страна;
* есть ссылки: Booksy, Google Maps, Facebook, Instagram;
* есть trust-блок: рейтинг, количество отзывов, дата проверки;
* есть policy/action для внешней записи.

Skill:

```text
mova_card_normalizer
```

---

### 2. Схема MOVA Card

Цель: не просто JSON, а проверяемый формат.

Проверить:

* есть `mova-card.schema.json`;
* `mova-card.json` проходит проверку;
* ошибки понятные;
* схема пригодна для других бизнесов.

Skill:

```text
mova_card_schema_validator
```

---

### 3. Генерация JSON-LD

Цель: Google и ИИ-системы должны читать бизнес машинно.

Проверить:

* `jsonld.json` генерируется из MOVA Card;
* тип `HairSalon`;
* адрес корректный;
* услуги попадают в `OfferCatalog`;
* рейтинг попадает в `aggregateRating`;
* ссылки попадают в `sameAs`.

Skill:

```text
mova_card_to_jsonld
```

---

### 4. AI Discovery

Цель: явно показать ИИ, где источник истины и какие действия доступны.

Проверить:

* `ai-discovery.json` есть;
* содержит `canonicalUrl`;
* содержит ссылку на MOVA Card;
* содержит ссылку на JSON-LD;
* содержит ссылку на OpenAPI;
* содержит action `open_booksy_booking`;
* indexing и AI crawlers разрешены.

Skill:

```text
ai_discovery_manifest_builder
```

---

### 5. OpenAPI / action surface

Цель: формализовать, что система умеет делать.

Проверить:

* `openapi.yaml` есть;
* описывает read/info endpoint или profile access;
* booking не выдаётся за API, если реально это deep link;
* action boundaries честные.

Skill:

```text
business_action_surface_openapi
```

---

### 6. Robots / sitemap / indexing

Цель: страница открыта для поисковиков.

Проверить:

* `robots.txt` разрешает индексацию;
* sitemap указан;
* canonical совпадает с доменом;
* Google verification файл на месте;
* Google Search Console видит страницу.

Skill:

```text
static_site_indexing_pack
```

---

### 7. Первый экран Mobile First

Цель: человек с телефона сразу понимает, куда нажать.

Проверить, что на первом экране есть:

* название;
* город/район;
* главный оффер;
* кнопка Booksy;
* кнопка services/map/call;
* рейтинг или trust-сигнал;
* без лишнего текста.

Skill:

```text
mobile_first_hero_block
```

---

### 8. Sticky mobile actions

Цель: запись, звонок, карта доступны всегда.

Проверить:

* нижняя мобильная панель;
* `Book`;
* `Map`;
* `Call`, если есть подтверждённый телефон;
* не перекрывает контент;
* работает одной рукой.

Skill:

```text
sticky_mobile_action_bar
```

---

### 9. Services block

Цель: услуги не декоративные, а коммерческие.

Проверить:

* услуги берутся из MOVA Card;
* показаны цена и длительность;
* активные/неактивные разделены;
* есть CTA после блока;
* не показываем выдуманные описания.

Skill:

```text
mova_services_section_renderer
```

---

### 10. Trust block

Цель: доверие без фейковых отзывов.

Проверить:

* рейтинг;
* количество отзывов;
* источник рейтинга;
* удобства;
* дата проверки;
* нет выдуманных отзывов.

Skill:

```text
public_trust_signal_renderer
```

---

### 11. Team / barbers block

Цель: показывать только подтверждённое.

Проверить:

* имена из публичного источника;
* без выдуманных биографий;
* если нет фото — честный placeholder;
* CTA ведёт к выбору специалиста в Booksy.

Skill:

```text
public_team_block_renderer
```

---

### 12. Gallery block

Цель: визуальная часть поддерживает запись, а не тормозит её.

Проверить:

* реальные фото;
* правильные alt;
* изображения сжаты;
* нет stock-семантики;
* нет тяжёлой галереи на старте.

Skill:

```text
local_business_gallery_optimizer
```

---

### 13. Location / booking block

Цель: довести человека до действия.

Проверить:

* адрес;
* Google Maps;
* Booksy;
* район;
* короткое объяснение, как записаться;
* без лишней философии.

Skill:

```text
location_booking_block_renderer
```

---

### 14. FAQ block

Цель: локальное SEO + снятие сомнений.

Проверить:

* 5–8 вопросов;
* ответы короткие;
* вопросы реальные;
* FAQ попадает в JSON-LD, если включено;
* нет воды.

Skill:

```text
local_service_faq_builder
```

---

### 15. Удаление мусора из шаблона

Цель: не тащить декоративную магию из OBX.

Проверить:

* убрать лишние страницы;
* убрать лишние ссылки;
* убрать ненужные анимации;
* отключить GSAP/Lenis, если не нужны;
* оставить только полезные компоненты.

Skill:

```text
template_clean_room_adapter
```

---

### 16. Performance audit

Цель: мобильная скорость.

Проверить:

* Lighthouse Mobile;
* размер изображений;
* внешние скрипты;
* шрифты;
* отсутствие блокирующего мусора;
* lazy loading для нижних изображений.

Skill:

```text
mobile_lighthouse_hardening
```

---

### 17. Accessibility audit

Цель: нормальная страница для людей, не только для роботов.

Проверить:

* контраст;
* alt;
* aria где нужно;
* кнопки не меньше 44px;
* фокус клавиатуры;
* читаемый текст.

Skill:

```text
landing_accessibility_pass
```

---

### 18. Final consistency check

Цель: всё совпадает между файлами.

Проверить:

* MOVA Card = JSON-LD = page text;
* адрес одинаковый;
* цены одинаковые;
* ссылки одинаковые;
* canonical одинаковый;
* нет старого OBX текста;
* нет фиктивных данных.

Skill:

```text
mova_page_consistency_audit
```

## Порядок работы

Я бы шёл так:

```text
1. Schema + MOVA Card validation
2. JSON-LD + AI Discovery + OpenAPI
3. Page content consistency
4. Mobile First hero
5. Sticky actions
6. Services / Trust / Booking blocks
7. SEO / FAQ / sitemap
8. Performance cleanup
9. Final audit
10. Extract skills
```

## Главное правило для каждого skill

Каждый skill должен иметь:

```text
Input
Output
Files touched
Validation command
Evidence
Reject conditions
```

Коротко: **не “улучшили страницу”, а создали повторяемый строительный блок**.
