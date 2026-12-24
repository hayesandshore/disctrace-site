# DiscTrace website

A static site: four pages and no build step. Edit a file, push it, and it is live.

The home page (December 2026) has its own look, its own files in `home/`, and uses JavaScript for its animations. The other three pages are still in the earlier nature theme, share `styles.css`, and use no JavaScript.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Homepage |
| `smart-tag.html` | Smart tag details |
| `simulator.html` | Simulator details |
| `founders.html` | Who is building DiscTrace and why |
| `home/` | Everything the home page loads: styles, scripts, pictures and the three.js library (see below) |
| `styles.css` | Colours, type and layout for the smart tag, simulator and founders pages |
| `assets/` | Logo, favicon and concept drawings (SVG), and the product renders (`render-*.webp`) |

## The home page

- **Wording.** It is written as if DiscTrace is launching. The "Not final." note at the very bottom says what is not true yet: it is not on sale, every figure is an estimate, the app, AI review and simulator are not built, the review videos are placeholders, and the pictures are AI-generated. Keep that note until each part is true.
- **Price.** `$149` is in the bar under the top picture, the comparison table, the first question, and the ending.
- **Tag sizes.** 3.4 g, 25 mm and 7.2 mm are the plan for version 2 of the tag, not the prototype. They are in `index.html` and drawn to scale in `home/tag3d.js` (`TAG`).
- **Review videos.** Placeholders. Replace the `REVIEWS` list in `home/main.js` with real videos.
- **Comparison table.** Rival prices and features have a "checked" date under the table. Check them again and change the date.
- **Email.** `support@disctrace.ca` is in the ending, once in the link and once in the text.

| File in `home/` | What it does |
| --- | --- |
| `styles.css` | All of the home page's styles |
| `main.js` | Top picture, review videos, questions, and loading the rest |
| `birds.js` | The birds behind the headline |
| `how.js`, `film.js`, `phone.js`, `basket.js`, `finish.js` | The "How it works" animation: player, film, phone screen, basket, and picture finish |
| `tag3d.js`, `disc3d.js`, `profile.js` | The 3D disc in "It rides under the disc", and the disc and tag shapes |
| `dusk.js` | The night ending |
| `assets/` | Pictures |
| `vendor/` | three.js, with its licence |

## The other pages are in pre-launch wording

The smart tag, simulator and founders pages say what is true today: one prototype is being tested, orders are not open, and the app, the AI coach and the simulator are planned.

- **Buttons.** There is no buy button. The header button and the large buttons go to "Where the prototype is today" on `smart-tag.html` (`#status`). Keep that section current: it is dated in its first line.
- **Price.** `$149 USD ($212.99 CAD)` is in the "Target price" row at the top of `smart-tag.html` and in an answer under Simulator questions (`simulator.html`).
- **What the tag measures.** The pages say the prototype estimates release speed, spin and (since 7 December 2026) release angle, and that distance is an estimate. Change these only when testing supports it.
- **Simulator.** Described as a concept. The page asks visitors not to throw indoors, because no net or room setup has been tested.
- **Field notes and field log.** "Where the prototype is today" on `smart-tag.html` is dated in its first line. When the prototype, the testing or the app changes, update it and the date.
- **Graphics.** The app screen, the simulator drawing and the course map carry a line under them saying they are concepts. No picture on the site is a photo of the tag.
- **Product renders.** The pictures named `render-*.webp` are computer renders made from the hardware CAD file (the pod and its mount are the real design; the disc, grass, sky and trees are made up). Each one has "Design rendering." in the line under it. Keep that line until they are replaced by real photos.
- **Placeholders.** Search for `Placeholder:` to find every spot that still needs a real fact (specs, shipping, returns, supported phones, your story and founder bios). Each one shows on the page as a dashed yellow tag. Replace the whole `<span class="ph">…</span>` with your text. On `founders.html` the larger dashed boxes mark where photos go: replace each `<div class="photo-ph">…</div>` with an `<img>` tag.
- **Contact email.** Set to `support@disctrace.ca` on `founders.html` and in the ending of `index.html`. To change it, edit the address in both places (the `mailto:` link and the visible text).
- **Hidden from search engines.** Every page has a `noindex` line near the top, marked with a comment. Delete it on launch day.

## Page addresses

