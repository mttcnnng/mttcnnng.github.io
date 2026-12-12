import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const journey = readFileSync(join(root, "journey", "index.html"), "utf8");
const catalog = JSON.parse(readFileSync(join(root, "_authoring", "catalog.json"), "utf8"));
const journeyEntryPattern = /data-entry-id="((?:builds|startups|ideas)\/[^"]+)"[\s\S]*?href="\.\.\/((?:builds|startups|ideas)\/[^"#?]+\/)"/g;

const expected = catalog.pages.filter((id) => /^(?:builds|startups|ideas)\//.test(id)).map((id) => `${id}/`);
const entries = [...journey.matchAll(journeyEntryPattern)].map((match) => ({
  id: `${match[1]}/`,
  href: match[2],
}));
const failures = [];

const expectedSet = new Set(expected);
const represented = entries.map((entry) => entry.href);
const representedSet = new Set(represented);

for (const href of expectedSet) {
  const count = represented.filter((candidate) => candidate === href).length;
  if (count !== 1) {
    failures.push(`${href} is represented ${count} times; expected exactly once.`);
  }

  if (!existsSync(join(root, href, "index.html"))) {
    failures.push(`${href} does not resolve to a local index.html file.`);
  }
}

for (const entry of entries) {
  if (entry.id !== entry.href) {
    failures.push(`Entry id ${entry.id} does not match href ${entry.href}.`);
  }
  if (!expectedSet.has(entry.href)) {
    failures.push(`${entry.href} appears on Journey but not in the catalogue.`);
  }
}

if (entries.length !== representedSet.size) {
  failures.push("Journey contains duplicate data-entry-id or primary entry links.");
}

const returns = [...journey.matchAll(/\bid="(entry-[^"]+)"\s+data-entry-id="([^"]+)"/g)];
if (returns.length !== expected.length) failures.push("Each Journey entry needs a stable fragment.");
for (const [, fragment, id] of returns) {
  if (!expectedSet.has(id + "/")) continue;
  const file = join(root, id, "index.html");
  if (!existsSync(file) || !readFileSync(file, "utf8").includes('href="../../journey/#' + fragment + '"')) {
    failures.push(id + " does not link back to its Journey entry.");
  }
}

const menu = journey.match(/<nav id="chapter-list"[\s\S]*?<\/nav>/)?.[0] ?? "";
const navigation = [...menu.matchAll(/<a href="#(chapter-[^"]+)">/g)].map((match) => match[1]);
const chapters = [...journey.matchAll(/<section class="journey-chapter[^"]*" id="([^"]+)"/g)].map((match) => match[1]);
if (navigation.length !== 8 || navigation.join() !== chapters.join()) failures.push("Chapter navigation differs from chapter order.");
if ((journey.match(/<details\b/g) ?? []).length !== (journey.match(/<\/details>/g) ?? []).length) {
  failures.push("Unbalanced Journey disclosures.");
}
const groups = [...journey.matchAll(/<details class="journey-more">([\s\S]*?)<\/details>/g)];
if (groups.length !== 7) failures.push("Expected secondary projects in each of the first seven chapters.");
for (const [, group] of groups) {
  const total = (group.match(/data-entry-id=/g) ?? []).length;
  if (!total || !group.includes(`(${total})</summary>`)) failures.push("Project count on a chapter disclosure is incorrect.");
}

const counts = { builds: 0, startups: 0, ideas: 0 };
for (const href of representedSet) {
  const type = href.split("/")[0];
  if (type in counts) counts[type] += 1;
}

const expectedCounts = { builds: 0, startups: 0, ideas: 0 };
for (const href of expected) expectedCounts[href.split("/")[0]] += 1;
for (const [type, count] of Object.entries(expectedCounts)) {
  if (counts[type] !== count) {
    failures.push(`Expected ${count} ${type}, found ${counts[type]}.`);
  }
}

const ids = [...journey.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) {
  failures.push(`Duplicate HTML ids: ${[...new Set(duplicateIds)].join(", ")}.`);
}

const pageLinks = [...journey.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((match) => match[1]);
for (const href of pageLinks) {
  if (href.startsWith("#")) {
    if (!ids.includes(href.slice(1))) failures.push(`In-page link ${href} has no matching id.`);
    continue;
  }

  if (/^(?:https?:|mailto:|tel:)/.test(href)) continue;

  const path = href.split(/[?#]/, 1)[0];
  const target = resolve(root, "journey", path);
  const file = path.endsWith("/") || path === "." ? join(target, "index.html") : target;
  if (!existsSync(file)) failures.push(`Local Journey link ${href} does not resolve.`);
}

if (failures.length) {
  console.error("Journey validation failed:\n");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Journey validation passed.");
  console.log(`Entries: ${entries.length} (${counts.builds} builds, ${counts.startups} startups, ${counts.ideas} ideas)`);
  console.log("All catalogue entries appear exactly once and resolve to local detail pages.");
}
