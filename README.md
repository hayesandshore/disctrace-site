# DiscTrace website

A static site: four pages, a shared stylesheet, one more stylesheet for the home page layout, and a folder of graphics. No build step and no JavaScript.

This is the nature-theme version: forest greens, a landscape at the top of the home page, and the pages laid out as a story (field notes, a trail of steps, a field log) instead of a row of product blocks. The home page uses a centred "poster" layout: a full-window picture, then one column down the middle.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Homepage |
| `smart-tag.html` | Smart tag details |
| `simulator.html` | Simulator details |
| `founders.html` | Who is building DiscTrace and why |
| `styles.css` | Colours, type and layout for every page |
| `home.css` | The home page's centred layout. Only `index.html` loads it, after `styles.css` |
| `assets/` | Logo, favicon and concept drawings (SVG), and the product renders (`render-*.webp`) |

## The site is in pre-launch wording

Since December 2026 every page says what is true today: one prototype is being tested, orders are not open, and the app, the AI coach and the simulator are planned.

- **Buttons.** There is no buy button. The header button and the large buttons go to "Where the prototype is today" on `smart-tag.html` (`#status`). Keep that section current: it is dated in its first line.
- **Price.** `$89 USD ($126.99 CAD)` is shown in "The DiscTrace smart tag" section on `index.html` and `smart-tag.html` (below), and in the "Target price" row at the top of `smart-tag.html`. The same figures appear in two answers under Common questions (`index.html`) and Simulator questions (`simulator.html`). The simulator and founders pages have no price section.
- **The product section (home page and smart tag page).** "The DiscTrace smart tag" on `index.html` and at the bottom of `smart-tag.html` is the same section twice, so change the wording in both files. It reads like a product listing: name, price, and the four parts. Its status lives in the starred note at the bottom of the section, and a star marks the price and each part that is not built. Keep the note true: when a part is built or the price is final, change the note and remove that star. The button there still goes to the prototype status, not to a checkout.
- **Left out for now.** The home page section on the planned AI coach and simulator ("Still down the trail") was removed in December 2026. Both still have their own pages. The section is in this file's history on GitHub if you want it back.
- **What the tag measures.** The pages say the prototype estimates release speed and spin, that distance is an estimate, and that release angle is planned and not measured yet. Change these only when testing supports it.
- **Simulator.** Described as a concept. The page asks visitors not to throw indoors, because no net or room setup has been tested.
- **Field notes and field log.** "Where the prototype is today" on `smart-tag.html` is dated in its first line. The "Field notes" section near the top of `index.html` repeats it in two sentences. When the prototype, the testing or the app changes, update both, and the date on both.
- **Graphics.** The app screen, the simulator drawing and the course map carry a line under them saying they are concepts. No picture on the site is a photo of the tag.
- **Product renders.** The pictures named `render-*.webp` are computer renders made from the hardware CAD file (the pod and its mount are the real design; the disc, grass, sky and trees are made up). Each one has "Design rendering." in the line under it. Keep that line until they are replaced by real photos.
- **Placeholders.** Search for `Placeholder:` to find every spot that still needs a real fact (specs, shipping, returns, supported phones, your story and founder bios). Each one shows on the page as a dashed yellow tag. Replace the whole `<span class="ph">…</span>` with your text. On `founders.html` the larger dashed boxes mark where photos go: replace each `<div class="photo-ph">…</div>` with an `<img>` tag.
- **Contact email.** Set to `support@disctrace.ca` in the Contact section of `index.html` and on `founders.html`. To change it, edit the address in both places on that line (the `mailto:` link and the visible text).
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
4. **Say what works on launch day.** In the product section and its starred note (`index.html` and `smart-tag.html`), list what the buyer gets on day one and what is still planned.
5. **Price.** Remove "Target price" only when the price is final. Any fixed fee every buyer must pay has to be in the advertised price; sales tax is treated differently ([Competition Bureau on drip pricing](https://competition-bureau.canada.ca/en/node/662)).
6. **Simulator.** Publish tested net and clearance requirements before the page tells anyone to throw indoors. Promise only courses you can deliver, and check the rights to any maps, imagery or logos.
7. **Mount safety.** Publish how to check the mount before each throw and when to stop using a damaged or loose one. Give customers a clear way to report a tag coming off or an injury.
8. **Incident reporting.** Once you sell in Canada, health or safety incidents involving the product have to be reported to Health Canada, with a first report due within two days of learning of one ([Health Canada](https://www.canada.ca/en/health-canada/services/consumer-product-safety/report-incident/industry.html)).
9. **Bring back the buy button.** In the product section on `index.html` and `smart-tag.html`, change the heading back to an offer, replace the "See prototype details" button with a link to your checkout, and fill in shipping and tax details. Then delete the `noindex` line on every page.

## Swapping graphics for photos

Each picture is an `<img>` tag pointing at a file in `assets/`. To use a photo, add it to `assets/` and change the `src` (and the `alt` description) on that tag, then change or remove the note under it.

The two big pictures are `assets/render-flight.webp` (top of the home page) and `assets/simulator-winter.svg` (top of the simulator page); change the `src` on the line marked `hero-img`. On the home page the headline sits over the middle of the picture, so the disc is on the right. Phones get a second, tall version of the same picture, `assets/render-flight-tall.webp`, with the disc above the headline; it is the `<source>` line just above `hero-img` in `index.html`. If you change one, change both.

Where each render is used:

| File | Where |
|---|---|
| `render-flight.webp` | Top of the home page |
| `render-flight-tall.webp` | Top of the home page on phones |
| `render-mounted.webp` | Home page product section, and the top of the smart tag page |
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

The site loads two free fonts from Google Fonts: Libre Franklin (headings, buttons, labels) and Source Serif 4 (body text). If they are ever unavailable, the pages fall back to the visitor's system fonts.

## Colours

Every colour is set once at the top of `styles.css`. The yellow (`--tag`) is the tag's own colour: it is used for the tag in the pictures, the status dots and keyboard focus on dark sections, and not for large areas.
