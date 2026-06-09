# Cloudflare Deploy Skill

## Purpose

Deploy an already generated static MOVA Card page directory to Cloudflare Pages with Wrangler.

This skill does not rebuild the page.

This skill does not redesign the page.

This skill takes the current `public/` output as-is and turns it into a public URL plus deployment evidence.

## Canonical input

- static `public/` directory
- current git commit hash
- target Cloudflare Pages project name

For the first Cut Or Die deployment:

```text
public dir: examples/cut_or_die/page/public
project: mova-card-cut-or-die
```

## Pre-deploy checks

Required before deploy:

```text
index.html exists
mova-card.json exists
openapi.yaml exists
jsonld.json exists
robots.txt exists
sitemap.xml exists
mova-card validation PASS
```

Also keep package build checks green for:

- `packages/reference-discovery`
- `packages/page-generator`
- `packages/shared`

## Deploy command

Canonical Wrangler command:

```text
wrangler pages deploy examples/cut_or_die/page/public --project-name mova-card-cut-or-die
```

If the Pages project does not exist yet, create or confirm the project with the same name:

```text
mova-card-cut-or-die
```

Cloudflare Pages direct upload with Wrangler is the deployment surface for this skill. Cloudflare documents `wrangler pages deploy <DIRECTORY> --project-name=<PROJECT_NAME>` for prebuilt assets. Source: [Cloudflare Pages docs](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

## Post-deploy output

Required outputs:

- deployed URL
- deployment timestamp
- commit hash
- deployment evidence file
- visibility check result

## Visibility checks

Check the deployed URL for:

- `/`
- `/mova-card.json`
- `/openapi.yaml`
- `/jsonld.json`
- `/robots.txt`
- `/sitemap.xml`
- `/manifest.json`

PASS requires:

- HTTP 200 on required paths
- `mova-card.json` parses as JSON
- `jsonld.json` parses as JSON
- `robots.txt` allows crawling
- homepage exposes current discovery links if generated

## Evidence record

Record deployment evidence under:

```text
examples/cut_or_die/deployment/
```

Minimum artifacts:

- `deployment-evidence.json`
- `visibility-check.md`

## NO-GO

Stop if:

- public directory is missing
- required files are missing
- MOVA Card validation fails
- Wrangler deploy fails
- deployed URL is unreachable
- required discovery files are unavailable after deploy

## Boundary

Do not change:

- MOVA Card schema
- page design
- photo role workflow
- agent or MCP behavior
- booking runtime

This skill is for first public proof, not for content polish.
