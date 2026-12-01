# Mia Katsaros — dance portfolio

Plain static site (HTML/CSS/JS, no build step), hosted on Vercel.

---

## Editing guide for Mia

### How it works
- **GitHub** stores the website's files (like a Google Drive folder that keeps every past version).
- **Vercel** watches that GitHub folder. Whenever a file changes there, Vercel republishes the site automatically, usually in under a minute.
- So to change the site you **edit a file on github.com and click "Commit changes."** That's it: you never need to touch Vercel to make an edit.
- Nothing can be permanently broken: every version is saved. If an edit goes wrong, open the project on vercel.com → **Deployments** → pick the last good one → **⋯ → Promote** (or "Instant Rollback") to put it back.

### Making an edit
1. Go to the repository on github.com.
2. Click the file you want (list below), then the **pencil icon** (Edit).
3. Make your change. Only change the words between tags: e.g. in `<p>Some text</p>`, change `Some text`, and leave the `<p>` and `</p>` alone.
4. Click **Commit changes…** → **Commit changes**.
5. Wait about a minute, then refresh the site.

**To replace a file** (new resume PDF, new photo): open the folder (e.g. `assets/docs`), click **Add file → Upload files**, drop in the new file **with the exact same name** as the old one, and commit. It replaces the old one.

### Which file has what
| To change… | Edit this file |
|---|---|
| Bio, artist statement | `bio.html` |
| Reel video | `reel.html`: replace the YouTube ID `PI2Usi3B12Y` (appears twice) with the new one, the part after `youtu.be/` |
| Photos | upload to `assets/img/`, then copy a `<figure>` line in `photos.html` and change the file name |
| Resume (web version) | `resume.html` |
| Resume (PDF download) | upload a new `Mia-Katsaros-Resume.pdf` to `assets/docs/` |
| Email / Instagram | `contact.html`, and the footer at the bottom of every `.html` file |
| **Fonts and colors** | `assets/css/style.css` (see below) |

### Changing fonts
All fonts are controlled at the very top of `assets/css/style.css`.

1. **Pick a font** on [fonts.google.com](https://fonts.google.com). Click it → **Get font** → **Get embed code**. In the code shown, copy the part that starts with `family=` and ends before `&display`, e.g. `family=Montserrat:wght@400;800`.
2. **Load it:** in `style.css`, find the `@import url("https://fonts.googleapis.com/css2?...")` line and paste `&` + what you copied right before `&display=swap`.
   Example: `...family=Archivo:ital,wght@0,400;0,600;0,700;1,400&family=Montserrat:wght@400;800&display=swap`
3. **Use it on the whole site:** change `--display` (headings) or `--body` (paragraph text) inside `:root`, e.g. `--display: "Montserrat", sans-serif;`
4. **Or use it on one page only:** a few lines below `:root` there's one line per page, like
   `/* .page-bio main { --display: "Archivo Black", sans-serif; --body: "Archivo", sans-serif; } */`
   Delete the `/*` at the start and the `*/` at the end to turn it on, then change the font names in quotes. Per-page fonts don't affect the top menu, so the site's branding stays consistent.

Tip: the page's colors are in the same `:root` block (`--accent` is the deep red).

---

## Technical notes

### Pages
| File | URL | Content |
|---|---|---|
| `index.html` | `/` | Video hero with name, quick links |
| `bio.html` | `/bio` | Headshot, bio, choreographic debut, artist statement |
| `reel.html` | `/reel` | Embedded YouTube reel |
| `photos.html` | `/photos` | Headshots (downloadable) + movement gallery with lightbox |
| `resume.html` | `/resume` | Web version of the resume + PDF download |
| `contact.html` | `/contact` | Email, Instagram, contact form |

- **Contact form:** paste the Formspree form ID into `FORMSPREE_ID` at the top of `assets/js/main.js`. While it's empty, the form opens the visitor's email app instead.
- **Hero video:** two muted versions. `main.js` gives `hero-1080.mp4` (1080p, ~11 MB) to screens at least 1024px wide on a fast connection, and `hero.mp4` (720p, ~5 MB) to phones and slow connections. `hero-poster.jpg` is the first frame, shown while loading. To swap the video, re-encode with:
  ```
  ffmpeg -i input.mov -an -vf "scale=1920:-2,fps=24" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart assets/video/hero-1080.mp4
  ffmpeg -i input.mov -an -vf "scale=1280:-2,fps=24" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/hero.mp4
  ffmpeg -i assets/video/hero.mp4 -frames:v 1 -q:v 4 assets/video/hero-poster.jpg
  ```

### Preview locally
```
node serve.js
```
Then open http://localhost:4321.

### Deploy
1. Push this folder to a GitHub repo (ideally under Mia's GitHub account, with David added as a collaborator).
2. vercel.com (Mia's account, sign in with GitHub) → Add New → Project → import the repo (Framework preset: **Other**, no build command).
3. Project → Settings → Domains → add the custom domain and follow the DNS instructions.
4. After the domain is live, change the `og:image` tags to the full URL (e.g. `https://miakatsaros.com/assets/img/headshot.jpg`) so link previews show the headshot.
