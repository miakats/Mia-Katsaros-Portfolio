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
| Menu: rename, reorder, add, remove | **Site settings** → Top menu |
| Footer links and text | **Site settings** → Footer links / Footer text |
| Colors, fonts, capitalization, sizes | **Site settings** (colors are hex codes like `#8b1e24`) |
| Tab icon letters ("MK") | **Site settings** → Browser tab icon letters |
| Email, Instagram, resume PDF | **Site settings** (updates every page at once) |
| Home video, its darkening, name, buttons | **Home** |
| Bio text, headshot (and which side), photo row | **Bio** |
| Reel video and the buttons under it | **Reel** |
| Photo order, columns, spacing, shape, crop | **Photos / Gallery** → each group's **Layout** |
| A resume line | **Resume** → Sections → open the section → Rows |
| Contact list, form labels, button and messages | **Contact** |
| The big dark "Next" link at the bottom | Each page → **"Next" band** |
| Extra text, photos, videos, buttons on any page | That page → **Extra sections** |
| A whole new page | **New pages** → New entry. Then add it to **Site settings → Top menu** |

### Photo layouts
Every photo group has a **Layout**:
- **Style:** *Staggered* keeps each photo's own shape (collage). *Grid* lines photos up in even rows.
- **Columns** for computer, tablet and phone.
- **Space between photos** in pixels.
- **Photo shape:** `original`, or width:height like `1:1` (square), `4:5` (portrait), `3:2` (landscape). Photos are cropped to fit.
- **When cropping, keep:** top, middle or bottom.

### New pages
- The title becomes the address: "Workshops" → `/workshops`. Names already used by built-in pages (Bio, Reel, Photos, Resume, Contact) are skipped, so pick a different title.
- Build the page from **Sections**: text, photos, YouTube videos, buttons and highlight boxes, in any order (drag to reorder).
- Turn **Published** off to hide a page without deleting it.
- A new page doesn't show in the menu until you add it under **Site settings → Top menu** with its address.

### Good to know
- **Capitalization:** type text normally; the capitalization settings decide how it looks.
- **Emptying a field:** labels you empty (like "Name" on the form) come back as the default. To hide something, use its **Show** switch.
- **Fonts:** heavy display fonts (Archivo Black, Anton, Bebas Neue) look right with Heading thickness **Normal**; regular fonts (Montserrat, Inter) need **Bold** or **Black**.
- **Videos:** compress before uploading (free HandBrake app, or an online MP4 compressor) to under ~10 MB, or the home page will load slowly.

### What still needs code
Fundamentally new designs or behaviors (a new kind of section, animations, a different header style), the built-in pages' own section order and addresses, and anything outside the site (domain and hosting on Vercel, where form emails go on Formspree).

---

## Technical notes

### Structure
| Path | What |
|---|---|
| `content/*.json` | All page text and settings (what Pages CMS edits) |
| `content/newpages/*.json` | Extra pages made in Pages CMS; file name = address. Built by `pages/newpage.njk` |
| `templates/macros.njk` | Photo groups, buttons and page-builder sections (`_block`: text, photos, video, buttons, highlight) |
| `pages/*.njk` | Page layouts (one per page) |
| `templates/base.njk` | Shared head, menu, "Next" band, footer |
| `assets/css/style.css` | Styles; the **Settings** block at the top has the defaults, which `content/settings.json` overrides |
| `assets/js/main.js` | Menu, hero video choice, lightbox, copy button, contact form |
| `.pages.yml` | Pages CMS form definitions |
| `eleventy.config.cjs` | Build config and filters (fonts, colors, YouTube ID) |

URLs: `/`, `/bio`, `/reel`, `/photos`, `/resume`, `/contact` (`cleanUrls` in `vercel.json`).

- **Contact form:** Formspree ID is in Site settings (`formspreeId`). If empty, the form opens the visitor's email app instead.
- **Pages CMS drops empty fields** when saving, so templates treat a missing label as its default, and use explicit `show` booleans for hiding.
- **Favicon** is generated from Site settings (`pages/favicon.njk` → `/favicon.svg`).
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
