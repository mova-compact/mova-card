# Reference Photo Naming

## Principle

The page generator does not guess what a photo means.

The user selects the photo and assigns its role before generation.

```text
human selects photo
human assigns role
generator places photo by role
```

## Supported roles

- `hero`
- `location`
- `interior`
- `atmosphere`
- `process`
- `result`
- `team`
- `detail`
- `review`

## Filename mode

Use a role prefix followed by an ordinal:

```text
hero_01.jpg
location_01.jpg
interior_01.jpg
interior_02.jpg
atmosphere_01.jpg
process_01.jpg
result_01.jpg
team_01.jpg
detail_01.jpg
review_01.jpg
```

Supported extensions:

- `.jpg`
- `.jpeg`
- `.png`
- `.webp`
- `.avif`

## Folder mode

You can also assign role through folder structure:

```text
references/
  hero/
    01.jpg
  location/
    01.jpg
  interior/
    01.jpg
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
  review/
    01.jpg
```

## Priority rule

If folder role and filename role both exist, folder role wins.

Example:

```text
references/hero/process_01.jpg
```

This file is treated as:

```text
hero
```

## Unclassified photos

If a photo does not match a supported role, it is treated as `unclassified`.

Examples:

```text
IMG_1234.jpg
random-photo.jpeg
barbershop.png
```

Rules:

- unclassified photos are skipped from layout
- unclassified photos never become hero
- unclassified photos never enter gallery automatically
- the generator emits a warning for each skipped photo

## Minimum for generation

Required:

- at least one `hero` photo

Recommended for a stronger page:

- `location` photos for address/contact section
- `interior`, `atmosphere`, `process`, `result`, or `detail` photos for gallery
- `team` photos only when team data is also present
- `review` photos only when a review block is rendered

If no `hero` photo exists, generation must fail with:

```text
No hero image found. Add hero_01.* or references/hero/.
```

## Placement summary

- `hero` -> hero section only
- `location` -> location/contact section only
- `interior` -> gallery only
- `atmosphere` -> gallery only
- `process` -> gallery only
- `result` -> gallery only
- `team` -> team section only
- `detail` -> gallery only
- `review` -> reviews section only
