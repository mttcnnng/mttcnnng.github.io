# mttcnnng.github.io

Static GitHub Pages portfolio for `mttcnnng`.

Live site: <https://mttcnnng.com>

The published site uses semantic HTML, vanilla CSS, and small progressive
enhancements for the Home photo, image viewer, Archive search and Journey navigation. A local,
dependency-free Node tool now generates the checked-in HTML. GitHub Pages still
publishes the repository root; it does not run the generator.

## Structure

- `index.html` combines the original MP3 player photograph, the latest build
  and Workbench update, six selected works, a featured guide from Notes and
  three ideas. The Archive contains the complete catalogue.
- `builds/*/index.html` contains static build detail pages for the portfolio.
- `ideas/*/index.html` contains static idea detail pages.
- `journey/index.html` tells the story in eight chapters.
  Chapter 08 deliberately overlaps Chapter 07 and remains unfinished.
- `startups/*/index.html` contains static startup detail pages.
- `archive/` contains the complete historical catalogue and its three category
  views, grouped by year. `workbench/` is the current-work page.
- `notes/` lists published writing. `contact/` links public profiles and the
  Harkster project inbox. The footer links to `about-this-site/` for the story
  of the site’s authorship and `domains-for-sale/` for the domain list.
  Root `404.html` handles missing routes.
- `assets/css/styles.css` contains design tokens, shared components, page
  layouts, and responsive rules.
- `assets/css/journey.css` contains the Journey page's path, waypoint, chapter,
  and responsive layout rules.
- `assets/js/main.js` filters the Archive by subject and search terms. The
  generator indexes visible project copy including employer names and
  technologies. Subject filters use the themes recorded in Journey. Links
  between categories preserve `q` and `topic`. Without JavaScript the entire
  catalogue remains available.
- `assets/js/journey.js` fits the Journey route and its project branches to the
  page layout, marks the active chapter and controls the eight-picture gallery.
  Readers can click the arrows, use arrow keys or swipe. Supporting entries
  use native disclosures and direct links reveal the relevant entry. Numbered
  stops and a static route remain visible without JavaScript; reduced motion
  shows the completed route without scroll drawing.
- The Home print uses the original 1024×738 photo at
  `assets/img/builds/mp3-home-player-photo.jpg`. The cut line in
  `.desk-print__frame` follows the desk and equipment in that particular photo.
  The “View original” control removes the CSS effects. The photograph is also
  available on the MP3 build page with scripting disabled.
- `assets/img/social/` holds the 1200×630 typographic link previews.
  The MP3 and wishing well projects and their associated Notes use the
  original photograph and launch artwork for sharing.
- `assets/img/world-map.svg` is the optimized Natural Earth map shown in a
  closed, career-wide context disclosure in Journey Chapter 04.
- The image directories retain the first edition's artwork. Only LiquiPak and
  Postbox still show those drawings. The original photos, product screenshots,
  posters and launch artwork have their own captions and full-size links.
- `assets/favicon.svg` is the orange mark used in the masthead and footer.
- `CNAME` configures `mttcnnng.com` as the GitHub Pages custom domain.
- `_authoring/catalog.json` lists the 49 original pages and subsequent additions. Each
  `_authoring/pages/<id>/` directory holds publication-safe metadata in
  `page.json` and public main content in `content.html`.
  `_authoring/templates/` holds four shared head templates and the site shell
  used for the header, footer, and legacy pages. The new-page template renders
  Archive, Workbench, Notes, Contact, and 404 from structured authoring data.
  `_authoring/templates/project.mjs` links each project to its entry in
  Journey. The editorial pages include custom SVG artwork and a section
  index generated from the headings in each story.
- `_authoring/workbench.json` holds manually authored current-work entries.
  `_authoring/notes.json` is the Notes publication manifest; published Note
  bodies live in `_authoring/notes/<id>.html` when one is ready.
- `_authoring/sitemap-base.xml` preserves the original 49 sitemap entries
  without unverified `lastmod` dates; new public routes are appended
  deterministically during generation.
- `_authoring/baseline.json` records hashes of pre-generator HTML and assets,
  plus the original headings, anchors, links, and image references.
