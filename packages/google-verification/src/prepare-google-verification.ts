import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

type Args = {
  content?: string;
  file?: string;
  meta?: string;
  mode?: string;
  publicDir?: string;
};

declare const process: {
  argv: string[];
  cwd(): string;
  exit(code?: number): never;
};

const CANONICAL_BASE_URL = "https://cut-or-die.pages.dev/";

function usage(): never {
  console.error(
    "Usage:\n" +
      "  node packages/google-verification/dist/prepare-google-verification.js --mode html-file --file googleXXXXXXXXXXXX.html --content \"google-site-verification: googleXXXXXXXXXXXX.html\" --public examples/cut_or_die/page/public\n" +
      "  node packages/google-verification/dist/prepare-google-verification.js --mode meta-tag --meta \"<meta name=\\\"google-site-verification\\\" content=\\\"...\\\">\" --public examples/cut_or_die/page/public"
  );
  process.exit(1);
  throw new Error("Unreachable");
}

function parseArgs(argv: string[]): Args {
  const args: Args = {};

  for (let index = 2; index < argv.length; index += 1) {
    const token = argv[index];
    const value = argv[index + 1];

    if (!token.startsWith("--") || !value) {
      usage();
    }

    switch (token) {
      case "--mode":
        args.mode = value;
        break;
      case "--file":
        args.file = value;
        break;
      case "--content":
        args.content = value;
        break;
      case "--meta":
        args.meta = value;
        break;
      case "--public":
        args.publicDir = value;
        break;
      default:
        usage();
    }

    index += 1;
  }

  return args;
}

function ensurePublicDir(publicDir: string): string {
  const absolutePublicDir = path.resolve(process.cwd(), publicDir);
  mkdirSync(absolutePublicDir, { recursive: true });
  return absolutePublicDir;
}

function createHtmlFileVerification(publicDir: string, fileName: string, content: string): void {
  const absolutePublicDir = ensurePublicDir(publicDir);
  const targetPath = path.join(absolutePublicDir, fileName);
  writeFileSync(targetPath, content, "utf8");

  console.log(`Verification file created:\n${path.relative(process.cwd(), targetPath).replace(/\\/g, "/")}`);
  console.log("");
  console.log(`Public URL after deploy:\n${new URL(fileName, CANONICAL_BASE_URL).toString()}`);
}

function injectMetaVerification(publicDir: string, metaTag: string): void {
  const absolutePublicDir = ensurePublicDir(publicDir);
  const indexPath = path.join(absolutePublicDir, "index.html");
  const html = readFileSync(indexPath, "utf8");

  if (html.includes(metaTag)) {
    console.log("Meta verification tag already present in index.html.");
    return;
  }

  const headCloseIndex = html.indexOf("</head>");
  if (headCloseIndex === -1) {
    throw new Error("index.html does not contain </head>.");
  }

  const updatedHtml = `${html.slice(0, headCloseIndex)}    ${metaTag}\n${html.slice(headCloseIndex)}`;
  writeFileSync(indexPath, updatedHtml, "utf8");

  console.log("Meta verification tag injected into index.html.");
  console.log("");
  console.log(`Canonical property URL:\n${CANONICAL_BASE_URL}`);
}

function main(): void {
  const args = parseArgs(process.argv);

  if (!args.mode || !args.publicDir) {
    usage();
  }

  if (args.mode === "html-file") {
    if (!args.file || args.content === undefined) {
      usage();
    }

    createHtmlFileVerification(args.publicDir, args.file, args.content);
    return;
  }

  if (args.mode === "meta-tag") {
    if (!args.meta) {
      usage();
    }

    injectMetaVerification(args.publicDir, args.meta);
    return;
  }

  usage();
}

main();
