const year = document.querySelector("[data-current-year]");

if (year) {
  year.textContent = new Date().getFullYear().toString();
}

const archiveSearch = document.querySelector(".archive-search");
if (archiveSearch) {
  const input = archiveSearch.querySelector("input");
  const topic = archiveSearch.querySelector("select");
  const results = document.querySelector(".archive-results");
  const reset = document.querySelector(".archive-clear");
  const filters = document.querySelectorAll(".archive-filters a");
  const groups = Array.from(document.querySelectorAll(".archive-group"), group => ({
    group,
    rows: Array.from(group.querySelectorAll(".archive-row"), row => {
      const copy = row.querySelector(".archive-row__copy");
      const text = row.textContent.toLowerCase() + " " + copy.dataset.search;
      return { row, text, topics: copy.dataset.topics.split(" ") };
    }),
  }));

  function filterArchive() {
    const query = input.value.trim();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const { group, rows } of groups) {
      let count = 0;
      for (const { row, text, topics } of rows) {
        const matches = terms.every(term => term === "ai" ? /\bai\b/.test(text) : text.includes(term));
        row.hidden = !matches || Boolean(topic.value && !topics.includes(topic.value));
        if (!row.hidden) count++;
      }
      group.hidden = count === 0;
      total += count;
    }
    reset.hidden = !query && !topic.value;
    results.textContent = reset.hidden ? "" : total
      ? `${total} ${total === 1 ? "result" : "results"}`
      : "No matches here. Try a different word, subject or category.";
    const search = new URLSearchParams();
    const url = new URL(location.href);
    for (const [name, value] of [["q", query], ["topic", topic.value]]) {
      if (value) {
        search.set(name, value);
        url.searchParams.set(name, value);
      } else url.searchParams.delete(name);
    }
    for (const filter of filters) filter.search = search.toString();
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }

  const params = new URLSearchParams(location.search);
  input.value = params.get("q") ?? "";
  topic.value = params.get("topic") ?? "";
  if (topic.selectedIndex === -1) topic.selectedIndex = 0;
  input.addEventListener("input", filterArchive);
  topic.addEventListener("change", filterArchive);
  reset.addEventListener("click", () => {
    input.value = topic.value = "";
    filterArchive();
    input.focus();
  });
  archiveSearch.hidden = false;
  filterArchive();
}

// The links still lead to the contact section without dialog support.
const enquiry = document.querySelector(".domain-enquiry");
if (enquiry && typeof enquiry.showModal === "function") {
  const title = enquiry.querySelector("h2");
  enquiry.append(document.querySelector("#offer .home-v2-links").cloneNode(true));
  for (const link of document.querySelectorAll('.domain-list a[href="#offer"]')) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.closest("li").querySelector("h2").textContent;
      enquiry.showModal();
    });
  }
}

const photoButton = document.querySelector(".desk-print__toggle");
if (photoButton) {
  const print = photoButton.closest(".desk-print");
  const action = photoButton.querySelector("span");
  photoButton.hidden = false;
  photoButton.addEventListener("click", () => {
    const original = print.classList.toggle("is-original");
    action.textContent = original ? "Back to print" : "View original";
  });
}

// Enhance the original media links. A modified click can still open a file directly.
const plates = document.querySelectorAll(
  ".print-stack__image, .journey-anchor__media a, .editorial-detail__figure a[href*='/assets/img/'], .plate-link"
);
if (plates.length && typeof HTMLDialogElement !== "undefined") {
  const viewer = document.createElement("dialog");
  viewer.className = "plate-viewer";
  viewer.setAttribute("aria-label", "Enlarged picture");
  viewer.innerHTML = `
    <div class="plate-viewer__bar">
      <a>Full size <span aria-hidden="true">↗</span></a>
      <button type="button" autofocus>Close <span aria-hidden="true">×</span></button>
    </div>
    <img alt="">
    <p></p>`;
  document.body.append(viewer);
  const enlarged = viewer.querySelector("img");
  const source = viewer.querySelector("a");
  const caption = viewer.querySelector("p");
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });

  for (const link of plates) {
    const image = link.querySelector("img");
    if (!image) continue;
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const text = link.closest("figure")?.querySelector("figcaption")?.textContent.trim();
      enlarged.alt = image.alt;
      enlarged.src = source.href = link.href;
      caption.textContent = text?.replace(/\s*→$/, "") || image.alt;
      viewer.showModal();
    });
  }
}

// Mark the section crossing the top of the reading column.
const indexLinks = [...document.querySelectorAll(".feature-index a")];
if (indexLinks.length) {
  const headings = indexLinks.map(link => document.getElementById(link.hash.slice(1)));
  let scheduled = false;
  function markSection() {
    scheduled = false;
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let current = -1;
    headings.forEach((heading, i) => {
      if (bottom || heading.getBoundingClientRect().top <= window.innerHeight * 0.25) current = i;
    });
    indexLinks.forEach((link, i) => {
      if (current === i) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function scheduleSection() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(markSection);
  }
  window.addEventListener("scroll", scheduleSection, { passive: true });
  window.addEventListener("resize", scheduleSection);
  window.addEventListener("load", scheduleSection, { once: true });
  markSection();
}
