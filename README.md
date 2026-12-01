# DiscTrace website

A static site: four pages, one stylesheet and a folder of graphics. No build step and no JavaScript.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Homepage |
| `smart-tag.html` | Smart tag details |
| `simulator.html` | Simulator details |
| `founders.html` | Who is building DiscTrace and why |
| `styles.css` | Colours, type and layout for every page |
| `assets/` | Logo, favicon and illustrations (all SVG) |

## The site is in pre-launch wording

Since December 2026 every page says what is true today: one prototype is being tested, orders are not open, and the app, the AI coach and the simulator are planned.

- **Buttons.** There is no buy button. The header button and the large buttons go to "Where the prototype is today" on `smart-tag.html` (`#status`). Keep that section current: it is dated in its first line.
- **Price.** The yellow section on each page shows `$89 USD ($126.99 CAD)` under the label "Target price". The same figures appear in two answers under Common questions (`index.html`) and Simulator questions (`simulator.html`).
- **What the tag measures.** The pages say the prototype estimates release speed and spin, that distance is an estimate, and that release angle is planned and not measured yet. Change these only when testing supports it.
- **Simulator.** Described as a concept. The page asks visitors not to throw indoors, because no net or room setup has been tested.
- **Graphics.** The app screen and the simulator drawing carry a line under them saying they are concepts.
- **Placeholders.** Search for `Placeholder:` to find every spot that still needs a real fact (specs, shipping, returns, supported phones, your story and founder bios). Each one shows on the page as a dashed yellow tag. Replace the whole `<span class="ph">…</span>` with your text. On `founders.html` the larger dashed boxes mark where photos go: replace each `<div class="photo-ph">…</div>` with an `<img>` tag.
- **Contact email.** Set to `support@disctrace.ca` in the Contact section of `index.html` and on `founders.html`. To change it, edit the address in both places on that line (the `mailto:` link and the visible text).
- **Hidden from search engines.** Every page has a `noindex` line near the top, marked with a comment. Delete it on launch day.

## Before orders open

A checklist, not legal advice. The Competition Bureau and Health Canada pages linked here are the sources to read.

1. **Test before you claim.** In Canada a performance claim has to rest on adequate and proper testing done before the claim is published ([Competition Bureau](https://competition-bureau.canada.ca/en/node/47)). For each claim on the site (which discs, which throws, speed, spin, angle, distance, battery life), keep the test results behind it, including missed throws and discs that did not fit.
2. **Say which discs, mounts and throw types were tested.** Put the list on `smart-tag.html` in place of "still being tested".
3. **Say what a distance means.** Measured or estimated outdoors; projected for a throw into a net, with the path labelled as simulated.
4. **Say what works on launch day.** In the yellow section, list what the buyer gets on day one and what is still planned.
5. **Price.** Remove "Target price" only when the price is final. Any fixed fee every buyer must pay has to be in the advertised price; sales tax is treated differently ([Competition Bureau on drip pricing](https://competition-bureau.canada.ca/en/node/662)).
6. **Simulator.** Publish tested net and clearance requirements before the page tells anyone to throw indoors. Promise only courses you can deliver, and check the rights to any maps, imagery or logos.
7. **Mount safety.** Publish how to check the mount before each throw and when to stop using a damaged or loose one. Give customers a clear way to report a tag coming off or an injury.
8. **Incident reporting.** Once you sell in Canada, health or safety incidents involving the product have to be reported to Health Canada, with a first report due within two days of learning of one ([Health Canada](https://www.canada.ca/en/health-canada/services/consumer-product-safety/report-incident/industry.html)).
9. **Bring back the buy button.** In the yellow section of each page, change the heading back to an offer, replace the "See prototype details" button with a link to your checkout, and fill in shipping and tax details. Then delete the `noindex` line on every page.

## Swapping graphics for photos

Each illustration is an `<img>` tag pointing at a file in `assets/`. To use a photo, add it to `assets/` and change the `src` (and the `alt` description) on that tag.

The app screen graphic (`assets/app-stats.svg`) shows `00` for every number on purpose. Replace it with a real screenshot when you have one, then remove the placeholder tag under it.

## Logo

- `assets/logo-mark.svg`: the mark on its own (dark, for light backgrounds)
- `assets/logo-mark-light.svg`: the mark for dark backgrounds
- `assets/logo.svg`: mark plus wordmark. The wordmark uses the free Archivo font.
- `assets/favicon.svg`: browser tab icon

## Publishing

Upload the whole folder, keeping the structure, to any static host (Netlify, Cloudflare Pages, GitHub Pages or ordinary web hosting). `index.html` must sit at the top level. The `.claude` folder is only for local previewing and does not need to be uploaded.

The site loads the Archivo font from Google Fonts. If that is ever unavailable, the pages fall back to the visitor's system font.
