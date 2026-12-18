# The Ten Ox-Herding Pictures — an interactive scroll journey

A scroll-driven, ink-wash website that walks through the Ten Ox-Herding Pictures of Zen Buddhism (after Kuòān Shīyuǎn, 12th c.). The path you follow turns out to be an ensō.

It's a static site: plain HTML, CSS and JavaScript, with no build step and no npm. GSAP, ScrollTrigger and Lenis load from a CDN.

## Where things live

```
index.html          the scroll journey
text.html           plain, printable version of all the writing
css/style.css       shared styles (palette, fonts, panels, seals)
css/text.css        styles and print rules for text.html
js/content.js       ALL text: edit this file to change any words
js/main.js          setup: fills the page, Lenis, ScrollTrigger
js/journey.js       the camera, scroll timeline, panels, progress dots, keyboard
js/enso.js          the shape of the ensō brush circle
js/scenes.js        the ink scenes, painted stroke by stroke as you scroll
js/interactions.js  the small interaction for each stage
js/render.js        helpers that turn content.js text into HTML (used by both pages)
js/text-page.js     builds text.html from content.js
tools/bake-text.mjs saves a copy of the text into the HTML for browsers without JavaScript
```

### Editing the writing

Open `js/content.js`. Every visible word is there, between backticks.

- New paragraph: leave a blank line.
- Italics: `*words*`. Link: `[words](https://example.com)`.
- Citation: `{hori}` shows as (Hori) and links to that entry in Works Cited. The names are the `id`s in the `sources` list. Cite two at once with `{suzuki, senzaki}`.

Each stage has three pieces of prose: `picture` (what is physically there), `explanation` (the traditional meaning, with sources) and `version` (this site's own interpretation).

Afterwards, if you have Node, run this so the copy of the text saved in the HTML files matches:

```powershell
node tools/bake-text.mjs
```

That saved copy is only shown when JavaScript can't run. Everyone else sees `content.js` directly.

### Switches

In `js/main.js`, `USE_LENIS = false` turns off smooth scrolling and uses the browser's normal scrolling.

Stage 6's flute is synthesized in the browser, so no audio file is needed.

If your browser keeps showing an old version after you edit a file, do a hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac).

In `js/journey.js`, `PACE` sets how much scrolling each part takes (travel between stages, how long each stage holds still, the finale). In `js/scenes.js`, `USE_INK_FILTER = false` turns off the ink-edge texture if a slow laptop stutters.

### Navigating

Click the dots on the right to jump to a stage; hover or tab to one to see its name. ← / → and Page Up / Page Down step one stage at a time; ↑ / ↓ scroll normally so long text panels can be read line by line.

## Run it locally

The site uses JavaScript modules, which browsers won't load from a `file://` address, so you can't just double-click `index.html`. Serve the folder with any small local server instead. Pick one:

**Python** (installed on most computers):

```powershell
python -m http.server 8000
```

**Node** (if you have it):

```powershell
npx serve .
```

**VS Code:** install the "Live Server" extension, right-click `index.html`, and choose *Open with Live Server*.

Then open <http://localhost:8000> (or the address the tool prints). The text version is at <http://localhost:8000/text.html>.

## Accessibility and devices

- **Reduced motion:** if the viewer's system asks for reduced motion, the camera doesn't travel and nothing slides or drifts. Each stage crossfades to the next through blank paper, and every word stays readable. To preview it, add `?motion=reduce` to the address, e.g. `http://localhost:8000/?motion=reduce`.
- **Phones and narrow windows (under 900px wide):** the scene sits at the top, the text panel sits below it, and the panel scrolls up over the scene as you read. Hints and buttons move to the top-left. Hover interactions work as taps. Press-and-hold works with a finger.
- **If something fails to load:** without the animation libraries, the journey still works with ordinary scrolling (only the small interactions are missing). Without JavaScript, the first page links to the text version, which has the full text saved in it.
- **Performance:** the ink-edge texture is skipped on phones. On a computer that can't keep scrolling smooth with it, it switches off automatically.
- **Keyboard:** ← / → or Page Up / Page Down step through the stages, then the reflection, then the sources. Tab reaches the "Read as text" link, the progress dots, and the stage buttons.
- **Grading copy:** `text.html` has every word in plain reading order. Its "Print / save as PDF" button opens the print dialog; choose "Save as PDF". Each stage starts on a new page.

## Deploy to GitHub Pages

You need a GitHub account and Git installed (check by running `git --version`; if it isn't installed, get it from <https://git-scm.com/downloads>).

1. Create a new repository on GitHub (the **+** menu → **New repository**), for example `ox-herding`. Make it **Public** (Pages on private repos needs a paid plan). Don't add a README or .gitignore there; this folder already has them.
2. In this folder, run these one at a time. The first time you push, Git opens a browser window so you can sign in to GitHub.

   ```powershell
   git init
   ```

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "Ox-Herding scroll journey"
   ```

   ```powershell
   git branch -M main
   ```

   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/ox-herding.git
   ```

   ```powershell
   git push -u origin main
   ```

3. On GitHub, open the repo → **Settings** → **Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main`, and folder to `/ (root)`. Click **Save**.
5. Wait a minute or two (the **Actions** tab shows the deploy running). The site appears at `https://YOUR-USERNAME.github.io/ox-herding/`, and the text version at `…/ox-herding/text.html`.
6. Check the live site: scroll the whole journey, open "Read as text", and try it on your phone.

To update the live site after you edit `content.js` (or anything else), run these, then wait a minute and hard-refresh:

```powershell
git add .
```

```powershell
git commit -m "Update writing"
```

```powershell
git push
```

All paths in the site are relative, so it works under the `/ox-herding/` subpath. The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Credits

Verses: adapted into English for this project from the Chinese of Kuòān Shīyuǎn (12th c.). Sources are listed in Works Cited on the site.
Illustrations: original ink drawings made in code for this site.
Libraries: [GSAP](https://gsap.com/) and ScrollTrigger, [Lenis](https://lenis.darkroom.engineering/).
Fonts: Cormorant Garamond and Shippori Mincho (Google Fonts).
