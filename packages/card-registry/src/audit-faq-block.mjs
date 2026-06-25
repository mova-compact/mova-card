import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node packages/card-registry/src/audit-faq-block.mjs <page.html> <jsonld.json> [--report <path>]");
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
    jsonldPath: positional[1],
    reportPath
  };
}

function countWords(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function main() {
  const { htmlPath, jsonldPath, reportPath } = parseArgs(process.argv.slice(2));
  const html = fs.readFileSync(htmlPath, "utf8");
  const jsonld = JSON.parse(fs.readFileSync(jsonldPath, "utf8"));
  const errors = [];
  const warnings = [];

  const faqBlock = /data-faq-block/.test(html);
  const faqItemMatches = [...html.matchAll(/data-faq-item/g)];
  const faqAnswerMatches = [...html.matchAll(/<p data-faq-answer[^>]*>([\s\S]*?)<\/p>/g)];
  const faqQuestions = [...html.matchAll(/<div class="split-disclosure-title">([\s\S]*?)<\/div>/g)]
    .map((match) => match[1].replace(/<[^>]+>/g, "").trim())
    .filter((value) => value.endsWith("?"));
  const longAnswers = faqAnswerMatches
    .map((match) => match[1].replace(/<[^>]+>/g, "").trim())
    .filter((answer) => countWords(answer) > 24);
  const wateryPhrases = [
    /journey/i,
    /philosophy/i,
    /story/i,
    /ritual/i,
    /crafted experience/i
  ].filter((pattern) => pattern.test(html)).map((pattern) => pattern.toString());
  const faqPage = jsonld.subjectOf?.["@type"] === "FAQPage" ? jsonld.subjectOf : null;
  const faqEntities = Array.isArray(faqPage?.mainEntity) ? faqPage.mainEntity : [];

  if (!faqBlock) {
    errors.push("faq block marker must exist");
  }
  if (faqItemMatches.length < 5 || faqItemMatches.length > 8) {
    errors.push("faq block must contain between 5 and 8 questions");
  }
  if (faqQuestions.length !== faqItemMatches.length) {
    errors.push("every faq item must expose a real question");
  }
  if (longAnswers.length > 0) {
    errors.push("faq answers must stay short");
  }
  if (wateryPhrases.length > 0) {
    errors.push("faq block must avoid watery copy");
  }
  if (faqEntities.length !== faqItemMatches.length) {
    errors.push("jsonld faq entity count must match page faq count");
  }

  for (const entity of faqEntities) {
    if (entity?.["@type"] !== "Question" || typeof entity?.name !== "string" || typeof entity?.acceptedAnswer?.text !== "string") {
      errors.push("jsonld faq entries must use Question + acceptedAnswer");
      break;
    }
  }

  const report = {
    html: htmlPath,
    jsonld: jsonldPath,
    checkedAt: new Date().toISOString(),
    role: "VERIFY",
    summary: {
      hasFaqBlock: faqBlock,
      faqCount: faqItemMatches.length,
      shortAnswerCount: faqAnswerMatches.length - longAnswers.length,
      hasFaqPage: Boolean(faqPage),
      jsonldFaqCount: faqEntities.length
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
