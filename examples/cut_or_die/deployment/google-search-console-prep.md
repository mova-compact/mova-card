# Google Search Console Verification Prep

- Deployed URL: `https://cut-or-die.pages.dev/`
- Property type: `URL prefix`
- Sitemap URL: `https://cut-or-die.pages.dev/sitemap.xml`
- Verification methods supported:
  - HTML file
  - HTML meta tag
- Current status: `pending user verification`

## Next manual steps

1. Open Google Search Console.
2. Add the URL-prefix property `https://cut-or-die.pages.dev/`.
3. Copy the Google verification artifact:
   - HTML file payload
   - or HTML meta tag
4. Run the matching local preparation command with `packages/google-verification`.
5. Redeploy with:

```bash
wrangler pages deploy examples/cut_or_die/page/public --project-name cut-or-die
```

6. Click `Verify` in Search Console.
7. Submit sitemap `https://cut-or-die.pages.dev/sitemap.xml`.
8. Request indexing for `https://cut-or-die.pages.dev/`.
