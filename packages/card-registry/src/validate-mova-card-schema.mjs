import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const schemaPath = path.join(root, "schemas", "mova-card.schema.json");
const actionSchemaPath = path.join(root, "schemas", "action.schema.json");
const policySchemaPath = path.join(root, "schemas", "policy.schema.json");

function parseArgs(argv) {
  const args = { input: null, report: null };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (!value.startsWith("--") && !args.input) {
      args.input = value;
      continue;
    }

    if (value === "--report") {
      args.report = argv[index + 1] ?? null;
      index += 1;
    }
  }

  return args;
}

function formatInstancePath(instancePath) {
  return instancePath || "/";
}

function formatAjvError(error) {
  const where = formatInstancePath(error.instancePath);

  switch (error.keyword) {
    case "required":
      return `${where}: missing required field ${error.params.missingProperty}`;
    case "additionalProperties":
      return `${where}: unexpected field ${error.params.additionalProperty}`;
    case "enum":
      return `${where}: value must be one of ${error.params.allowedValues.join(", ")}`;
    case "const":
      return `${where}: value must equal ${JSON.stringify(error.params.allowedValue)}`;
    case "pattern":
      return `${where}: value does not match expected pattern ${error.params.pattern}`;
    case "minItems":
      return `${where}: array must contain at least ${error.params.limit} item(s)`;
    case "minLength":
      return `${where}: string must contain at least ${error.params.limit} character(s)`;
    case "minimum":
      return `${where}: value must be >= ${error.params.limit}`;
    case "type":
      return `${where}: expected ${error.params.type}`;
    case "format":
      return `${where}: value must match format ${error.params.format}`;
    default:
      return `${where}: ${error.message ?? `schema validation failed on ${error.keyword}`}`;
  }
}

function writeJson(targetPath, value) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

const { input, report } = parseArgs(process.argv.slice(2));
const inputPath = input
  ? path.resolve(root, input)
  : path.join(root, "examples", "barber-example.mova-card.json");

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
ajv.addSchema(JSON.parse(fs.readFileSync(actionSchemaPath, "utf8")), "./action.schema.json");
ajv.addSchema(JSON.parse(fs.readFileSync(policySchemaPath, "utf8")), "./policy.schema.json");

const validate = ajv.compile(JSON.parse(fs.readFileSync(schemaPath, "utf8")));
const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const valid = validate(data);
const messages = (validate.errors ?? []).map(formatAjvError);

const result = {
  schema: path.relative(root, schemaPath),
  input: path.relative(root, inputPath),
  valid,
  checkedAt: new Date().toISOString(),
  errors: messages
};

if (report) {
  writeJson(path.resolve(root, report), result);
}

if (!valid) {
  console.error(`FAIL: ${result.input} does not match ${result.schema}`);
  for (const message of messages) {
    console.error(`- ${message}`);
  }
  process.exit(1);
}

console.log(`PASS: ${result.input} matches ${result.schema}`);
if (report) {
  console.log(`REPORT: ${path.relative(root, path.resolve(root, report))}`);
}
