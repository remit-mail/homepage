# homepage

Three static pages, `/`, `/privacy` and `/terms`, built with Astro on Fabric's tokens and components. They work without JavaScript, and a visitor's browser asks nothing of another site. Below `/reader/`, `src/worker.ts` serves the reader's manual from GitHub Pages, which builds it from `doc/remit.email` in remit-mail/reader; the Worker gives those pages their own Content-Security-Policy, and the visitor stays on remit.email.

## Rules

- The text belongs to Matthijs. Never reword it in a code change.
- Every claim is about what app.remit.email or the released version does today. A part that waits for a feature sits behind a switch in `src/site.ts`.
- `<Open />` marks an answer the text still waits for. It shows on the preview, and the deploy to remit.email fails while one is left.
- No trackers, cookies, or fonts and pictures from elsewhere. The Content-Security-Policy in `public/_headers` makes the browser refuse them.
- Pages fill from the left. Check a change at 390px and on a desktop, in light and dark.
- Run `npm run fix` before a commit and `npm run ci` before a push. Commits and pull requests carry no attribution lines.

## What the code does not tell you

1. `src/styles/tokens.css` is a copy of `starter-kit/src/styles/tokens.css` in [mvhenten/fabric](https://github.com/mvhenten/fabric). Change it there and copy again. The classes in `src/components/LinkButton.astro` come from `src/components/ui/button.tsx` there; the file itself would bring React into this repository.
2. The pictures come from the Storybook of remit-mail/reader-ui, which shows made-up mail. Never take one from a real mailbox. They are assets of a GitHub release of this repository, and the build downloads them, so git holds none and visitors get them from our own site. `npm-scripts/take-pictures.mjs` says how to replace them.
3. Workers Builds deploys every push to `main` with `npm run deploy`. The project, its token and its variables are the `remit-homepage` entry in [mvhenten/cloudflare-builds-bootstrap](https://github.com/mvhenten/cloudflare-builds-bootstrap). Without `HOMEPAGE_HOSTNAME` the deploy is a preview on workers.dev that asks search engines to stay away. With it, the site answers on that domain only.
4. A change to the variables reaches the site on the next push to `main`.
5. Cloudflare rewrites email addresses on remit.email's pages into a script. The comments in `src/components/EmailLink.astro` stop that, so every link to an address uses it.
6. `public/logo-120.png` is the logo as Google asks for it: square, 120 by 120 pixels, under 1 MB.
