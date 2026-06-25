import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-gallery-block.mjs <page.html> <public-dir> [--report <path>]");
  process.exit(1);
}

function parseArgs(argv) {
  const positional = [];
  let reportPath = null;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--report") {
      reportPath = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    positional.push(token);
  }

  if (positional.length < 2) {
    usage();
  }

  return {
    htmlPath: positional[0],
    publicDir: positional[1],
    reportPath
  };
}

function main() {
  const { htmlPath, publicDir, reportPath } = parseArgs(process.argv.slice(2));
  const html = fs.readFileSync(htmlPath, "utf8");
  const errors = [];
  const warnings = [];

  const hasGalleryBlock = /data-gallery-block/.test(html);
  const imageTags = [...html.matchAll(/<img[^>]*data-gallery-image[^>]*>/g)].map((match) => match[0]);
  const images = imageTags.map((tag) => ({
    tag,
    src: tag.match(/\ssrc="([^"]+)"/)?.[1] ?? "",
    alt: tag.match(/\salt="([^"]+)"/)?.[1] ?? "",
    loading: tag.match(/\sloading="([^"]+)"/)?.[1] ?? "",
    role: tag.match(/\sdata-gallery-role="([^"]+)"/)?.[1] ?? "",
    index: Number(tag.match(/\sdata-gallery-index="([^"]+)"/)?.[1] ?? "-1")
  }));
  const galleryCount = images.length;
  const genericAltHits = images.filter((image) => /reference \d+|stock|placeholder/i.test(image.alt));
  const nonLazyLowerImages = images.filter((image) => image.index > 0 && image.loading !== "lazy");
  const oversizedImages = [];

  for (const image of images) {
    const src = image.src;

    if (!src) {
      errors.push("gallery image src must exist");
      continue;
    }

    const relativeSrc = src.replace(/^\/+/, "").replaceAll("/", path.sep);
    const absolutePath = path.join(publicDir, relativeSrc);

    if (!fs.existsSync(absolutePath)) {
      errors.push(`gallery image missing on disk: ${src}`);
      continue;
    }

    const stat = fs.statSync(absolutePath);
    if (stat.size > 450_000) {
      oversizedImages.push({
        src,
        size: stat.size
      });
    }
  }

  if (!hasGalleryBlock) {
    errors.push("gallery block marker must exist");
  }

  if (galleryCount === 0) {
    errors.push("gallery must render at least one real image");
  }

  if (genericAltHits.length > 0) {
    errors.push("gallery images must not use generic reference or stock alt text");
  }

  if (nonLazyLowerImages.length > 0) {
    errors.push("gallery images below the first frame must use lazy loading");
  }

  if (oversizedImages.length > 0) {
    errors.push("rendered gallery images exceed the lightweight threshold");
  }

  if (galleryCount > 3) {
    warnings.push("Gallery renders more than 3 images in the initial section.");
  }

  const report = {
    html: htmlPath,
    publicDir,
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasGalleryBlock,
      galleryCount,
      genericAltCount: genericAltHits.length,
      nonLazyLowerImageCount: nonLazyLowerImages.length,
      oversizedImageCount: oversizedImages.length
    },
    oversizedImages,
    warnings,
    errors
  };

  const output = JSON.stringify(report, null, 2);

  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, output, "utf8");
  }

  console.log(output);

  if (errors.length > 0) {
    process.exit(1);
  }
}

main();
