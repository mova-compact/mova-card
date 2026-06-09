type PathResult = {
  bodyPreview: string;
  contentType: string | null;
  ok: boolean;
  parseStatus: "not_checked" | "pass" | "fail";
  path: string;
  status: number;
};

type VisibilityResult = {
  baseUrl: string;
  checkedAt: string;
  homepageContainsDiscoveryLinks: boolean;
  paths: PathResult[];
  robotsAllowsCrawling: boolean;
};

declare const process: {
  argv: string[];
  exit(code?: number): never;
};

const REQUIRED_PATHS = [
  "/",
  "/mova-card.json",
  "/openapi.yaml",
  "/jsonld.json",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.json"
] as const;

function usage(): never {
  console.error("Usage: node packages/visibility-check/dist/check.js <DEPLOYED_URL>");
  process.exit(1);
  throw new Error("Unreachable");
}

function toAbsoluteUrl(baseUrl: string, pathName: string): string {
  return new URL(pathName, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`).toString();
}

async function checkPath(baseUrl: string, pathName: string): Promise<PathResult> {
  const response = await fetch(toAbsoluteUrl(baseUrl, pathName), {
    redirect: "follow"
  });
  const body = await response.text();
  const contentType = response.headers.get("content-type");
  let parseStatus: PathResult["parseStatus"] = "not_checked";

  if (pathName === "/mova-card.json" || pathName === "/jsonld.json") {
    try {
      JSON.parse(body);
      parseStatus = "pass";
    } catch {
      parseStatus = "fail";
    }
  }

  return {
    bodyPreview: body.slice(0, 200),
    contentType,
    ok: response.ok,
    parseStatus,
    path: pathName,
    status: response.status
  };
}

function renderSummary(result: VisibilityResult): string {
  return JSON.stringify(result, null, 2);
}

async function main(): Promise<void> {
  const [, , baseUrlArg] = process.argv;
  if (!baseUrlArg) {
    usage();
  }

  const baseUrl = new URL(baseUrlArg).toString();
  const absoluteRootUrl = toAbsoluteUrl(baseUrl, "/");
  const homepageResponse = await fetch(absoluteRootUrl, {
    redirect: "follow"
  });
  const homepageBody = await homepageResponse.text();
  const homepageEntry: PathResult = {
    bodyPreview: homepageBody.slice(0, 200),
    contentType: homepageResponse.headers.get("content-type"),
    ok: homepageResponse.ok,
    parseStatus: "not_checked",
    path: "/",
    status: homepageResponse.status
  };
  const remainingPaths = REQUIRED_PATHS.filter((pathName) => pathName !== "/");
  const otherEntries = await Promise.all(remainingPaths.map((pathName) => checkPath(baseUrl, pathName)));
  const paths = [homepageEntry, ...otherEntries];
  const robots = paths.find((entry) => entry.path === "/robots.txt");
  const robotsAllowsCrawling = robots?.bodyPreview.includes("Allow: /") ?? false;
  const homepageContainsDiscoveryLinks = ["/mova-card.json", "/openapi.yaml", "/jsonld.json"].every((needle) =>
    homepageBody.includes(needle)
  );

  const result: VisibilityResult = {
    baseUrl,
    checkedAt: new Date().toISOString(),
    homepageContainsDiscoveryLinks,
    paths,
    robotsAllowsCrawling
  };

  console.log(renderSummary(result));
}

void main();
