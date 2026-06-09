# Google Search Console Visibility

This repository supports manual Google Search Console ownership verification for the deployed MOVA Card page.

Current canonical property URL:

`https://cut-or-die.pages.dev/`

This workflow prepares verification artifacts only.

It does not log into Google, submit forms, or automate Search Console UI.

## Manual workflow

1. Open Google Search Console.
2. Add a `URL prefix` property for `https://cut-or-die.pages.dev/`.
3. Choose one verification method:
   - HTML file
   - HTML meta tag
4. Give the verification file payload or meta tag to Codex.
5. Build the helper package:

```bash
npm run build:google-verification
```

6. If Google gives an HTML file:

```bash
node packages/google-verification/dist/prepare-google-verification.js \
  --mode html-file \
  --file googleXXXXXXXXXXXX.html \
  --content "google-site-verification: googleXXXXXXXXXXXX.html" \
  --public examples/cut_or_die/page/public
```

7. If Google gives an HTML meta tag:

```bash
node packages/google-verification/dist/prepare-google-verification.js \
  --mode meta-tag \
  --meta "<meta name=\"google-site-verification\" content=\"...\">" \
  --public examples/cut_or_die/page/public
```

8. Redeploy the static page:

```bash
wrangler pages deploy examples/cut_or_die/page/public --project-name cut-or-die
```

9. Click `Verify` in Search Console.
10. Submit sitemap:

`https://cut-or-die.pages.dev/sitemap.xml`

11. Open URL Inspection for:

`https://cut-or-die.pages.dev/`

12. Click `Request Indexing`.

## Supported verification modes

### HTML file

- Creates the exact Google-provided file in `examples/cut_or_die/page/public/`
- Preserves the provided content exactly
- Does not modify any other file

### HTML meta tag

- Injects the exact Google-provided meta tag into the `<head>` of `index.html`
- Avoids duplicate insertion if the same tag already exists
- Preserves the rest of the page

## Notes

- Use the current canonical Pages domain only: `https://cut-or-die.pages.dev/`
- Do not hardcode Google verification tokens in repository scripts
- This task does not prove ownership until the user completes verification inside Search Console