- `_authoring/legacy-prose-baseline.json` records text digests for the 40 legacy
  introductions and narratives. Gate B validates them after generation.
  The digests cover the revised first-person accounts and technical fields.
  After an intentional edit, verify its facts and update just that entry with
  `legacyProseDigest` from `tools/legacy-prose.mjs`.
- `_authoring/legacy-evidence-baseline.json` holds only media references, image
  descriptions, links, anchors, and the original startup date needed to check
  the six editorial pilots. Superseded full-page copies stay out of the public
  repository.
- `tools/site.mjs` generates, checks, previews, and reports on the site.
- `tools/gate-b.mjs` validates and generates the new information architecture.
- `tools/validate-gate-b.mjs` checks Archive coverage, legacy preservation,
  Notes visibility, Contact, 404, and the sitemap.
- `tools/validate-gate-c.mjs` checks Home's exact selection and Workbench preview,
  retained fragments, the Journey map move and Chapter 08, the curated Workbench,
  and published Notes navigation and sitemap entries.
- `tools/validate-gate-d.mjs` checks the six editorial pilots, the 40 remaining
  legacy detail pages, and preservation of source evidence and media.
- `_config.yml` excludes authoring files and tools from GitHub Pages output.
- `.local-editorial/` is gitignored. It contains private working notes and
  reports and is never read by public generation or served by local preview.
- `tools/validate-journey.mjs` compares Journey's historical entries with the
  extracted catalogue and verifies their local detail-page links.
- `tools/validate-site.mjs` checks metadata, headings, images, local references,
  cross-page anchors, indexability, social cards, the sitemap, and external-link
  safety across every page.
- `tools/generate-gate-e-images.py` regenerates the older photographic cards and
  optimized portrait from existing assets using Pillow.
- `tools/remove-unused-css.mjs` removes selectors only when their classes are
  absent from generated pages, authoring markup/templates, and runtime scripts.
- `tools/optimize_detail_images.py` regenerates the detail-page WebP assets from
  their canonical `*-playful.png` sources.
- `tools/generate_world_map.py` regenerates the Journey map from the
  public-domain Natural Earth 1:110m land dataset.

## Local preview

Run the allowlisted local preview after generating the site:

```sh
node tools/site.mjs preview
```

Open `http://127.0.0.1:4173/`. To check nested-page asset paths, also test
`/archive/`, `/archive/builds/`, `/workbench/`, `/contact/`,
`/notes/`, `/404.html`, `/builds/harkster/`, and `/journey/`. The preview serves
only generated pages, assets, `robots.txt`, and `sitemap.xml`; `_authoring/`, `tools/`, and
`.local-editorial/` return 404. Pass `--port=4174` to use another port.

## Authoring and generation

Edit the relevant `_authoring/pages/<id>/page.json` fields for page metadata and
`content.html` for the page's existing main content. Head markup shared across
the detail pages lives in `_authoring/templates/head-detail.html`; Home,
Journey, and Domains for Sale have their own head variants. The shared header
and footer live in `_authoring/templates/site.mjs`. The `head` values in page
metadata are stored in their HTML-encoded form to preserve the existing
published bytes (for example, `&#39;` in an attribute).

The generator adds the full author name to titles ending in ` | Matt`.
`_authoring/templates/metadata.mjs` also supplies shared social metadata
and JSON-LD. The homepage identifies the site and Matt's public profiles.
Project breadcrumbs follow the Archive categories. Only published Notes
carry article publication dates. Project years describe the work itself.

Six historical detail pages use editorial rendering: Harkster, MP3 Home Player,
Systematic Trading Strategy, HEDGD Limited, API of You, and Point-of-Sale
Betting Terminals. The other 40 remain in legacy mode. The six pilots' original
public evidence is checked against the small manifest above. The shared site shell and
head metadata remain the same in both modes; editorial pages use a restrained
prose-first layout with technical notes where the source supports them.

New details use editorial rendering. Add their ID to the catalogue and an entry
to the appropriate Journey chapter. The generator includes them in Archive and
appends their routes to the sitemap without changing the original sitemap base.
The 2026 additions are My Dream, My Wish and Alpha Capture. Home and Journey
show a preview of the Alpha Capture website. The build page shows how a
fictional publisher's research would reach an investor's watchlist. It also
retains the free Research Directory's WebM walkthrough and desktop screenshot.
Harkster’s original Event Risk Calendar screenshot
can be opened from Journey and the project page.

