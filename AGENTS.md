# Repository instructions

Keep this file to rules that change how work is performed. What the site
contains and how it is built belong in the README.

- Strict no backward-compatibility or legacy paths: a page or file that moves
  or is renamed leaves no redirect or alias behind.
- Every page is in English, Simplified Chinese (`zh-CN`) and Traditional
  Chinese (`zh-TW`); a change to the text of one changes all three. The one
  exception is `public/404.html`, the single fallback Cloudflare serves for
  every missing path in every locale: it stays in English only, by choice.
  Don't localize it, and don't report it as untranslated.
- Translate Simplified (`zh-CN`) and Traditional (`zh-TW`) Chinese each from the
  English, never one by converting the other's characters: their technical terms
  differ (网关/閘道, 配置/設定, 软件包/套件, 会话/工作階段, 文件/檔案), so each
  keeps its own vocabulary.
- Name the product zDesk in prose and on the page, and zdesk where it is a
  command, path or identifier.
- Keep `llms.txt` and `llms-full.txt` in sync with the pages. The build writes
  both from the prerendered pages, so never edit them by hand. After changing a
  page, build and read its section in `build/client/llms-full.txt`: if text is
  missing, run together or cluttered with controls, fix
  `scripts/generate-llms-full.mjs`. Give a new diagram an accessible
  description and a new mockup a caption, since that is all the file has of
  them. The introductions and the source code links are written in
  `scripts/generate-llms.mjs` and `scripts/generate-llms-full.mjs`; update them
  there when what they say changes.
- After a change run `npm run format`, `npm run typecheck`, `npm run lint` and
  `npm run build`.
  Check a page in the prerendered `build/client`, served by `npm run preview`,
  not through the Vite dev server.
