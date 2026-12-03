# DiscTrace website

A static site: four pages plus a "page not found" page, one stylesheet and a folder of graphics. No build step and no JavaScript.

This is the nature-theme version: forest greens, a landscape at the top of the home page, and the pages laid out as a story (field notes, a trail of steps, a field log) instead of a row of product blocks. The wording and the facts are the same as the previous version.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Homepage |
| `smart-tag.html` | Smart tag details |
| `simulator.html` | Simulator details |
| `founders.html` | Who is building DiscTrace and why. Not linked from the other pages yet (see below) |
| `404.html` | Shown for any address that does not exist |
| `styles.css` | Colours, type and layout for every page |
| `assets/` | Logo, icons, illustrations (SVG) and the share image (PNG) |
| `favicon.ico` | Browser tab icon for older browsers. It has to sit at the top level |

## The site is in pre-launch wording

Since December 2026 every page says what is true today: one prototype is being tested, orders are not open, and the app, the AI coach and the simulator are planned.

- **Tagline.** "See your throw. Then go play." at the top of `index.html`, and "See your throw." in the footer of every page. The old line, "Know your throw", is the slogan of another disc golf sensor (TechDisc), so do not bring it back.
- **Buttons.** There is no buy button. The main button is "Tell me when orders open" (see Signup, next). The header button and the "See prototype details" links go to "Where the prototype is today" on `smart-tag.html` (`#status`). Keep that section current: it is dated in its first line.
- **Signup.** "Tell me when orders open" is at the top of `index.html`, in the "Where it stands" box on every page and in the first answer under Common questions. It opens an email to `support@disctrace.ca` with the subject and message already filled in, so every signup arrives in that inbox. Keep those emails: they are your launch list, and each one is a person asking to be emailed when orders open. To use a signup form instead, create an account with a form or newsletter service, then replace each link marked `NOTIFY BUTTON` with the form code the service gives you.
- **Price.** The "Where it stands" box near the bottom of each page shows `$89 USD ($126.99 CAD)` under the label "Target price". The same figures appear in two answers under Common questions (`index.html`) and Simulator questions (`simulator.html`).
- **What the tag measures.** The pages say the prototype estimates release speed and spin, that distance is an estimate, and that release angle is planned and not measured yet. Change these only when testing supports it.
- **Simulator.** Described as a concept. The page asks visitors not to throw indoors, because no net or room setup has been tested.
- **Field notes and field log.** "Where the prototype is today" on `smart-tag.html` is dated in its first line. The "Field notes" section near the top of `index.html` repeats it in two sentences. When the prototype, the testing or the app changes, update both, and the date on both.
- **Graphics.** The app screen, the simulator drawing and the course map carry a line under them saying they are concepts. Every picture is an illustration, not a photo of the tag.
- **Placeholders.** Search for `Placeholder:` to find every spot that still needs a real fact (specs, shipping, returns, supported phones, your story and founder bios). Replace the whole `<span class="ph">…</span>` with your text. On `founders.html` the larger dashed boxes mark where photos go: replace each `<div class="photo-ph">…</div>` with an `<img>` tag.
- **Nothing unfinished shows on the live pages.** On `index.html` and `smart-tag.html` the placeholders sit inside comments, so visitors do not see them: five questions under Common questions, the line on how the tag attaches, and the specs table. Each hidden block starts with a comment in capitals that says how to show it again. On `founders.html` the placeholders still show as dashed yellow tags, which is why that page is not linked.
- **Founders page.** `founders.html` is still on the site, and anyone with the address can open it, but no page links to it until the story, bios and photos are in. The links are hidden inside comments marked `FOUNDERS LINK`: two on every page (the menu and the footer) and one more in the About section of `index.html`. To bring the page back, fill it in, then delete the two comment lines around each link.
- **Contact email.** Set to `support@disctrace.ca` in the Contact section of `index.html` and on `founders.html` (the `mailto:` link and the visible text), and inside every "Tell me when orders open" link. To change it, search all the pages for `support@disctrace.ca` and replace each one.
- **Share image.** `assets/og-image.png` is the picture that shows when a link to the site is pasted into a chat or a post. Every page points at it with a full address (`https://disctrace.ca/assets/og-image.png`). If the site moves to another address, change that line and the `og:url` line above it on every page.
- **Hidden from search engines.** Every page has a `noindex` line near the top, marked with a comment. Delete it on launch day.

