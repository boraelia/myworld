# halflight

A single-page, no-build personal site: a living clock, a rotating set of quotations, and an image backdrop that drifts behind them. Plain HTML, CSS, and JavaScript — no frameworks, no dependencies, no build step.

```
index.html      page structure
styles.css      layout, type, motion
app.js          clock, quotes, canvas background
background.jpg  the backdrop image
favicon.svg     small mark
```

## Preview locally

Double-click `index.html`. That's all — it is a static page with no build step or server-side code.

If you prefer a local server, any static server works:

```sh
npx serve .          # with Node
python -m http.server 8000   # with Python
```

## Put it online (free)

You own the domain; the hosting can be free static hosting. Any of these work:

**Vercel**
1. Push this folder to a GitHub/GitLab/Bitbucket repo, or run `npx vercel` from this folder.
2. Framework preset: **Other**. Build command: none. Output directory: leave blank (or `.`). No environment variables or server functions are needed.
3. After the first deploy, add your domain under **Project → Settings → Domains** and point its DNS at Vercel.

**Netlify Drop — fastest**
1. Go to <https://app.netlify.com/drop>.
2. Drag this whole folder onto the page.
3. When it gives you a `*.netlify.app` URL, open **Domain settings → Add a domain** and enter your domain.
4. At your registrar, point the domain at Netlify (either change nameservers to Netlify's, or add the CNAME/A records Netlify shows). HTTPS is issued automatically.

**Cloudflare Pages**
1. Push this folder to a GitHub/GitLab repo.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Build command: none. Output directory: `/`. Deploy.
4. Under **Custom domains**, add your domain. If the domain is already on Cloudflare, this is one click; otherwise update the nameservers at your registrar.

**GitHub Pages**
1. Create a repo and push these files to `main`.
2. **Settings → Pages → Build from branch → main / root**.
3. Add a file named `CNAME` containing just your domain (e.g. `example.com`).
4. At your registrar, add the A/AAAA records GitHub lists, plus a CNAME for `www`.

Any static host works (Vercel, Render, S3 + CloudFront, plain nginx). There is nothing to compile.

## Make it yours

- **Name and wording** — search `index.html` for `halflight` (title, description) and edit the footer tagline directly.
- **Quotes** — edit the `QUOTES` array at the top of `app.js`; add or remove as many as you like.
- **Background image** — replace `background.jpg` with your own (keep the filename), or change `background` in `CONFIG` at the top of `app.js`. The image is cropped to cover the screen and drifts slowly; portrait screens focus toward the right side of the frame.
- **Timing** — `quoteEvery` in `CONFIG` (milliseconds). The quotation button advances manually; hovering or focusing the quote pauses auto-rotation.
- **24h vs 12h** — set `hour12: true` in `CONFIG`.
- **Fonts** — the page loads [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) from Google Fonts. To go fully self-hosted/offline, download the font and swap the `<link>` for an `@font-face` rule in `styles.css`.

## Notes

- Works without a build step; all paths are relative.
- Respects `prefers-reduced-motion`: the background becomes a still image and transitions are effectively instant.
- The canvas renders at a capped resolution and ~30 fps, so it stays light on phones and large displays.
- Clock and time zone offset follow the visitor's own device settings.
- No analytics, cookies, or third-party scripts beyond the font CDN.
- Use a background image you have the right to publish.
