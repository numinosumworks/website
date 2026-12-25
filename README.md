# numinosum.works

The website for Numinosum Works. A single static page with no build step.

- `public/index.html` is the whole site.
- `public/favicon.svg` and `public/og.png` are the icon and the link preview image.
- `wrangler.jsonc` tells Cloudflare Workers to serve the `public` folder.

## Preview

Open `public/index.html` in a browser.

## Deploy

Connect this repository to a Cloudflare Workers project. Every push to `main` deploys the `public` folder. To deploy by hand, run `npx wrangler deploy`.

## Rights

The Numinosum Works name, mark and site content are all rights reserved.
