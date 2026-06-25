import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-template-clean-room.mjs <public-dir> [--report <path>]");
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

  if (positional.length < 1) {
    usage();
  }

  return {
    publicDir: positional[0],
    reportPath
  };
}

function main() {
  const { publicDir, reportPath } = parseArgs(process.argv.slice(2));
  const indexPath = path.join(publicDir, "index.html");
  const html = fs.readFileSync(indexPath, "utf8");
  const errors = [];
  const warnings = [];

  const forbiddenPaths = [
    path.join(publicDir, "pages"),
    path.join(publicDir, "assets", "icon"),
    path.join(publicDir, "components", "loader.html"),
    path.join(publicDir, "assets", "js", "barbers.js"),
    path.join(publicDir, "assets", "js", "booking.js"),
    path.join(publicDir, "assets", "js", "contact.js"),
    path.join(publicDir, "assets", "js", "gallery.js"),
    path.join(publicDir, "assets", "js", "index.js"),
    path.join(publicDir, "assets", "js", "services.js"),
    path.join(publicDir, "assets", "css", "barbers.css"),
    path.join(publicDir, "assets", "css", "booking.css"),
    path.join(publicDir, "assets", "css", "contact.css"),
    path.join(publicDir, "assets", "css", "gallery.css"),
    path.join(publicDir, "assets", "css", "services.css"),
    path.join(publicDir, "assets", "css", "global.css")
  ];

  const existingForbidden = forbiddenPaths.filter((target) => fs.existsSync(target)).map((target) => path.relative(publicDir, target));

  if (existingForbidden.length > 0) {
    errors.push("donor-only files must be removed from the clean-room output");
  }

  if (/cdn\.jsdelivr\.net\/npm\/gsap/i.test(html) || /cdn\.jsdelivr\.net\/npm\/@studio-freight\/lenis/i.test(html)) {
    errors.push("gsap and lenis cdn scripts must not remain in the clean-room page");
  }

  if (/loader\.html/i.test(html)) {
    errors.push("loader component references must not remain in the clean-room page");
  }

  const cssFiles = fs.existsSync(path.join(publicDir, "assets", "css"))
    ? fs.readdirSync(path.join(publicDir, "assets", "css")).sort()
    : [];
  const jsFiles = fs.existsSync(path.join(publicDir, "assets", "js"))
    ? fs.readdirSync(path.join(publicDir, "assets", "js")).sort()
    : [];

  const allowedCss = ["mova-overrides.css", "output.css"];
  const allowedJs = ["component-loader.js", "global.js"];

  if (cssFiles.some((file) => !allowedCss.includes(file))) {
    errors.push("only clean-room css files may remain in assets/css");
  }

  if (jsFiles.some((file) => !allowedJs.includes(file))) {
    errors.push("only clean-room js files may remain in assets/js");
  }

  const report = {
    publicDir,
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      cssFiles,
      jsFiles,
      forbiddenPathCount: existingForbidden.length,
      hasGsapCdn: /cdn\.jsdelivr\.net\/npm\/gsap/i.test(html),
      hasLenisCdn: /cdn\.jsdelivr\.net\/npm\/@studio-freight\/lenis/i.test(html)
    },
    forbiddenPathsFound: existingForbidden,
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
