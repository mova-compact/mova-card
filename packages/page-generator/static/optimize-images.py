from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image


RULES = [
    ("hero_", 960, 72),
    ("interior_", 900, 70),
    ("atmosphere_", 900, 70),
    ("process_", 900, 70),
    ("detail_", 820, 68),
]


def choose_rule(file_name: str) -> tuple[int, int] | None:
    lower = file_name.lower()
    for prefix, max_width, quality in RULES:
        if lower.startswith(prefix):
            return max_width, quality
    return None


def optimize_image(image_path: Path) -> bool:
    rule = choose_rule(image_path.name)
    if rule is None:
      return False

    max_width, quality = rule

    with Image.open(image_path) as img:
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")

        width, height = img.size
        if width > max_width:
            new_height = round((height * max_width) / width)
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)

        img.save(
            image_path,
            format="JPEG",
            quality=quality,
            optimize=True,
            progressive=True,
        )

    return True


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python optimize-images.py <images-dir>", file=sys.stderr)
        return 1

    images_dir = Path(sys.argv[1])
    if not images_dir.exists():
        print(f"Missing images dir: {images_dir}", file=sys.stderr)
        return 1

    optimized = 0
    for path in images_dir.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix.lower() not in {".jpg", ".jpeg"}:
            continue
        if optimize_image(path):
            optimized += 1

    print(f"optimized={optimized}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