`_authoring/templates/metadata.mjs` applies the public title rule and resolves
social images. Most titles end in `| Matt Canning`; long project titles stay
shorter. The MPFrequency build and startup retain distinct titles. All pages
use a 1200×630 social card with dimensions and alt metadata, and MP3 Home
Player uses its original photograph. My Dream, My Wish uses its launch artwork,
with a smaller WebP copy for the page itself. The empty Notes index is `noindex` and
excluded from the sitemap until a Note is published; `robots.txt` remains the
production policy. The optional homepage JSON-LD was left out of Gate E.

After adding a route or changing a card title, category or date, run
`node tools/site.mjs build`, then `pwsh -File tools/render-social.ps1` on Windows.
This optional authoring tool uses the social metadata in the generated pages
and System.Drawing to typeset the cards. Commit the PNGs alongside the HTML.
Normal builds, validation and serving use the checked-in files. Restart a
running preview after adding files so it picks up the new asset paths.

The shared header, footer, Journey and Home cap at 1160px. Listing pages cap
at 980px and project details at 1080px. Editorial prose caps at 680px.

Each detail page's
`page.json` also has an `archive` object with a recorded `dateLabel` and
`sortYear` (the starting year for a range). `null` for both means the date was
not recorded. The Archive reads these entries directly from the catalogue and
does not scrape the homepage. Keep historical dates at their recorded
precision. For an approximate year, prefix the label with `Around` and
use the year alone as the numeric sort year.

The Gate C homepage selection and copy live in
`_authoring/pages/home/content.html`; its title and description live in the
adjacent `page.json`. Journey Chapter 08 and the map disclosure live in
`_authoring/pages/journey/content.html`. The nine Home selections have their own
first-person introductions. Keep the factual Archive summaries in each
detail page’s `listing.summary`. Put short onward reading links in a
`read-on` aside after the historical narrative or in the editorial body. The map's displayed locations provide
career-wide context and are not confined to Chapter 04's dates.

### Workbench

Edit `_authoring/workbench.json` to add or update the manually confirmed entries.
Set `reviewedAt` to the date of the editorial review. Each entry has a stable
lowercase `id`, `name`, `description`, `status`, `sortOrder`, `visible`, and
`relatedIds`. Supported statuses are `building`, `exploring`, `thinking`, and
`shelved`. Optional fields are `startedAt`, `shelvedAt`, `shelvedReason`,
`url`, `updatedAt`, and `details`; dates use `YYYY-MM-DD`, and public URLs use HTTPS.
Use `details` for an optional array of extra plain-text paragraphs after the
description. The generator escapes each paragraph before rendering it.

Entry shape (illustrative only; no entry is seeded):

```json
{
  "id": "entry-id",
  "name": "Public name",
  "description": "Publication-safe summary.",
  "status": "exploring",
  "startedAt": null,
  "shelvedAt": null,
  "shelvedReason": null,
  "url": null,
  "relatedIds": [],
  "sortOrder": 10,
  "visible": true,
  "updatedAt": null
}
```

Entries appear in their status section ordered by ascending `sortOrder`, then
ID for ties. Set `visible` to `false` to keep an entry out of the page without
deleting it. Visibility is not a privacy control because the authoring file is
versioned. Put a historical content ID from `_authoring/catalog.json` in
`relatedIds` to link that record, for example `builds/harkster`; validation
rejects an unknown ID. Change `status` to move an entry between sections. To
shelve one, set `status` to `shelved` and, when known, supply `shelvedAt` and
`shelvedReason`; clear shelving fields if you move it back to an active state.
Set the page-level `reviewedAt` yourself only when you have reviewed the
current-work list. Neither generation nor deployment changes it.

Only publication-safe Workbench content belongs in this versioned file. Keep
private working notes in `.local-editorial/`.

### Notes

