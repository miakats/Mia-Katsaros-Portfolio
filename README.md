# Mia Katsaros — dance portfolio

Static site built with Eleventy from simple content files, hosted on Vercel, edited with Pages CMS.

---

## Editing guide for Mia

### How it works
- **Pages CMS** (app.pagescms.org) is the editor: a form for each page, plus **Site settings** for colors, fonts and capitalization.
- When you click **Save**, it stores the change on **GitHub** (which keeps every past version).
- **Vercel** sees the change and republishes the site, usually within a minute.
- Nothing can be permanently broken. If an edit goes wrong, open the project on vercel.com → **Deployments** → pick the last good one → **⋯ → Promote** (or "Instant Rollback").

### One-time setup
1. Go to **app.pagescms.org** and click **Sign in with GitHub** (use your miakats account).
2. When asked, **install the Pages CMS GitHub app** on your account. You can give it access to just the `Mia-Katsaros-Portfolio` repository.
3. Open **Mia-Katsaros-Portfolio** from the list. Bookmark the page.

### Making an edit
1. Open Pages CMS and pick a page in the left menu (Home, Bio, Reel, Photos, Resume, Contact) or **Site settings**.
2. Change the text in the boxes. In lists (resume rows, photos, stats) you can **add**, **remove** and **drag** items to reorder them.
3. Click **Save**.
4. Wait about a minute, then refresh the website.

### Common changes
| To change… | Where in Pages CMS |
|---|---|
| Bio or artist statement | **Bio** (use the toolbar for *italics* and **bold**) |
| A resume line | **Resume** → Sections → open the section → Rows |
| The downloadable resume PDF | **Site settings** → Resume PDF → upload the new PDF |
| Photos | **Photos** (or the photo row on **Bio**) → add an item → upload |
| Reel video | **Reel** → paste the new YouTube link |
| Email, Instagram | **Site settings** (updates every page at once) |
| Colors | **Site settings** → Colors (hex codes like `#8b1e24`; search "color picker" on Google to find one) |
| ALL CAPS on or off | **Site settings** → Heading capitalization / Menu, button and label capitalization |
| Fonts for the whole site | **Site settings** → Heading font / Paragraph font: type the exact name from fonts.google.com |
| Fonts for one page | That page → **Fonts for this page only** (leave blank to use the site fonts) |

**Note on capitalization:** headings are typed in normal case and *displayed* in capitals by the setting. Type text normally ("Watch the reel"), and the setting decides how it looks.

**Note on fonts:** heavy display fonts (Archivo Black, Anton, Bebas Neue) look right with Heading thickness **Normal**. Regular fonts (Montserrat, Inter, Poppins) need **Bold** or **Black** for the bold look.

---

## Technical notes

### Structure
| Path | What |
|---|---|
| `content/*.json` | All page text and settings (what Pages CMS edits) |
| `pages/*.njk` | Page layouts (one per page) |
| `templates/base.njk` | Shared head, menu, "Next" band, footer |
| `assets/css/style.css` | Styles; the **Settings** block at the top has the defaults, which `content/settings.json` overrides |
| `assets/js/main.js` | Menu, hero video choice, lightbox, copy button, contact form |
| `.pages.yml` | Pages CMS form definitions |
| `eleventy.config.cjs` | Build config and filters (fonts, colors, YouTube ID) |

URLs: `/`, `/bio`, `/reel`, `/photos`, `/resume`, `/contact` (`cleanUrls` in `vercel.json`).

- **Contact form:** Formspree ID is in Site settings (`formspreeId`). If empty, the form opens the visitor's email app instead.
- **Fonts** load from Google Fonts automatically, based on the names in settings (one `<link>` per font, built in `eleventy.config.cjs`).
- **Hero video:** `main.js` gives `hero-1080.mp4` (~11 MB) to screens at least 1024px wide on a fast connection and `hero.mp4` (720p, ~5 MB) otherwise. To swap the video, re-encode with:
  ```
  ffmpeg -i input.mov -an -vf "scale=1920:-2,fps=24" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart assets/video/hero-1080.mp4
  ffmpeg -i input.mov -an -vf "scale=1280:-2,fps=24" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/hero.mp4
  ffmpeg -i assets/video/hero.mp4 -frames:v 1 -q:v 4 assets/video/hero-poster.jpg
  ```

### Preview locally
```
npm install
npm start
```
Then open http://localhost:4321.

### Deploy
Vercel runs `npm run build` and publishes `_site/` (set in `vercel.json`). On the free Hobby plan, Vercel only deploys commits authored by the account owner (Mia). Commits from collaborators show as "Blocked" until Mia's next save, which deploys everything.
