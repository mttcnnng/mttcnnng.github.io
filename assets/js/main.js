const year = document.querySelector("[data-current-year]");

if (year) {
  year.textContent = new Date().getFullYear().toString();
}

const archiveSearch = document.querySelector(".archive-search");
if (archiveSearch) {
  const input = archiveSearch.querySelector("input");
  const results = document.querySelector(".archive-results");
  const filters = document.querySelectorAll(".archive-filters a");
  const groups = Array.from(document.querySelectorAll(".archive-group"), group => ({
    group,
    rows: Array.from(group.querySelectorAll(".archive-row"), row => ({
      row,
      text: [...row.querySelectorAll(".archive-row__meta span, .archive-row__copy > *")]
        .map(field => field.textContent.toLowerCase()).join(" "),
    })),
  }));

  function filterArchive() {
    const query = input.value.trim();
    const terms = query.toLowerCase().split(/\s+/);
    let total = 0;
    for (const { group, rows } of groups) {
      let count = 0;
      for (const { row, text } of rows) {
        row.hidden = !terms.every(term => text.includes(term));
        if (!row.hidden) count++;
      }
      group.hidden = count === 0;
      total += count;
    }
    results.textContent = !query ? "" : total
      ? `${total} ${total === 1 ? "result" : "results"}`
      : "No matches here. Try a different word, year or category.";
    const search = query ? "?" + new URLSearchParams({ q: query }) : "";
    for (const filter of filters) filter.search = search;
    const url = new URL(location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }

  input.value = new URLSearchParams(location.search).get("q") ?? "";
  input.addEventListener("input", filterArchive);
  archiveSearch.hidden = false;
  filterArchive();
}
