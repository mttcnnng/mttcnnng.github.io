import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderAboutSite, renderArchive, renderContact, renderNewPage, renderNotFound, renderNote,
  renderNotesIndex, renderWorkbench,
} from "../_authoring/templates/new-pages.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const authoring = join(root, "_authoring");
const historicalKinds = { build: 26, startup: 5, idea: 15 };
const states = new Set(["building", "exploring", "thinking", "shelved"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function fail(message) { throw new Error(message); }
function readJson(name) { return JSON.parse(readFileSync(join(authoring, name), "utf8")); }
function validDate(value) {
  return typeof value === "string" && datePattern.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

function validateWorkbench(model, records) {
  if (!model || !Array.isArray(model.entries)) fail("Workbench entries must be an array");
  if (model.reviewedAt !== null && !validDate(model.reviewedAt)) fail("Workbench reviewedAt must be a manually authored ISO date or null");
  const ids = new Set();
  const recordIds = new Set(records.map(({ page }) => page.id));
  for (const entry of model.entries) {
    if (!entry || typeof entry !== "object" || !/^[a-z0-9-]+$/.test(entry.id ?? "") || ids.has(entry.id)) fail("Workbench IDs must be unique slugs");
    ids.add(entry.id);
    if (!states.has(entry.status)) fail(`${entry.id}: invalid Workbench status`);
    if (typeof entry.name !== "string" || !entry.name.trim() || typeof entry.description !== "string" || !entry.description.trim()) fail(`${entry.id}: name and description are required`);
    if (entry.details !== undefined && (!Array.isArray(entry.details)
      || entry.details.some((paragraph) => typeof paragraph !== "string" || !paragraph.trim()))) fail(`${entry.id}: details must be an array of nonempty paragraphs`);
    if (typeof entry.visible !== "boolean" || !Number.isInteger(entry.sortOrder) || entry.sortOrder < 0) fail(`${entry.id}: visible must be Boolean and sortOrder a nonnegative integer`);
    if (!Array.isArray(entry.relatedIds) || new Set(entry.relatedIds).size !== entry.relatedIds.length || entry.relatedIds.some((id) => !recordIds.has(id))) fail(`${entry.id}: invalid related historical ID`);
    for (const key of ["startedAt", "shelvedAt", "updatedAt"]) {
      if (entry[key] !== null && entry[key] !== undefined && !validDate(entry[key])) fail(`${entry.id}: ${key} must be an ISO date or null`);
    }
    if (entry.shelvedReason !== null && entry.shelvedReason !== undefined && typeof entry.shelvedReason !== "string") fail(`${entry.id}: shelvedReason must be text or null`);
    if (entry.url !== null && entry.url !== undefined && (typeof entry.url !== "string" || !/^https:\/\//.test(entry.url))) fail(`${entry.id}: url must be an https URL or null`);
    if (entry.status !== "shelved" && (entry.shelvedAt || entry.shelvedReason)) fail(`${entry.id}: shelving fields require shelved status`);
  }
}

function validateNotes(model) {
  if (!model || !Array.isArray(model.notes)) fail("Notes manifest must have a notes array");
  const ids = new Set();
  for (const note of model.notes) {
    if (!note || !/^[a-z0-9-]+$/.test(note.id ?? "") || ids.has(note.id)) fail("Note IDs must be unique slugs");
    ids.add(note.id);
    if (!["draft", "published"].includes(note.status)) fail(`${note.id}: invalid Note status`);
    if (note.status === "draft" && (Object.keys(note).some((key) => !["id", "status"].includes(key))
      || existsSync(join(authoring, "notes", `${note.id}.html`)))) {
      fail(`${note.id}: keep draft content only in .local-editorial/notes`);
    }
    if (note.status === "published") {
      if (note.layout !== undefined && note.layout !== "guide") fail(`${note.id}: unknown Note layout`);
      if (note.searchDescription !== undefined && (typeof note.searchDescription !== "string" || !note.searchDescription.trim())) {
        fail(`${note.id}: searchDescription must be a nonempty string`);
      }
      if (typeof note.title !== "string" || !note.title.trim() || typeof note.description !== "string" || !note.description.trim() || !validDate(note.publishedAt)) fail(`${note.id}: published Note requires title, description and publishedAt`);
      if (note.cover !== undefined && (!/^(?:notes\/[a-z0-9-]+\.svg|[a-z0-9-]+\.(?:webp|jpg|png))$/.test(note.cover)
        || !existsSync(join(authoring, "..", "assets", "img", note.cover.startsWith("notes/") ? "" : "builds", note.cover)))) fail(`${note.id}: invalid Note cover`);
      if (!existsSync(join(authoring, "notes", `${note.id}.html`))) fail(`${note.id}: published Note body is missing`);
    }
  }
}

function page(id, kind, title, description) {
  const output = id === "404" ? "404.html" : `${id}/index.html`;
  const path = id === "404" ? "/404.html" : `/${id}/`;
  // GitHub Pages serves 404.html at the unknown URL, which may be many levels deep.
  const rootPath = id === "404" ? "/" : "../".repeat(id.split("/").length);
  return { id, kind, title, description, output, path, root: rootPath, rendering: "generated" };
}

// Index the public project prose at build time. Keep navigation, adjacent
// projects and markup out of the matches. Preserve C#, C++ and .NET.
function searchTerms(html) {
  const body = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
  const text = body.replace(/<(nav|aside)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]*>/g, " ").replace(/&(?:#\d+|\w+);/g, " ").toLowerCase();
  const words = text.match(/[\p{L}\p{N}#+.]+/gu) ?? [];
  // Keep existing Archive searches for the unspaced product name working.
  if (text.includes("alpha capture")) words.push("alphacapture");
  return [...new Set(words.map(word => word.replace(/\.+$/, "")).filter(word => word.length > 1))].join(" ");
}

export function loadGateB(legacyPages, locations) {
  const originalEvidence = readJson("legacy-evidence-baseline.json");
  const baseline = readJson("baseline.json");
  const records = legacyPages
    .filter(({ page }) => Object.hasOwn(historicalKinds, page.kind))
    .map(({ page, html }) => ({
      page, archive: page.archive, terms: searchTerms(html), topics: locations.get(page.id).topics,
    }));
  const historical = records.filter(({ page }) => Object.hasOwn(baseline.pages, page.output));
  if (historical.length !== 46) fail(`Expected 46 historical records, found ${historical.length}`);
  for (const [kind, expected] of Object.entries(historicalKinds)) {
    if (historical.filter((record) => record.page.kind === kind).length !== expected) fail(`Expected ${expected} historical ${kind} records`);
  }
  for (const { page: legacy, archive } of records) {
    if (!archive || !Object.hasOwn(archive, "dateLabel") || !Object.hasOwn(archive, "sortYear")) fail(`${legacy.id}: missing archive date`);
    if (archive.sortYear === null) {
      if (archive.dateLabel !== null || /^(?:Around )?\d{4}/.test(legacy.listing.dateLabel)) fail(`${legacy.id}: invalid undated archive record`);
    } else if (!Number.isInteger(archive.sortYear) || !/^(?:Around )?\d{4}(?:\u2013(?:\d{4}|Present))?$/.test(archive.dateLabel ?? "")
      || Number(archive.dateLabel.match(/\d{4}/)[0]) !== archive.sortYear) {
      fail(`${legacy.id}: archive date must retain recorded year or range`);
    }
    let originalLabel = /^(?:Around )?\d{4}$/.test(legacy.listing.dateLabel) ? legacy.listing.dateLabel : null;
    if (legacy.kind === "startup") {
      if (legacy.rendering === "editorial") {
        originalLabel = originalEvidence[legacy.id]?.dateLabel;
      } else {
        const originalContent = readFileSync(join(authoring, "pages", legacy.id, "content.html"), "utf8");
        const yearText = originalContent.match(/<p class="project-year">([^<]+)<\/p>/)?.[1];
        originalLabel = yearText?.split(" &middot;")[0].replaceAll("&ndash;", "–");
      }
    }
    if (archive.dateLabel !== originalLabel) fail(`${legacy.id}: archive date differs from original content`);
    if (!legacy.listing?.title || !legacy.listing?.summary) fail(`${legacy.id}: missing archive summary`);
  }
  const workbench = readJson("workbench.json");
  validateWorkbench(workbench, records);
  const notes = readJson("notes.json");
  validateNotes(notes);
  const published = notes.notes.filter((note) => note.status === "published");
  const hasPublishedNotes = published.length > 0;
  const base = readFileSync(join(authoring, "sitemap-base.xml"), "utf8");
  const eol = base.includes("\r\n") ? "\r\n" : "\n";
  const pages = [];
  const add = (spec, main) => {
    // Template literals use LF even when the checked-out Note bodies use CRLF.
    const html = renderNewPage(spec, main, hasPublishedNotes).replace(/\r?\n/g, eol);
    pages.push({ page: spec, html });
  };
  for (const [id, filter, title, description] of [
    ["archive", "all", "Software projects, startups and ideas | Matt", "Search my archive by year or subject, from my first Visual Basic application to hedge fund trading systems and AI tools for investment research."],
    ["archive/builds", "build", "Software projects and trading systems | Matt", "I've built an MP3 player, order management systems for hedge funds and tools for reading investment research. Here's how they worked."],
    ["archive/startups", "startup", "Startups and software companies | Matt", "What we built at HEDGD, Harkster and the other companies I helped start, who we built it for and what happened next."],
    ["archive/ideas", "idea", "Product ideas and experiments | Matt", "What if you could leave a story in the place it happened? Some of my ideas for software, online services and the occasional improvement to a burger bun."],
  ]) {
    const spec = page(id, "archive", title, description);
    add(spec, renderArchive(spec, records, filter));
  }
  add(page("workbench", "workbench", "Alpha Capture and TILL on the workbench | Matt", "We're building Alpha Capture for research publishers to share trade ideas with clients. With TILL, I'm looking at what happens after somebody pays online."), renderWorkbench(workbench, records));
  add(page("notes", "notes", "Notes on software and trading technology | Matt", hasPublishedNotes ? "How I build software with AI agents, what I learnt running trading technology and why I built an online wishing well to earn £1." : "Notes by Matt Canning will appear here when published."), renderNotesIndex(notes.notes));
  add(page("contact", "contact", "Contact | Matt", "Talk to Matt Canning about investment software or working with AI agents. Message Matt on LinkedIn or email the team behind Harkster and Alpha Capture."), renderContact());
  add(page("about-this-site", "about", "How I built this website with Codex | Matt", "How Codex helped me build the site and write up my projects, where the stories came from and what I wrote myself."), renderAboutSite());
  add(page("404", "not-found", "Page not found | Matt", "The requested page could not be found."), renderNotFound());
  for (const note of published) {
    const spec = page(`notes/${note.id}`, "notes", `${note.title} | Matt`, note.searchDescription ?? note.description);
    spec.headline = note.title;
    spec.layout = note.layout;
    if (spec.layout === "guide") {
      // Use the same cache key on Windows and on LF checkouts.
      const css = readFileSync(join(root, "assets/css/guide.css"), "utf8").replaceAll("\r\n", "\n");
      spec.guideCssVersion = createHash("sha256").update(css).digest("hex").slice(0, 12);
    }
    spec.publishedAt = note.publishedAt;
    const body = readFileSync(join(authoring, "notes", `${note.id}.html`), "utf8");
    add(spec, renderNote(note, body));
  }
  if (!/<\/urlset>\r?\n?$/.test(base)) fail("Base sitemap has changed unexpectedly");
  const baseRoutes = new Set([...base.matchAll(/<loc>https:\/\/mttcnnng\.com([^<]+)<\/loc>/g)].map((match) => match[1]));
  const sitemapRoutes = [...legacyPages, ...pages]
    .filter(({ page: spec }) => !baseRoutes.has(spec.path) && !["404", "notes"].includes(spec.id) && (spec.kind !== "notes" || hasPublishedNotes))
    .map(({ page: spec }) => spec.path);
  if (hasPublishedNotes) sitemapRoutes.push("/notes/");
  const extra = sitemapRoutes.map((path) => ["  <url>", `    <loc>https://mttcnnng.com${path}</loc>`, "  </url>"].join(eol)).join(eol);
  const sitemap = base.replace(/<\/urlset>\r?\n?$/, `${extra}${eol}</urlset>${eol}`);
  return { pages, sitemap, hasPublishedNotes, records, workbench, notes };
}
