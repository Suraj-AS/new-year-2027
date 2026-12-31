# Happy New Year 2027 — a little scrollytelling site 💜

A single-page, no-build website: starry purple sky, floating lanterns, three fireworks wishes,
promise cards, a champagne toast, a scroll-driven polaroid story and a finale with fireworks.

Everything runs from plain HTML, CSS and JavaScript — just open `index.html` in a browser
(or upload the whole folder to any static host: Netlify Drop, Vercel, GitHub Pages, cPanel…).

```
new-year-2027/
├── index.html      ← page text + structure
├── styles.css      ← all the looks + animations
├── script.js       ← SETTINGS at the top + interactions
├── photos/
│   ├── photo-1.jpg ← replace with your own photo (square works best)
│   ├── photo-2.jpg
│   └── photo-3.jpg
└── README.md
```

---

## 1. The quick way: edit `SETTINGS`

Open `script.js` — the first block looks like this:

```js
const SETTINGS = {
  name: "Mannat",            // her name  → appears as "Mannat" / "mannat"
  sender: "Fav Person",      // your name or nickname → "FROM FAV PERSON", "— Fav Person"
  year: "2027",              // the year you're welcoming
  prevYear: "2026",          // the year you're leaving behind
  photos: [                  // replace these files, or change the paths
    "photos/photo-1.jpg",
    "photos/photo-2.jpg",
    "photos/photo-3.jpg",
  ],
};
```

Change the values and every occurrence updates automatically:

| Setting     | Where it shows up                                                                 |
|-------------|------------------------------------------------------------------------------------|
| `name`      | Hero (`mannat`), the note, the toast, footer, browser tab title                    |
| `sender`    | Hero eyebrow (`FROM FAV PERSON`), note signature, finale signature                 |
| `year`      | Hero, note, wishes, promises, toast, memories heading, finale, footer, tab title   |
| `prevYear`  | First line of the note (`thank you for making 2026 so happy`)                      |
| `photos`    | The three polaroids in the scroll story (order = 1, 2, 3)                           |

> Names inside sentences (`mannat, thank you for…`, `is to you, mannat.`) are shown in
> lowercase via the `.lower` class. If your name is a proper noun you'd rather keep
> capitalised, remove `class="lower"` from that `<span data-bind="name">` in `index.html`.

### Photos

- **Easiest:** overwrite `photos/photo-1.jpg`, `photos/photo-2.jpg`, `photos/photo-3.jpg`
  with your own images (same file names).
- **Or** put new files in `photos/` and update the `photos` array in `SETTINGS`.
- Square-ish photos look best (they get cropped to a polaroid frame). A missing photo
  shows a neat "Add photo-x.jpg" placeholder instead of a broken image.

---

## 2. Changing the words

All sentences live in `index.html`, grouped by section with big comment banners:

| Section        | What's inside                                                                     |
|----------------|-----------------------------------------------------------------------------------|
| `#hero`        | `Happy New Year,`, `mannat`, the typed tagline, button                            |
| `#lantern`     | `I wrote you something`                                                           |
| `#note`        | Title, the three paragraphs, signature, P.S., button                              |
| `#wishes`      | The three wish titles (`wish-title`) + rocket illustration                        |
| `#promises`    | Heading + the three promise cards                                                 |
| `#toast`       | Toast headline + sub-line + button                                                |
| `#memories`    | Heading + polaroids (add `alt` text to each `<img>`)                              |
| `#finale`      | Poem lines, `You are my love.`, closing line, signature, footer                   |

You can edit any plain text directly. Keep the `<span data-bind="year">` / `data-template`
spans if you want `SETTINGS` to keep controlling the names and years; or replace them with
plain words if you'd rather hard-code everything.

### Want a different number of wishes or promise cards?

- **Wish titles & rockets** are a fixed trio (purple / red / striped) timed to launch one
  after another. Editing the three titles is easy; adding a fourth would need a new rocket
  drawing in the `#wishes` SVG and one more timer in `initWishes()`.
- **Promise cards** are independent: copy/paste a `.promise-card` block inside
  `.promise-stage` and the carousel will automatically include it (the three-card layout
  and the reduced-motion column are tuned for three, so adding a 4th works but you may
  want to tweak `width` in `.promise-card` / `height` in `.promise-stage`).
- **Polaroids** are driven by the `photos` array and the three timeline windows in
  `initMemories()`. Three is the sweet spot.

---

## 3. How it behaves (so nothing surprises you)

- **Hero** – the tagline types itself out, then the gold button fades in. Clicking it
  scrolls to the lantern.
- **Lantern scene** – glowing lantern bobs gently; scroll down for the note.
- **Note** – lines reveal on scroll. "Read my wishes" scrolls to the rockets.
- **Wishes** – when the section is in view, the three rockets launch one by one (about
  1.8 s apart) with their title. Scrolling fully away and back replays it.
- **Promises** – the three cards cycle automatically while the section is on screen
  (every 2.2 s).
- **Toast** – champagne flutes clink on a loop; the button scrolls to the memories.
- **Memories** – a tall sticky section (≈ 3.6 screens of scrolling): the lantern and
  polaroids fade out, each photo zooms up in turn, then everything settles into a fanned
  stack. Scroll slowly here to enjoy it.
- **Finale** – the four-line poem plays, fades up into the closing message and a few
  fireworks bursts. Scroll away and back to replay. "Read it again" scrolls back to the top.

---

## 4. Publishing

Upload the folder as-is to any static host:

- **Netlify Drop** – drag the `new-year-2027` folder onto app.netlify.com/drop → done.
- **Vercel / Cloudflare Pages** – "Deploy from folder" → choose this folder.
- **GitHub Pages** – push the folder contents to a repo, enable Pages on the branch.
- **Any hosting with cPanel/FTP** – upload the folder (or its contents) into `public_html`.

No build step, no dependencies to install, no API keys.

> Fonts (Poppins + Playfair Display) load from Google Fonts. If the visitor is offline or
> blocks Google Fonts, the site falls back to system fonts and still works.

---

## 5. Good to know

- **Testing locally:** double-clicking `index.html` works. If you prefer a tiny local server:
  `python3 -m http.server 8000` inside the folder, then open `http://localhost:8000`.
- **Reduced motion:** for visitors with "Reduce motion" enabled, the site shows a calm
  version — all wishes and promises listed, no sticky scroll story, no typewriter, and the
  finale message shown directly.
- **Mobile:** designed for phones first (tested at 390 × 844) and scales up to desktop
  (tested at 1440 × 900 and 1280 × 720). No horizontal scrolling.
- **Changing colours:** the palette lives at the top of `styles.css` in `:root`
  (`--gold*` shades) and in `.sky` / `.aura--*` gradients.
- **Removing sections:** each section is self-contained. If you delete one, also remove its
  entry from `init*()` calls in `script.js` only if it was one of: `#wishes`, `#promises`,
  `#memories`, `#finale`, `#hero` — the code already checks for missing elements and skips
  them safely, so deleting a `<section>` won't throw errors.

Made with love, for Mannat · 2027
