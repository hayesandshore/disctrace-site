# DiscTrace website

GitHub Pages publishes the root of `main` to [disctrace.ca](https://disctrace.ca/). The site is static and has no build step.

## Restore the site from before the policy update

Either maintainer with write access can do this in GitHub. There is no separate login or recovery tool.

1. Open [the merged website-policies pull request](https://github.com/hayesandshore/disctrace-site/pulls?q=is%3Apr+is%3Amerged+head%3Awebsite-policies). If the branch was renamed, look in **Pull requests → Closed** for **DiscTrace policies and prelaunch update**.
2. On **Conversation**, find the purple merge entry near the bottom and click **Revert**. Check that the base is `main`, then click **Create pull request**.
3. Review **Files changed** to make sure later work is safe. Choose **Merge pull request** and **Confirm merge**. Check [Pages deployment](https://github.com/hayesandshore/disctrace-site/actions) and refresh the site after it finishes. The original page has a Reviews link on desktop and a large $149 at dusk.

If the original pull request is still open, close it without merging to keep the live site as it was. If GitHub cannot revert automatically, [the original files at 01d7d32](https://github.com/hayesandshore/disctrace-site/tree/01d7d32532097484e5a3e6b3452f999a2001e84c) are available under **Code → Download ZIP**. For conflicts, ask a maintainer to revert the merge on a new branch, keeping unrelated changes. Avoid replacing later work with the entire old snapshot.

## Website policies

The homepage and each policy have English and Canadian French versions. Keep both versions in sync. The three original detail pages are in English. Privacy, cookie and terms links appear in every footer.

| English | Français |
| --- | --- |
| [Home](index.html) | [Accueil](fr.html) |
| [Cookie policy](cookies.html) | [Politique sur les témoins](temoins.html) |
| [Privacy policy](privacy.html) | [Politique de confidentialité](confidentialite.html) |
| [Website terms](terms.html) | [Conditions d’utilisation](conditions.html) |

The pages use native HTML disclosures. `policy/expand.js` adds the optional expand-all button. Fonts, scripts and images load locally. No analytics, consent cookies, third-party embeds or provider scripts are enabled.

Keep the notices accurate if you change hosting, mailboxes, forms, checkout or the app. Before adding optional tracking, review the actual data flows, disclose the providers and retention, and test blocking, refusal and withdrawal. Confirm the privacy contact and mailbox practices with the team and review legal requirements for each market.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `fr.html` | Homepages |
| `policy/` | Policy styles, disclosure controls, shared fonts and licences |
| `smart-tag.html` | Smart tag details |
| `simulator.html` | Simulator details |
| `founders.html` | Who is building DiscTrace and why |
| `home/` | Everything the home page loads: styles, scripts, pictures and the three.js library (see below) |
| `styles.css` | Colours, type and layout for the smart tag, simulator and founders pages |
| `assets/` | Logo, favicon and concept drawings (SVG), and the product renders (`render-*.webp`) |

## The home page

- **Wording.** The tag is a prototype. Label examples and plans beside the relevant feature. Keep the status at the bottom up to date.
- **Price.** US$149 and CA$212.99 are estimates in the hero and first question. Check both languages before updating them.
- **Tag sizes.** 3.4 g, 25 mm and 7.2 mm are design targets for version 2, drawn to scale in `home/tag3d.js`.
- **Reviews and comparisons.** The placeholder carousel and comparison table were removed. Bring them back only with actual reviews, permission to use them, and current evidence for the claims.
- **Email.** Search the HTML files for `support@disctrace.ca` if the contact changes.

| File in `home/` | What it does |
| --- | --- |
| `styles.css` | All of the home page's styles |
| `main.js` | Top picture, questions, and loading the rest |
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

National Park, Libre Franklin and Source Serif 4 are served from `policy/fonts/` with their SIL Open Font Licences. The font declarations are in `policy/fonts.css`.

## Colours

Every colour is set once at the top of `styles.css` (and `home/styles.css` for the home page). The yellow (`--tag`) is the tag's own colour: it is used for the tag in the pictures, the status dots and keyboard focus on dark sections, and not for large areas.