## Before orders open

A checklist, not legal advice. The Competition Bureau and Health Canada pages linked here are the sources to read.

1. **Test before you claim.** In Canada a performance claim has to rest on adequate and proper testing done before the claim is published ([Competition Bureau](https://competition-bureau.canada.ca/en/node/47)). For each claim on the site (which discs, which throws, speed, spin, angle, distance, battery life), keep the test results behind it, including missed throws and discs that did not fit.
2. **Say which discs, mounts and throw types were tested.** Put the list on `smart-tag.html` in place of "still being tested".
3. **Say what a distance means.** Measured or estimated outdoors; projected for a throw into a net, with the path labelled as simulated.
4. **Say what works on launch day.** In the "Where it stands" box, list what the buyer gets on day one and what is still planned.
5. **Price.** Remove "Target price" only when the price is final. Any fixed fee every buyer must pay has to be in the advertised price; sales tax is treated differently ([Competition Bureau on drip pricing](https://competition-bureau.canada.ca/en/node/662)).
6. **Simulator.** Publish tested net and clearance requirements before the page tells anyone to throw indoors. Promise only courses you can deliver, and check the rights to any maps, imagery or logos.
7. **Mount safety.** Publish how to check the mount before each throw and when to stop using a damaged or loose one. Give customers a clear way to report a tag coming off or an injury.
8. **Incident reporting.** Once you sell in Canada, health or safety incidents involving the product have to be reported to Health Canada, with a first report due within two days of learning of one ([Health Canada](https://www.canada.ca/en/health-canada/services/consumer-product-safety/report-incident/industry.html)).
9. **Bring back the buy button.** In the "Where it stands" box on each page, change the heading back to an offer, replace the "Tell me when orders open" button and the note under it with a link to your checkout, and fill in shipping and tax details. Do the same for the button at the top of `index.html`. Then delete the `noindex` line on every page except `404.html`.
10. **Write to your list.** Email everyone who sent a "Tell me when orders open" message. They asked for that one email; ask before adding them to anything else.

## Swapping graphics for photos

Each illustration is an `<img>` tag pointing at a file in `assets/`. To use a photo, add it to `assets/` and change the `src` (and the `alt` description) on that tag.

The two big pictures are `assets/hero-landscape.svg` (top of the home page) and `assets/simulator-winter.svg` (top of the simulator page). A real photo of a fairway or a basket will look better than either: add it to `assets/` and change the `src` on the line marked `hero-img`. Text sits over the bottom left of the picture, so pick a photo that is quiet there.

Phones get a tall version of the home page picture, `assets/hero-landscape-tall.svg`, set on the `<source>` line just above `hero-img`. The disc and the basket sit in its top third, and the words start below them. If you swap in a photo, make a tall crop for that line too, with the subject near the top.

The app screen graphic (`assets/app-concept.svg`) shows `00` for every number on purpose. Replace it with a real screenshot when you have one, then change the note under it.

## Logo

- `assets/logo-mark.svg`: the mark on its own, a D made of a stem and a half disc (forest green, for light backgrounds)
- `assets/logo-mark-light.svg`: the mark for dark backgrounds
- `assets/logo.svg`: mark plus wordmark. The wordmark uses the free Libre Franklin font.
- `assets/favicon.svg`: browser tab icon
- `assets/favicon-32.png` and `favicon.ico`: the same icon for browsers that do not use the SVG
- `assets/apple-touch-icon.png`: the icon an iPhone or iPad shows when someone adds the site to their home screen

## Publishing

Upload the whole folder, keeping the structure, to any static host (Netlify, Cloudflare Pages, GitHub Pages or ordinary web hosting). `index.html` must sit at the top level. The `.claude` folder is only for local previewing and does not need to be uploaded.

The site loads two free fonts from Google Fonts: Libre Franklin (headings, buttons, labels) and Source Serif 4 (body text). If they are ever unavailable, the pages fall back to the visitor's system fonts.

## Colours

Every colour is set once at the top of `styles.css`. The yellow (`--tag`) is the tag's own colour: it is used for the tag in the pictures, the status dots and keyboard focus on dark sections, and not for large areas.
