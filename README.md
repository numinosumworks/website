<p align="center">
  <img src="https://raw.githubusercontent.com/numinosumworks/branding/main/social/banner.png" alt="Numinosum Works: software with a shadow" width="100%">
</p>

# website

The source of [numinosum.works](https://numinosum.works), the website for [Numinosum Works](https://github.com/numinosumworks). It is a single static page with no build step and no dependencies.

## What is in here

| Path | What it does |
|---|---|
| [`public/index.html`](public/index.html) | The whole site: markup and styles in one file |
| [`public/mandala.js`](public/mandala.js) | The hero mandala in 3D, built from the measurements of the SVG in `index.html` |
| [`public/works/`](public/works) | The mandala of each work, copied from the small versions in [branding](https://github.com/numinosumworks/branding) |
| [`public/favicon.svg`](public/favicon.svg) | The browser tab icon |
| [`public/og.png`](public/og.png) | The image shown when the site is shared as a link |
| [`wrangler.jsonc`](wrangler.jsonc) | Tells Cloudflare Workers to serve the `public` folder |

## Preview

Serve the `public` folder over HTTP, for example with `npx serve public`, and open the address it prints. Opening the file directly shows the flat mark only, because browsers block script modules on `file://`.

## Deploy

Connect this repository to a Cloudflare Workers project. Every push to `main` then deploys the `public` folder. To deploy by hand, run `npx wrangler deploy`.

## Changing the site

Edit `public/index.html` and open a pull request. Merging it puts the change live. Colours are defined once at the top of the file and match the tokens in the [branding](https://github.com/numinosumworks/branding) repository.

## Related

- [branding](https://github.com/numinosumworks/branding): logo, colours and type
- [.github](https://github.com/numinosumworks/.github): the organization page and shared files

## Rights

The Numinosum Works name, mark and site content are all rights reserved.

Questions: [hello@numinosum.works](mailto:hello@numinosum.works)
