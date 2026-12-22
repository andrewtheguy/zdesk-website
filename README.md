# zdesk-website

The site at [zdesk.dev](https://zdesk.dev) for [zDesk](https://github.com/andrewtheguy/zdesk),
in English, Simplified Chinese (`/zh-CN`) and Traditional Chinese (`/zh-TW`), each
with a home page, a demo page (`/demo`), a page for [wlshare](https://github.com/andrewtheguy/wlshare)
(`/wlshare`), and the guides (`/guides`): using zDesk (`/guides/zdesk`) and setting up
wlshare (`/guides/wlshare`). It is a React Router app, built with Vite and prerendered
to static pages, served by Cloudflare as Workers static assets, with no Worker script. No URL but
the home page `/` ends in a slash: `/zh-CN` is built as `zh-CN.html` beside the `zh-CN/` folder of
its other pages, and Cloudflare redirects `/zh-CN/` to `/zh-CN`.

- `src/content.tsx`: the text of the home, demo and guides pages for each locale, and their videos.
- `src/guides/`: each guide's text, one file per locale under `zdesk/` and `wlshare/`, the diagrams and cards they draw with, and in `mockups.tsx` the screens they draw as text rather than show as captures: zDesk's target picker, its session menu and Clipboard panel, the screens of `zdesk tui`, one of its instances in a browser, and TigerVNC's dialogs.
- `src/wlshare/`: the wlshare page's text, one file per locale.
- `public/logo.svg`, `public/wlshare-logo.svg`: zDesk's and wlshare's logos, copies of each repository's own `logo.svg`. zDesk's is the favicon, and `public/favicon.ico` is it rendered at 16, 32 and 48 pixels for what takes no SVG icon: `for s in 16 32 48; do rsvg-convert -w $s -h $s public/logo.svg -o $s.png; done; magick 16.png 32.png 48.png public/favicon.ico`.
- `public/images/`: the stills, frames from the demo recordings' originals or captures of a session, each wider than 1600 pixels with a copy that wide beside it.
- `public/videos/`: the home page's video and its poster, the guides' soundless loops, and the demo videos, each with a poster of the same name and, where it has sound, a caption file per locale.
- `docs/demo-recordings.md`: the demo recordings still to make, how to capture each, and how to put one on the site.
- `wrangler.jsonc`: how Cloudflare serves `build/client`. Cloudflare answers a Range request for a static file with the whole file, so a video's index must come before its data (`-movflags +faststart`) for it to start before it is all downloaded.
- `site.config.mjs`: the site's URL and routes, for prerendering and the sitemap.
- `public/robots.txt`: lets every crawler, search engines and named AI crawlers alike, index the whole site, and declares Content Signals allowing search, AI input and AI training. The build adds `sitemap.xml` and `llms.txt`, the site summarized for language models from each prerendered page's title and description, and `llms-full.txt`, the text of every page as Markdown in one file. `src/meta.ts` gives every page its canonical URL, hreflang alternates (English as `x-default`) and schema.org JSON-LD.
- `public/_headers`: tells Cloudflare to send `llms.txt` and `llms-full.txt` as UTF-8; without it browsers garble the Chinese.

```bash
npm install
npm run build    # prerendered site in build/client
npm run preview  # serve build/client
npm run format   # rewrite files with Prettier; format:check only reports
```

Cloudflare's Workers Builds, connected to this repository in the Cloudflare dashboard, runs
`npm run build` and `npx wrangler deploy` on every push to `main`; `wrangler.jsonc` says what to
serve and how. `.github/workflows/format.yml` runs
`npm run format:check` on every push to `main` and on pull requests.