Private drafts and unpublished reflections belong in the gitignored
`.local-editorial/notes/` directory. The generator never reads that directory.
When ready to publish, add publication-safe `id`, `status: "published"`,
`title`, `description`, and manually chosen `publishedAt` to
`_authoring/notes.json`, then put the public HTML body in
`_authoring/notes/<id>.html`. Manifest order controls index order. A
`status: "draft"` reservation may contain only an ID and status; its content
stays local and generates no detail page. While no Note is published, the
restrained `/notes/` index exists but Notes is absent from primary navigation
and the sitemap. An optional plain-text `searchDescription` on a published
Note sets its search and sharing summary independently of the opening
paragraph. It defaults to `description`.
An optional `cover` filename under `assets/img/builds/` or a path of the form
`notes/<name>.svg` under `assets/img/` supplies the index thumbnail. The MP3
and wishing well stories use project images for sharing. Other Notes get a
typeset card via the same process as other new pages.

The Agentic Engineering Workspace uses `"layout": "guide"`. This layout
retains the shared site header, footer, date and metadata. Its authoring file
supplies the title, introduction, linked outline and sections. Only guides load
`assets/css/guide.css` and `assets/js/guide.js`. Keep the whitespace inside
`pre` blocks intact for copying. The original PNGs live in
`assets/img/notes/engineering-workspace/` and the downloadable ZIP lives in
`assets/downloads/the-agentic-engineering-workspace/`.

Generate the checked-in HTML after editing authoring content:

```sh
node tools/site.mjs build
```

Check that checked-in pages match their authoring sources:

```sh
node tools/site.mjs check
```

`node tools/site.mjs check --baseline` compares the 49 original pages and
assets against their pre-generator hashes. It is a Gate A check and will now
fail on the intentionally changed navigation, footer, and detail back-links.

Generate the private working reports:

```sh
node tools/site.mjs report
```

This reads `.local-editorial/notes.json`. `editorial-todos.md` lists only
editorial questions that still need Matt; `factual-audit.md` lists unresolved
factual questions. `optional-followups.md` keeps non-blocking editorial and
factual ideas separate, and `closed-history.md` preserves resolved or
intentionally unnecessary questions outside the active reports. All four
reports stay in the ignored directory. The notes file has separate
`editorialTodos` and `factualAudit` arrays. These files are local working
material, not publication sources. Do not place private reflections or audit
notes in versioned authoring files or generated HTML. The `import` command was
used once to capture the existing 49 pages; it refuses to overwrite authoring
data and is not part of routine editing.

## Content validation

After authoring changes, run:

```sh
node tools/site.mjs check
node tools/validate-site.mjs
node tools/validate-journey.mjs
node tools/validate-gate-b.mjs
node tools/validate-gate-c.mjs
node tools/validate-gate-d.mjs
```

The site validator checks all generated pages, including `404.html`. The Journey
validator requires all catalogue detail records to appear exactly once as Journey
entries, with valid local targets and matching type totals. The Gate B
validator checks all Archive views and preservation of historical detail
anchors, headings, documentary media and routes for the 40 rewritten legacy pages.
The build pages group technical fields together after the outcome. The
Gate C validator checks the selective Home composition and Journey changes.
The Gate D validator preserves the historical six editorial / 40 legacy split
while allowing new editorial details, compares the pilots' evidence baseline with public media, links and
anchors, and checks selected facts. If local factual-audit notes are present,
an active unresolved issue on a pilot blocks validation. Optional historical
details do not block an otherwise factual page. Private TODOs remain in
`.local-editorial/` and are never read by the public generator.

After replacing a `*-playful.png` source image, regenerate its optimized WebP
counterpart with Pillow available:

```sh
python tools/optimize_detail_images.py
```

## Deployment

This site is published from the repository root using branch-based GitHub Pages
and the custom domain `mttcnnng.com`. Keep the root `CNAME` file in place when
deploying. All stylesheets, scripts, page links, and assets use relative paths so
the site can also work from a repository subpath.

No npm install, generated CSS, framework, backend, or GitHub Actions workflow
is required. Commit the generated HTML alongside its authoring changes. The
publishing source remains the repository root.

The custom `404.html` uses root-relative links and assets because GitHub Pages
can serve it while the browser remains at an arbitrarily deep missing URL.
This matches the configured `mttcnnng.com` custom domain; ordinary pages use
relative links so they continue to work from a repository subpath.
