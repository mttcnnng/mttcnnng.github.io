import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => readFileSync(join(root, name), "utf8");
const home = read("index.html");
const journey = read("journey/index.html");
const workbenchPage = read("workbench/index.html");
const baseline = JSON.parse(read("_authoring/baseline.json"));
const workbench = JSON.parse(read("_authoring/workbench.json"));
const notes = JSON.parse(read("_authoring/notes.json"));
const sitemap = read("sitemap.xml");
const failures = [];

const selectedWork = [
  "builds/harkster", "startups/hedgd-limited", "builds/systematic-trading-strategy",
  "builds/equity-research-platform-for-hedge-funds", "builds/order-chat", "builds/mp3-home-player",
];
const selectedWorkNames = [
  "Harkster", "HEDGD", "Systematic Trading Strategy", "Equity Research Platform",
  "Order Chat", "MP3 Home Player",
];
const selectedIdeas = ["ideas/api-of-you", "ideas/postbox", "ideas/non-slip-burger-buns"];
const section = (html, id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?<\\/section>`))?.[0] ?? "";
const idsIn = (html) => [...html.matchAll(/data-content-id="([^"]+)"/g)].map((match) => match[1]);

for (const [id, expected] of [["builds", selectedWork], ["ideas", selectedIdeas]]) {
  const html = section(home, id);
  if (JSON.stringify(idsIn(html)) !== JSON.stringify(expected)) failures.push(`Home ${id}: selected records differ from the approved list`);
  for (const recordId of expected) {
    const page = JSON.parse(read(`_authoring/pages/${recordId}/page.json`));
    if (!html.includes(`href="${recordId}/"`) || !existsSync(join(root, page.output))) failures.push(`${recordId}: selected link is broken`);
    const item = html.split(`data-content-id="${recordId}"`)[1]?.split("</li>")[0] ?? "";
    const hook = item.match(/class="home-v2-hook">([^<]+)</)?.[1]?.trim();
    if (!hook || hook === page.listing.summary.replaceAll("&", "&amp;")) failures.push(`${recordId}: expected a separate homepage introduction`);
  }
}
const selectedWorkLabels = [...section(home, "builds").matchAll(/<strong>([^<]+)<\/strong>/g)].map((match) => match[1]);
if (JSON.stringify(selectedWorkLabels) !== JSON.stringify(selectedWorkNames)) failures.push("Home selected work names or order differ from the approved list");
if (idsIn(home).length !== 10 || home.includes('class="index-row"')) failures.push("Home must contain the latest build, six selected works and three selected ideas");
const latestBuild = section(home, "latest-build");
if (JSON.stringify(idsIn(latestBuild)) !== JSON.stringify(["builds/alphacapture"])
  || !latestBuild.includes('href="builds/alphacapture/"')
  || !latestBuild.includes('href="https://alphacapture.com/"')
  || !latestBuild.includes('href="https://alphacapture.com/directory/"')
  || !latestBuild.includes('src="assets/img/builds/alpha-capture-preview.jpg"')
  || !latestBuild.includes("Alpha Capture") || !existsSync(join(root, "builds/alphacapture/index.html"))) {
  failures.push("Home latest build feature is missing or broken");
}
const alphaPage = read("builds/alphacapture/index.html");
for (const file of ["alpha-capture-watchlist.jpg", "alphacapture-directory.jpg", "alphacapture-directory.webm"]) {
  if (!alphaPage.includes(`../../assets/img/builds/${file}`)) failures.push(`Alpha Capture is missing ${file}`);
}
if (!home.includes('href="builds/my-dream-my-wish/"') || read("builds/my-dream-my-wish/index.html").includes('href="https://mydreammywish.com/')) {
  failures.push("The wishing well should link to the build without directing visitors to the unavailable site");
}
for (const fragment of ["builds", "startups", "ideas", "contact"]) {
  if (!home.includes(`id="${fragment}"`)) failures.push(`Home #${fragment} compatibility anchor is missing`);
}
if (!home.includes('id="startups" data-content-id="startups/hedgd-limited"')) failures.push("#startups no longer points to the selected startup");
if (home.includes("world-map.svg") || home.includes('class="global-footprint"')) failures.push("Home still contains the global map");
const headline = home.match(/<h1 id="page-title">([\s\S]+?)<\/h1>/)?.[1].replace(/<[^>]+>/g, "").trim();
if (headline !== "I've been building things with software since 1996." || home.includes('class="hero-signals"')) failures.push("Home hero positioning has regressed");
if (home.includes("I still like writing the code.") || !home.includes("run trading technology across 31 offices in 18 countries.") || home.includes("Career evidence")) failures.push("Home lost its first-person introduction");
const story = home.indexOf('class="home-v2-section home-v2-story"');
const guide = "notes/the-agentic-engineering-workspace/";
const feature = home.slice(story, home.indexOf('id="ideas"'));
if (!home.slice(0, home.indexOf('id="latest-build"')).includes(`href="${guide}">How I work with AI agents `) || !feature.includes(`href="${guide}"`)
  || !feature.includes(`href="${guide}#two-files"`) || !alphaPage.includes(`href="../../${guide}"`)) {
  failures.push("Home and AlphaCapture must link to the workspace guide and Home must offer the two-file exercise");
}
if (home.indexOf('id="latest-build"') > home.indexOf('id="builds"') || story < home.indexOf('id="builds"') || story > home.indexOf('id="ideas"')
  || !home.includes('src="assets/img/builds/mp3-home-player-photo.jpg"') || !home.includes('href="notes/30-years-of-building-software/"')) {
  failures.push("Home must retain the MP3 photograph, the 30-year Note link and the Notes feature between selected work and ideas");
}
if (!section(home, "ideas").includes('class="home-v2-ideas"') || section(home, "ideas").includes('class="home-v2-list"')) failures.push("Selected ideas lost their editorial text-block treatment");
if (!journey.includes("run trading technology across 31 offices in 18 countries") || !journey.includes("budgets of over $25 million")) failures.push("Journey lost career-wide leadership figures");
if (!home.includes('href="workbench/"') || !home.includes('href="archive/"') || !home.includes('href="contact/"')) failures.push("Home editorial routes are missing");