Links between pages leave off `.html`: the homepage is `/`, and the others are `/smart-tag`, `/simulator` and `/founders`. GitHub Pages serves `founders.html` at `/founders` on its own, so the files keep their `.html` names. Write new links the same way (`href="/founders"`, `href="/smart-tag#status"`, `href="/#contact"`).

- **Previewing on your computer.** Opening a file by double-clicking, or `python3 -m http.server`, will not follow these links. Use `npx serve` from this folder, which handles them the way GitHub Pages does.
- **The old addresses still load.** `disctrace.ca/founders.html` keeps working and cannot be redirected on GitHub Pages. On launch day, when the `noindex` line comes out, add `<link rel="canonical" href="https://disctrace.ca/founders">` (with each page's own address) so search engines list only the short one.
- **Other hosts.** Netlify and Cloudflare Pages also serve the short addresses. Ordinary web hosting may need a setting for it.

## Before orders open

A checklist, not legal advice. The Competition Bureau and Health Canada pages linked here are the sources to read.

1. **Test before you claim.** In Canada a performance claim has to rest on adequate and proper testing done before the claim is published ([Competition Bureau](https://competition-bureau.canada.ca/en/node/47)). For each claim on the site (which discs, which throws, speed, spin, angle, distance, battery life), keep the test results behind it, including missed throws and discs that did not fit.
2. **Say which discs, mounts and throw types were tested.** Put the list on `smart-tag.html` in place of "still being tested".
3. **Say what a distance means.** Measured or estimated outdoors; projected for a throw into a net, with the path labelled as simulated.
4. **Say what works on launch day.** On `index.html`, list what the buyer gets on day one and what is still planned.
5. **Price.** Remove "Target price" only when the price is final. Any fixed fee every buyer must pay has to be in the advertised price; sales tax is treated differently ([Competition Bureau on drip pricing](https://competition-bureau.canada.ca/en/node/662)).
6. **Simulator.** Publish tested net and clearance requirements before the page tells anyone to throw indoors. Promise only courses you can deliver, and check the rights to any maps, imagery or logos.
7. **Mount safety.** Publish how to check the mount before each throw and when to stop using a damaged or loose one. Give customers a clear way to report a tag coming off or an injury.
8. **Incident reporting.** Once you sell in Canada, health or safety incidents involving the product have to be reported to Health Canada, with a first report due within two days of learning of one ([Health Canada](https://www.canada.ca/en/health-canada/services/consumer-product-safety/report-incident/industry.html)).
9. **Bring back the buy button.** On `index.html`, add a link to your checkout, and fill in shipping and tax details. Then delete the `noindex` line on every page.

## Swapping graphics for photos

Each picture is an `<img>` tag pointing at a file in `assets/`. To use a photo, add it to `assets/` and change the `src` (and the `alt` description) on that tag, then change or remove the note under it.

The big picture at the top of the simulator page is `assets/simulator-winter.svg`; change the `src` on the line marked `hero-img`.

Where each render is used:

| File | Where |
|---|---|
| `render-flight.webp`, `render-flight-tall.webp` | Not used now (top of the old home page) |
| `render-mounted.webp` | Top of the smart tag page |
| `render-three.webp`, `render-detached.webp`, `render-key.webp` | Smart tag page, "Moves from disc to disc" |
| `render-grass.webp` | Smart tag page, under "Moves from disc to disc" |

The app screen graphic (`assets/app-concept.svg`) shows `00` for every number on purpose. Replace it with a real screenshot when you have one, then change the note under it.

## Logo

- `assets/logo-mark.svg`: the mark on its own, a D made of a stem and a half disc (forest green, for light backgrounds)
- `assets/logo-mark-light.svg`: the mark for dark backgrounds
- `assets/logo.svg`: mark plus wordmark. The wordmark uses the free Libre Franklin font.
- `assets/favicon.svg`: browser tab icon

## Publishing

Upload the whole folder, keeping the structure, to any static host (Netlify, Cloudflare Pages, GitHub Pages or ordinary web hosting). `index.html` must sit at the top level. The `.claude` folder is only for local previewing and does not need to be uploaded.

The site loads its fonts free from Google Fonts: Libre Franklin (headings, buttons, labels) and Source Serif 4 (body text). The home page uses a third, National Park. If they are ever unavailable, the pages fall back to the visitor's system fonts.

## Colours

Every colour is set once at the top of `styles.css` (and `home/styles.css` for the home page). The yellow (`--tag`) is the tag's own colour: it is used for the tag in the pictures, the status dots and keyboard focus on dark sections, and not for large areas.
