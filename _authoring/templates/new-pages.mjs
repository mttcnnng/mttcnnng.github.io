import { renderFooter, renderHeader } from "./site.mjs";
import { publicTitle, renderSearchMetadata, socialImage } from "./metadata.mjs";

export function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function renderNewPage(page, main, hasPublishedNotes = false) {
  const title = escapeHtml(publicTitle(page.title));
  const description = escapeHtml(page.description);
  const canonical = `https://mttcnnng.com${page.path}`;
  const social = socialImage(page);
  const root = page.root;
  const guide = page.layout === "guide";
  const noindex = page.kind === "not-found" || (page.kind === "notes" && !hasPublishedNotes);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${description}">
    <meta name="generator" content="mttcnnng static authoring">
    <meta name="theme-color" content="#f8f6ef">
    <link rel="canonical" href="${canonical}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:type" content="${page.id.startsWith("notes/") ? "article" : "website"}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${social.url}">
    <meta property="og:image:alt" content="${social.alt}">
    <meta property="og:image:width" content="${social.width}">
    <meta property="og:image:height" content="${social.height}">
    <meta property="og:image:type" content="${social.type}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${social.url}">
    <meta name="twitter:image:alt" content="${social.alt}">
    <title>${title}</title>
    ${noindex ? '<meta name="robots" content="noindex">' : renderSearchMetadata(page, social)}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
    <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${root}assets/css/styles.css">
    <script src="${root}assets/js/main.js" defer></script>${guide ? `
    <link rel="stylesheet" href="${root}assets/css/guide.css?v=${page.guideCssVersion}">
    <script src="${root}assets/js/guide.js" defer></script>` : ""}
  </head>
  <body>
    <a class="skip-link" href="#main-content">Skip to content</a>
${renderHeader(page, hasPublishedNotes)}
    <main id="main-content" class="page-shell ${guide ? "guide" : "editorial-page"}">
${main}
    </main>
${renderFooter(page)}
  </body>
</html>
`;
}

const archiveKinds = [
  ["all", "All", "archive/"],
  ["build", "Builds", "archive/builds/"],
  ["startup", "Startups", "archive/startups/"],
  ["idea", "Ideas", "archive/ideas/"],
];

function archiveRow(record, root) {
  const page = record.page;
  const label = record.archive.dateLabel ?? "Date not recorded";
  const showDate = !/^\d{4}$/.test(label) && record.archive.sortYear !== null;
  return `        <li class="archive-row">
          <a href="${root}${page.path.slice(1)}">
            <span class="archive-row__meta"><span${showDate ? "" : " hidden"}>${escapeHtml(label)}</span><span>${escapeHtml(page.kind)}</span></span>
            <span class="archive-row__copy" data-search="${escapeHtml(record.terms)}" data-topics="${escapeHtml(record.topics)}"><strong>${escapeHtml(page.listing.title)}</strong><span>${escapeHtml(page.listing.summary)}</span></span>
            <span class="archive-row__arrow" aria-hidden="true">→</span>
          </a>
        </li>`;
}

export function renderArchive(page, records, filter) {
  const label = filter === "all" ? "Archive" : `${filter[0].toUpperCase()}${filter.slice(1)}s`;
  const selected = filter === "all" ? records : records.filter((record) => record.page.kind === filter);
  const dated = selected.filter((record) => record.archive.sortYear !== null)
    .sort((a, b) => b.archive.sortYear - a.archive.sortYear || a.page.listing.title.localeCompare(b.page.listing.title));
  const undated = selected.filter((record) => record.archive.sortYear === null)
    .sort((a, b) => a.page.listing.title.localeCompare(b.page.listing.title));
  const filters = archiveKinds.map(([kind, text, path]) => `          <a href="${page.root}${path}"${filter === kind ? ' aria-current="page"' : ""}>${text}</a>`).join("\n");
  const group = (title, items) => items.length ? `      <section class="archive-group" aria-label="${title}">
        <h2>${title}</h2>
        <ol class="archive-list">
${items.map((record) => archiveRow(record, page.root)).join("\n")}
        </ol>
      </section>` : "";
  const years = new Map();
  for (const record of dated) {
    const year = record.archive.sortYear;
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(record);
  }
  return `      <div class="editorial-intro">
        <h1>${label}<sup aria-label="${selected.length} entries">${selected.length}</sup></h1>
      </div>
      <div class="archive-tools">
        <nav class="archive-filters" aria-label="Archive categories">
${filters}
        </nav>
        <search class="archive-search" hidden>
          <label for="archive-topic">Subject</label>
          <select id="archive-topic">
            <option value="">All subjects</option>
            <option value="markets">Markets</option>
            <option value="research">Research</option>
            <option value="automation">Automation</option>
            <option value="communication">Communication</option>
            <option value="personal-data">Personal data</option>
            <option value="discovery">Discovery</option>
            <option value="product-making">Building products</option>
            <option value="trust">Trust</option>
            <option value="workflow">Workflow</option>
          </select>
          <label for="archive-query">Search ${filter === "all" ? "all work" : label.toLowerCase()}</label>
          <input type="search" id="archive-query" placeholder="Firm, tech or year" autocomplete="off">
        </search>
      </div>
      <div class="archive-feedback">
        <p class="archive-results" role="status"></p>
        <button class="archive-clear" type="button" hidden>Clear filters</button>
      </div>
${[...years].map(([year, items]) => group(year, items)).join("\n")}
${group("Date not recorded", undated)}
`;
}

const workbenchStates = [
  ["building", "Building"], ["exploring", "Exploring"],
  ["thinking", "Thinking about"], ["shelved", "Shelved"],
];

function formatDate(date) {
  const [year, month, day] = date.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

export function renderWorkbench(model, records) {
  const visible = model.entries.filter((entry) => entry.visible);
  const byId = new Map(records.map((record) => [record.page.id, record.page]));
  const sections = workbenchStates.map(([status, heading]) => {
    const entries = visible.filter((entry) => entry.status === status)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
    if (!entries.length) return "";
    return `      <section class="workbench-group" aria-labelledby="workbench-${status}">
        <h2 id="workbench-${status}">${heading}</h2>
        <div class="workbench-list">
${entries.map((entry) => {
  const related = entry.relatedIds.map((id) => {
    const page = byId.get(id);
    return `<a href="../${page.path.slice(1)}">${escapeHtml(page.listing.title)} <span aria-hidden="true">→</span></a>`;
  });
  const optional = [
    ...(entry.details ?? []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`),
    entry.startedAt && `<p class="workbench-entry__meta">Started ${escapeHtml(entry.startedAt)}</p>`,
    status === "shelved" && entry.shelvedAt && `<p class="workbench-entry__meta">Shelved ${escapeHtml(entry.shelvedAt)}</p>`,
    status === "shelved" && entry.shelvedReason && `<p>${escapeHtml(entry.shelvedReason)}</p>`,
    related.length && `<p class="workbench-entry__links">${related.length === 1 ? "Related build" : "Related builds"} <span>${related.join(" ")}</span></p>`,
    entry.url && `<p class="workbench-entry__links"><a href="${escapeHtml(entry.url)}">Visit ${escapeHtml(entry.name)} <span aria-hidden="true">↗</span></a></p>`,
  ].filter(Boolean).map((line) => `            ${line}`).join("\n");
  return `          <article class="workbench-entry">
            <h3>${escapeHtml(entry.name)}</h3>${entry.updatedAt ? `\n            <p class="workbench-entry__meta">Updated <time datetime="${entry.updatedAt}">${formatDate(entry.updatedAt)}</time></p>` : ""}
            <p>${escapeHtml(entry.description)}</p>${optional ? `\n${optional}` : ""}
          </article>`;
}).join("\n")}
        </div>
      </section>`;
  }).filter(Boolean);
  return `      <div class="editorial-intro workbench-intro">
        <p class="eyebrow">Current work</p>
        <h1>Workbench</h1>
        <p>What happens to a trade idea after the analyst sends it to a client? And what does a shopkeeper do when the money arrives and the order doesn't?</p>
        ${model.reviewedAt ? `<p class="editorial-intro__reviewed">Last reviewed <time datetime="${escapeHtml(model.reviewedAt)}">${formatDate(model.reviewedAt)}</time></p>` : ""}
      </div>
      ${sections.length ? sections.join("\n") : '<p class="editorial-empty">Current work will live here.</p>'}
`;
}

export function renderNotesIndex(notes) {
  const published = notes.filter((note) => note.status === "published");
  const items = published.map((note) => `        <li>${note.cover ? `\n          <img src="../assets/img/${note.cover.startsWith("notes/") ? "" : "builds/"}${note.cover}" alt="" width="480" height="270" loading="lazy" decoding="async">` : ""}
          <time datetime="${note.publishedAt}">${formatDate(note.publishedAt)}</time>
          <h2><a href="${escapeHtml(note.id)}/">${escapeHtml(note.title)} <span aria-hidden="true">→</span></a></h2>
          <p>${escapeHtml(note.description)}</p>
        </li>`);
  return `      <div class="editorial-intro">
        <h1>Notes</h1>
        <p>Things I've learnt designing software, running trading technology and trying to sell some of what I've built.</p>
      </div>
      ${items.length ? `<ol class="notes-list">
${items.join("\n")}
      </ol>` : '<p class="editorial-empty">Notes will appear here when published.</p>'}
`;
}

export function renderNote(note, body) {
  if (note.layout === "guide") {
    return `      <article lang="en-GB" aria-labelledby="page-title">
        <div class="guide__meta">
          <a class="back-link" href="../"><span aria-hidden="true">&larr;</span> Back to notes</a>
          <p class="guide__byline">
            By <a href="../../" rel="author">Matt Canning</a>
            <span aria-hidden="true">·</span>
            <time datetime="${note.publishedAt}">${formatDate(note.publishedAt)}</time>
          </p>
        </div>
${body}
      </article>`;
  }
  return `      <article class="note-detail">
        <a class="back-link" href="../"><span aria-hidden="true">&larr;</span> Back to notes</a>
        <p class="eyebrow"><time datetime="${note.publishedAt}">${formatDate(note.publishedAt)}</time></p>
        <h1>${escapeHtml(note.title)}</h1>
        <p class="note-detail__lede">${escapeHtml(note.description)}</p>
        <div class="note-detail__body">
${body}
        </div>
      </article>`;
}

export function renderContact() {
  return `      <div class="editorial-intro contact-intro">
        <p class="eyebrow">Contact</p>
        <h1>Get in <em>touch</em></h1>
        <p>I'd be interested to hear what you're building. Who's it for and how do they manage without it at the moment?</p>
      </div>
      <p class="contact-prompt">I'm particularly interested in software for people making investment decisions. If you're building software with AI agents, I'd also like to hear which jobs you give them and which you keep for yourself.</p>
      <ul class="contact-list">
        <li><a href="https://www.linkedin.com/in/mttcnnng" rel="me">Message me on LinkedIn <span aria-hidden="true">↗</span></a></li>
        <li><small>For Harkster or Alpha Capture</small><a href="mailto:hello@harkster.com">hello@harkster.com</a></li>
      </ul>
`;
}

export function renderAboutSite() {
  return `      <article class="note-detail">
        <p class="eyebrow">About this website</p>
        <h1>Who wrote this?</h1>
        <p class="note-detail__lede">I asked Codex to help me put together a website about the software I've built. It wrote the code for the site and drafted most of the project descriptions.</p>
        <div class="note-detail__body">
          <p>At one point the introduction included the line “I still like writing the code.”</p>
          <p>I thought that was quite funny, given who'd written it.</p>
          <p>I went through the projects with Codex, supplied the material and tried to explain what I'd been doing at the time. There’s a <a href="../builds/mp3-home-player/">photograph of me at my desk</a> in 2001. I came up with <a href="../ideas/syscretionary-com/">Syscretionary.com</a> in 2011. I can even tell you exactly how much the <a href="../notes/did-i-earn-the-pound/">wishing well</a> took.</p>
          <p>I also asked it to read things I'd written. It's quite an interesting exercise asking a computer to write something that sounds like you and then trying to explain why you wouldn't have said it.</p>
          <p>I wrote <a href="../notes/the-agentic-engineering-workspace/">The Agentic Engineering Workspace</a> and ran the experiments in it. By the time I asked Codex to put it on the site, I was on my seventh version.</p>
          <h2>How it works</h2>
          <p>The <a href="../archive/">archive</a> holds the builds, companies and ideas. The <a href="../journey/">journey</a> puts them in context. An idea appearing here doesn't mean I built it.</p>
          <p>A small program written in JavaScript generates the pages. GitHub Pages serves the HTML, CSS, scripts and images. You can <a href="https://github.com/mttcnnng/mttcnnng.github.io">look through the source on GitHub</a>.</p>
          <p>If you worked on any of these projects with me and remember things differently, <a href="../contact/">I'd be interested to hear from you</a>.</p>
        </div>
      </article>`;
}

export function renderNotFound() {
  return `      <div class="editorial-intro">
        <p class="eyebrow">Page not found</p>
        <h1 class="missing-page" aria-label="404">4<span aria-hidden="true">0</span>4</h1>
        <p>I've managed to keep hold of a photo of my desk from 2001. I seem to have lost this page.</p>
      </div>
      <nav class="not-found-links" aria-label="Continue browsing">
        <a href="/">Home</a>
        <a href="/journey/">Journey</a>
        <a href="/archive/">Archive</a>
      </nav>
`;
}
