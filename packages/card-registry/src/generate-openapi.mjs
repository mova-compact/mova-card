import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage() {
  console.error(
    "Usage: node packages/card-registry/src/generate-openapi.mjs <mova-card.json> [--out <openapi.yaml>] [--report <report.json>]"
  );
  process.exit(1);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeText(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, value, "utf8");
}

function writeJson(filePath, value) {
  writeText(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function parseArgs(argv) {
  const args = { input: null, output: null, report: null };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (!value.startsWith("--") && !args.input) {
      args.input = value;
      continue;
    }

    if (value === "--out") {
      args.output = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (value === "--report") {
      args.report = argv[index + 1] ?? null;
      index += 1;
    }
  }

  return args;
}

function getOutputPath(inputPath, explicitOutput) {
  if (explicitOutput) {
    return path.resolve(root, explicitOutput);
  }

  return path.join(path.dirname(inputPath), "generated", "openapi.yaml");
}

function getReportPath(outputPath, explicitReport) {
  if (explicitReport) {
    return path.resolve(root, explicitReport);
  }

  return path.join(path.dirname(outputPath), "openapi-report.json");
}

function indent(text, spaces) {
  const prefix = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line ? `${prefix}${line}` : line))
    .join("\n");
}

function toYamlArray(values, spaces) {
  return values.map((value) => `${" ".repeat(spaces)}- ${value}`).join("\n");
}

function buildOpenapi(card) {
  const deepLinkAction = (card.actions ?? []).find((action) => action?.mode === "DEEP_LINK");
  const directApiAction = (card.actions ?? []).find((action) => action?.mode === "DIRECT_API");
  const title = `${card.business.name} MOVA Card Projection`;
  const externalDocsUrl = deepLinkAction?.urlTemplate ?? card?.links?.booksy ?? card?.links?.googleMaps ?? "https://example.com";

  const actionPaths = [];

  if (deepLinkAction) {
    actionPaths.push(`  /actions/open-booking-link:
    get:
      operationId: getPublicBookingLink
      summary: Get the public booking link for the business
      description: >
        Returns the public third-party booking URL because the observable public
        surface exposes booking through a deep link rather than a direct public API.
      parameters:
        - name: serviceId
          in: query
          required: false
          schema:
            type: string
      responses:
        '200':
          description: Deep-link booking target returned`);
  }

  if (directApiAction) {
    actionPaths.push(`  /actions/direct-booking:
    post:
      operationId: submitDirectBooking
      summary: Submit booking through a direct API surface
      description: >
        Exposes a direct booking path because the MOVA Card action mode is DIRECT_API.
      responses:
        '200':
          description: Direct booking request accepted`);
  }

  const lines = [
    "openapi: 3.0.3",
    "info:",
    `  title: ${title}`,
    "  version: 1.0.0",
    "  description: >",
    `    Generated semantic projection from the public MOVA Card for ${card.business.name}.`,
    "    This file describes the public business surface only and does",
    "    not imply that a live HTTP runtime already exists.",
    "externalDocs:",
    "  description: Public booking page",
    `  url: ${externalDocsUrl}`,
    "paths:",
    "  /business:",
    "    get:",
    "      operationId: getBusinessProfile",
    "      summary: Get public business profile",
    "      responses:",
    "        '200':",
    "          description: Public business profile returned",
    "  /services:",
    "    get:",
    "      operationId: listPublicServices",
    "      summary: List public services observed on the business card",
    "      responses:",
    "        '200':",
    "          description: Public services returned",
    ...actionPaths,
    "components:",
    "  schemas:",
    "    BookingLinkResponse:",
    "      type: object",
    "      additionalProperties: false",
    "      required:",
    "        - mode",
    "        - actionType",
    "        - url",
    "      properties:",
    "        mode:",
    "          type: string",
    "          enum:"
  ];

  if (deepLinkAction) {
    lines.push(toYamlArray(["DEEP_LINK"], 12));
  } else if (directApiAction) {
    lines.push(toYamlArray(["DIRECT_API"], 12));
  } else {
    lines.push(toYamlArray(["INFO_ONLY"], 12));
  }

  lines.push(
    "        actionType:",
    "          type: string",
    "          enum:"
  );

  if (deepLinkAction) {
    lines.push(toYamlArray([deepLinkAction.type], 12));
  } else if (directApiAction) {
    lines.push(toYamlArray([directApiAction.type], 12));
  } else {
    lines.push(toYamlArray(["info_lookup"], 12));
  }

  lines.push(
    "        url:",
    "          type: string",
    "          format: uri",
    "        serviceId:",
    "          type: string"
  );

  return {
    yaml: `${lines.join("\n")}\n`,
    summary: {
      hasDeepLinkAction: Boolean(deepLinkAction),
      hasDirectApiAction: Boolean(directApiAction),
      pathCount: 2 + actionPaths.length
    }
  };
}

function main() {
  const { input, output, report } = parseArgs(process.argv.slice(2));
  if (!input) {
    usage();
  }

  const inputPath = path.resolve(root, input);
  const outputPath = getOutputPath(inputPath, output);
  const reportPath = getReportPath(outputPath, report);
  const card = readJson(inputPath);
  const { yaml, summary } = buildOpenapi(card);

  writeText(outputPath, yaml);
  writeJson(reportPath, {
    input: path.relative(root, inputPath).replaceAll("\\", "/"),
    output: path.relative(root, outputPath).replaceAll("\\", "/"),
    checkedAt: new Date().toISOString(),
    role: "CREATE",
    summary
  });

  console.log(`PASS: generated ${path.relative(root, outputPath)}`);
  console.log(`REPORT: ${path.relative(root, reportPath)}`);
}

main();
