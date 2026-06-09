# Google Search Console Verification Prep

- Deployed URL: `https://cut-or-die.pages.dev/`
- Property type: `URL prefix`
- Sitemap URL: `https://cut-or-die.pages.dev/sitemap.xml`
- Verification methods supported:
  - HTML file
  - HTML meta tag
- Current status: `verification file deployed, pending user verification`
- Active verification file: `https://cut-or-die.pages.dev/google781fd2ac57e4fa5a.html`

## Next manual steps

1. Open Google Search Console.
2. Add the URL-prefix property `https://cut-or-die.pages.dev/`.
3. Choose `HTML file` verification if prompted.
4. Confirm Google can read:

`https://cut-or-die.pages.dev/google781fd2ac57e4fa5a.html`

5. Click `Verify` in Search Console.
6. Submit sitemap:

`https://cut-or-die.pages.dev/sitemap.xml`

7. Request indexing for:

`https://cut-or-die.pages.dev/`

## Redeploy command used

```bash
wrangler pages deploy examples/cut_or_die/page/public --project-name cut-or-die
```

## Fallback mode

If Google switches to meta-tag verification instead, use:

```bash
node packages/google-verification/dist/prepare-google-verification.js \
  --mode meta-tag \
  --meta "<meta name=\"google-site-verification\" content=\"...\">" \
  --public examples/cut_or_die/page/public
```