const journeyIds = new Set([...journey.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
for (const id of baseline.pages["journey/index.html"].ids) {
  if (!journeyIds.has(id)) failures.push(`Journey lost original anchor ${id}`);
}
const chapters = [...journey.matchAll(/<section class="journey-chapter[^\"]*" id="([^"]+)"/g)].map((match) => match[1]);
if (chapters.length !== 8 || chapters.filter((id) => id === "chapter-open").length !== 1) failures.push("Journey must have exactly eight chapters including Chapter 08");
const currentChapter = section(journey, "chapter-open");
if (!journey.includes('href="#chapter-open"') || !currentChapter.includes('Chapter 08 <span><time datetime="2025">2025</time>–present')) failures.push("Chapter 08 navigation or date is missing");
if (!currentChapter.includes(`href="../${guide}"`)) failures.push("Chapter 08 must link to the workspace guide");
if (!journey.includes('journey-chapter--current journey-chapter--open" id="chapter-open"') || journey.includes('journey-chapter--current" id="chapter-ai"')) failures.push("The unfinished present is assigned to the wrong chapter");
const mapPosition = journey.indexOf("world-map.svg");
if (mapPosition < journey.indexOf('id="chapter-scale"') || mapPosition > journey.indexOf('id="chapter-market"')) failures.push("The map is not in the operational-scale chapter");
if (!journey.includes('class="journey-map"') || !journey.includes("A broader view of places where I worked across roles and years")) failures.push("The map lacks career-wide context");
if (!journey.includes("This chapter isn't finished.") || !journey.includes('href="../workbench/"')) failures.push("Journey no longer ends at the unfinished present and Workbench");
const confirmedWorkbench = [
  ["alphacapture", "Alpha Capture", "building", "2026-12-18"],
  ["till", "TILL", "exploring", "2026-12-12"],
  ["professional-memory", "Professional Memory", "shelved", null],
  ["hop", "Hop", "shelved", null],
];
if (workbench.reviewedAt !== "2026-12-18"
  || !workbenchPage.includes('Last reviewed <time datetime="2026-12-18">18 Dec 2026</time>')) {
  failures.push("Workbench review date differs from the editorial review date");
}
if (JSON.stringify(workbench.entries.map(({ id, name, status, updatedAt }) => [id, name, status, updatedAt])) !== JSON.stringify(confirmedWorkbench)
  || JSON.stringify(workbench.entries.map(({ sortOrder }) => sortOrder)) !== JSON.stringify([10, 10, 20, 10])
  || workbench.entries.some((entry) => !entry.visible || entry.id !== "alphacapture" && entry.url
    || entry.status === "shelved" && entry.relatedIds.length
    || entry.startedAt || entry.shelvedAt)) {
  failures.push("Workbench entries, status order, or manually confirmed fields differ from the approved set");
}
const alphaCapture = workbench.entries.find((entry) => entry.id === "alphacapture");
if (alphaCapture?.url !== "https://alphacapture.com/"
  || JSON.stringify(alphaCapture.relatedIds) !== JSON.stringify(["builds/alphacapture", "builds/harkster"])) {
  failures.push("Alpha Capture must link to its public site and both related builds");
}
if (JSON.stringify(workbench.entries.find((entry) => entry.id === "till")?.relatedIds) !== JSON.stringify(["builds/my-dream-my-wish"])) {
  failures.push("TILL must link to the completed wishing well build");
}
if (workbench.entries.find((entry) => entry.id === "hop")?.shelvedReason
  !== "Interesting mechanic; distribution and verification looked harder than the value it created.") {
  failures.push("Hop's confirmed shelving reason changed");
}
const shelved = workbenchPage.match(/<section class="workbench-group" aria-labelledby="workbench-shelved">[\s\S]*?<\/section>/)?.[0] ?? "";
const memoryReason = "Still a good idea, but AI agent harnesses are developing too quickly to know whether a separate product is needed. Parked until that becomes clearer.";
if (workbench.entries.find((entry) => entry.id === "professional-memory")?.shelvedReason !== memoryReason
  || !shelved.includes("Professional Memory") || !shelved.includes(memoryReason)
  || workbenchPage.includes("£1 Experiment")) {
  failures.push("Professional Memory shelving reason or completed experiment removal is incorrect");
}
if ((workbenchPage.match(/class="workbench-entry"/g) ?? []).length !== 4
  || !workbenchPage.includes('<h2 id="workbench-building">Building</h2>')
  || !workbenchPage.includes('<h2 id="workbench-exploring">Exploring</h2>')
  || !workbenchPage.includes('<h2 id="workbench-shelved">Shelved</h2>')
  || workbenchPage.includes('id="workbench-thinking"')) {
  failures.push("Workbench must render one Building, one Exploring and two Shelved entries with Thinking empty");
}
if (!latestBuild.includes('href="workbench/#workbench-exploring">TILL</a>')
  || !latestBuild.includes('href="workbench/"') || !latestBuild.includes("Free Research Directory")
  || home.includes("home-v2-workbench__preview") || home.includes("Professional Memory") || home.includes("Hop")) {
  failures.push("Home must combine the active Workbench projects into one feature");
}
if (!workbenchPage.includes('Updated <time datetime="2026-12-18">18 Dec 2026</time>')
  || !workbenchPage.includes('Updated <time datetime="2026-12-12">12 Dec 2026</time>')) {
  failures.push("Expected dated updates for both active projects");
}
const published = notes.notes.filter((note) => note.status === "published");
const notesIndex = read("notes/index.html");
if (home.includes('href="notes/">Notes</a>') !== Boolean(published.length)
  || sitemap.includes("<loc>https://mttcnnng.com/notes/</loc>") !== Boolean(published.length)) {
  failures.push("Notes navigation and sitemap must reflect publication status");
}
for (const note of published) {
  if (!notesIndex.includes(`href="${note.id}/"`) || !existsSync(join(root, "notes", note.id, "index.html"))
    || !sitemap.includes(`<loc>https://mttcnnng.com/notes/${note.id}/</loc>`)) {
    failures.push(`${note.id}: published Note is missing from the site, index or sitemap`);
  }
}
if (!existsSync(join(root, guide, "index.html"))) {
  failures.push("The featured workspace guide is missing");
} else {
  const html = read(guide + "index.html");
  const download = "assets/downloads/the-agentic-engineering-workspace/workspace-files.zip";
  if (!html.includes('rel="author">Matt Canning</a>')) failures.push("The workspace guide is missing its byline");
  const setup = section(html, "workspace-setup");
  const context = section(html, "product-knowledge");
  const workspace = section(html, "building-out-the-workspace");
  if (!setup.includes('id="two-files"') || !setup.includes("AGENTS.md") || !setup.includes("docs/product.md")
    || !context.includes('id="ask-about-email"') || !workspace.includes('id="completed-tree"')
    || html.indexOf(setup) > html.indexOf(context) || html.indexOf(context) > html.indexOf(workspace)) {
    failures.push("Part 2 must start with the two files and the email question before expanding the same workspace");
  }
  if (!html.includes(`href="../../${download}" download`) || !existsSync(join(root, download))
    || !html.includes('src="../../assets/js/guide.js"') || !/href="\.\.\/\.\.\/assets\/css\/guide\.css\?v=[a-f0-9]{12}"/.test(html)
    || (html.match(/<details\b/g) ?? []).length !== 29 || (html.match(/<pre\b/g) ?? []).length !== 53
    || (html.match(/class="inspect-photo"/g) ?? []).length !== 6) {
    failures.push("The workspace guide must retain its download, assets, disclosures, examples and screenshots");
  }
}
for (const name of ["index.html", "journey/index.html", "archive/index.html", "workbench/index.html", "notes/index.html", "contact/index.html", "404.html"]) {
  if (/TODO\(Matt\)|EDITORIAL_TODO|FACTUAL_AUDIT|\.local-editorial|needs Matt review/i.test(read(name))) failures.push(`${name}: private editorial material leaked`);
}

if (failures.length) {
  console.error(`Gate C validation failed with ${failures.length} issue(s):\n${failures.map((issue) => `- ${issue}`).join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("Gate C validation passed: latest build, 6 selected works in the requested order, 3 selected ideas, 8 Journey chapters.");
  console.log("Legacy fragments, Journey anchors, populated Workbench, Notes publication and editorial privacy checks passed.");
}
