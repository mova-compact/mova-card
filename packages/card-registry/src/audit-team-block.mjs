import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-team-block.mjs <mova-card.json> <page.html> [--report <path>]");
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
    movaCardPath: positional[0],
    htmlPath: positional[1],
    reportPath
  };
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function failIf(condition, message, errors) {
  if (condition) {
    errors.push(message);
  }
}

function main() {
  const { movaCardPath, htmlPath, reportPath } = parseArgs(process.argv.slice(2));
  const movaCard = readJson(movaCardPath);
  const html = fs.readFileSync(htmlPath, "utf8");
  const observedStaff = Array.isArray(movaCard.metadata?.observedStaff)
    ? movaCard.metadata.observedStaff.filter((item) => typeof item === "string")
    : [];
  const bookingUrl = movaCard.links?.booksy
    ?? movaCard.actions?.find((action) => action.mode === "DEEP_LINK" && typeof action.urlTemplate === "string")?.urlTemplate
    ?? "";

  const errors = [];
  const warnings = [];
  const matchedStaff = observedStaff.filter((name) => new RegExp(`data-team-member="${escapeRegExp(name)}"`).test(html));
  const hasConfirmedPhoto = /data-team-photo="confirmed"/.test(html);
  const hasPlaceholderPhoto = /data-team-photo="placeholder"/.test(html);
  const hasTeamBlock = /data-team-block/.test(html);
  const hasTeamFallback = /data-team-fallback/.test(html);
  const hasBooksyCta = /data-team-cta="booksy-specialist"/.test(html) && (!bookingUrl || html.includes(bookingUrl));
  const forbiddenPhrases = [
    /specializes in/i,
    /years of experience/i,
    /master barber/i,
    /signature style/i,
    /expert in/i,
    /bio:/i
  ];
  const fakeBioHits = forbiddenPhrases
    .filter((pattern) => pattern.test(html))
    .map((pattern) => pattern.toString());

  failIf(!hasTeamBlock, "team block marker must exist", errors);

  if (observedStaff.length > 0) {
    failIf(matchedStaff.length !== observedStaff.length, "every observed staff name must appear in the team block", errors);
    failIf(!hasBooksyCta, "team block must contain specialist-selection Booksy CTA", errors);
    if (!hasConfirmedPhoto && !hasPlaceholderPhoto) {
      errors.push("team block must render either confirmed team photo or honest placeholder");
    }
  } else {
    failIf(!hasTeamFallback, "fallback team block must exist when no observed staff is available", errors);
  }

  failIf(fakeBioHits.length > 0, "team block must not invent biographies or expertise claims", errors);

  if (!hasConfirmedPhoto) {
    warnings.push("No confirmed team photo rendered; placeholder mode active.");
  }

  const report = {
    input: movaCardPath,
    html: htmlPath,
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      observedStaffCount: observedStaff.length,
      matchedStaffCount: matchedStaff.length,
      hasTeamBlock,
      hasBooksyCta,
      hasConfirmedPhoto,
      hasPlaceholderPhoto
    },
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
