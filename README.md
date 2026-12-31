# PHY 101 — study site

A static study site built from two lecture decks:

- **Dr Ahmed Kamel — General Physics I**, 187 slides
- **Dr Abeer Abdullah — General Physics II**, 229 slides

Everything on the site comes from those two PDFs. Slide numbers are the original PDF page numbers, so `p.58` means page 58 of the deck.

## Deploying

There is no build step at deploy time and no server. The whole site is in this folder:

- `index.html` — home, both tracks, progress
- `lecture/<id>.html` — 14 lecture pages (13 lectures + Dr Ahmed's revision session)
- `formulas.html` — every formula and law, grouped by lecture, each linked to its slide
- `flashcards.html` — every card, filterable by track
- `search.html` — searches all 414 slides, plus formulas and questions
- `assets/` — CSS, JS, fonts, KaTeX, and one JPEG per slide
- `sw.js` + `manifest.webmanifest` — offline caching and install-to-homescreen

To publish on GitHub Pages: push the contents of this folder to the repository and set Pages to serve from the branch root. All links are relative, so it works from a project URL (`/repo-name/`) as well as from a domain root. Opening `index.html` from the filesystem also works; only the service worker needs https or localhost.

## How it is built

- Slide text extracted with `pdftotext -layout`, then cleaned: Symbol-font glyphs are mapped back to real characters, trailing page numbers removed, and slides that carry no text (figure-only pages) are labelled rather than filled in.
- Slide images rendered from the PDFs at 960×540.
- Formulas, questions, flashcards and the written walkthrough for each lecture are in `content/<lecture>.json`, each entry citing the slide it came from.
- `build.py` regenerates the HTML, the search data and the service-worker file list.

## Caveats

- Dr Abeer's deck is an older export; some of its mathematics extracted as broken Unicode fragments. Where the slide's own text makes a formula unambiguous it has been rebuilt cleanly; where it does not, the text is left as extracted.
- A handful of slides are photographs of handwritten solutions or bare figures. They are marked "figure only" on the site and are not given invented text.
