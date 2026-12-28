# RF62X-SDK documentation

[Published site](https://riftek-llc.github.io/RF62X-SDK/) · [Deployment history](https://github.com/RIFTEK-LLC/RF62X-SDK/actions/workflows/docs.yml)

## Local preview

Use Node.js 24 and npm. From `Docs/site`, run:

```sh
npm ci
npm run build
node check-links.cjs
npm run serve
```

Open [the local site](http://127.0.0.1:6270/RF62X-SDK/). The project prefix
is required for assets and internal links. For live editing, use `npm start`
instead of `npm run serve`.

## Publishing

Push changes under `Docs/site/` to `master`. The [workflow](../../.github/workflows/docs.yml)
builds the site, checks local references and deploys the generated files to
GitHub Pages. Keep **Settings → Pages → Source** set to **GitHub Actions**.
Do not commit the generated `build/` directory.
