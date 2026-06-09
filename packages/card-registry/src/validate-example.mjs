import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const schemaPath = path.join(root, "schemas", "mova-card.schema.json");
const actionSchemaPath = path.join(root, "schemas", "action.schema.json");
const policySchemaPath = path.join(root, "schemas", "policy.schema.json");
const targetArg = process.argv[2];
const examplePath = targetArg
  ? path.resolve(root, targetArg)
  : path.join(root, "examples", "barber-example.mova-card.json");

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
ajv.addSchema(JSON.parse(fs.readFileSync(actionSchemaPath, "utf8")), "./action.schema.json");
ajv.addSchema(JSON.parse(fs.readFileSync(policySchemaPath, "utf8")), "./policy.schema.json");

const validate = ajv.compile(JSON.parse(fs.readFileSync(schemaPath, "utf8")));
const data = JSON.parse(fs.readFileSync(examplePath, "utf8"));

if (!validate(data)) {
  console.error(JSON.stringify(validate.errors, null, 2));
  process.exit(1);
}

console.log(`PASS: ${path.relative(root, examplePath)} is valid`);
