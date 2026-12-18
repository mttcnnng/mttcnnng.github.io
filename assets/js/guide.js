// Enhance the static outline, disclosures and full-size image links.
(() => {
  const guide = document.querySelector(".guide");
  const outline = guide.querySelector("#contents");
  const links = [...outline.querySelectorAll("a")];
  const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
  const compact = matchMedia("(max-width: 920px)");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.id = "contents-button";
  toggle.textContent = "In this guide";
  toggle.setAttribute("aria-controls", outline.id);
  toggle.setAttribute("aria-expanded", "false");
  const menu = document.createElement("div");
  menu.className = "guide__menu";
  outline.before(menu);
  menu.append(toggle, outline);

  function setExpanded(open) {
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      // Leave room for the whole menu when it opens below the title.
      window.scrollBy(0, toggle.getBoundingClientRect().top);
      current.scrollIntoView({ block: "nearest" });
    }
  }
  toggle.addEventListener("click", () => setExpanded(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setExpanded(false);
      toggle.focus();
    }
  });
  function closeOutside(event) {
    if (toggle.getAttribute("aria-expanded") === "true" && !menu.contains(event.target)) setExpanded(false);
  }
  document.addEventListener("click", closeOutside);
  document.addEventListener("focusin", closeOutside);
  outline.addEventListener("click", event => {
    if (event.target.closest("a")) setExpanded(false);
  });
  compact.addEventListener("change", () => setExpanded(false));

  let current;
  function selectChapter() {
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const index = chapters.findLastIndex(section => section.getBoundingClientRect().top <= 100);
    const next = bottom ? links.at(-1) : links[Math.max(0, index)];
    if (next === current) return;
    current?.removeAttribute("aria-current");
    current = next;
    current.setAttribute("aria-current", "location");
    // Keep the active entry visible even in a short landscape window.
    if (!compact.matches && outline.scrollHeight > outline.clientHeight) {
      const item = current.getBoundingClientRect();
      const box = outline.getBoundingClientRect();
      if (item.bottom > box.bottom) outline.scrollTop += item.bottom - box.bottom + 6;
      if (item.top < box.top) outline.scrollTop -= box.top - item.top + 6;
    }
  }
  window.addEventListener("scroll", selectChapter, { passive: true });
  window.addEventListener("resize", selectChapter);
  guide.addEventListener("toggle", selectChapter, true);

  function openLinkedPanel() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const closed = [];
    for (let el = target; el; el = el.parentElement) {
      if (el.matches("details:not([open])")) closed.unshift(el);
    }
    for (const panel of closed) panel.open = true;
    if (closed.length) target.scrollIntoView({ block: "start" });
    selectChapter();
  }
  window.addEventListener("hashchange", openLinkedPanel);
  guide.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // A second visit to a manually closed panel need not change the URL.
    if (link.hash === location.hash) openLinkedPanel();
    if (link.matches(".back-to-tree")) {
      // Return the reader to the exact file in the long directory listing.
      const id = link.closest(".workspace-entry").id;
      const entry = guide.querySelector(`.tree a[href="#${id}"]`);
      if (entry) requestAnimationFrame(() => {
        entry.focus({ preventScroll: true });
        entry.scrollIntoView({ block: "center" });
      });
    }
  });

  function copyButton(label, text) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-live", "polite");
    button.addEventListener("click", async () => {
      const value = text();
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Copied";
      } catch {
        const field = document.createElement("textarea");
        field.className = "copy-manually";
        field.readOnly = true;
        field.setAttribute("aria-label", "Selected text to copy");
        field.value = value;
        button.after(field);
        field.addEventListener("blur", () => field.remove());
        field.focus();
        field.select();
        button.textContent = "Selected · copy manually";
      }
      setTimeout(() => { button.textContent = label; }, 2300);
    });
    return button;
  }

  for (const block of guide.querySelectorAll("pre:not(.tree)")) {
    const frame = document.createElement("div");
    frame.className = "sample";
    const bar = document.createElement("div");
    bar.className = "sample-bar";
    const language = document.createElement("span");
    language.textContent = block.querySelector("code").className.replace("language-", "");
    bar.append(language, copyButton("Copy", () => block.textContent.trimEnd()));
    block.before(frame);
    frame.append(bar, block);
  }
  for (const quote of guide.querySelectorAll(".build-prompt")) {
    const tree = quote.matches(".folder-check") && guide.querySelector("#completed-tree");
    const button = copyButton(tree ? "Copy prompt and diagram" : "Copy prompt", () => {
      const prompt = Array.from(quote.querySelectorAll("p"), p => p.textContent).join("\n\n");
      return tree ? prompt + "\n\n" + tree.textContent : prompt;
    });
    button.className = "copy-prompt";
    quote.after(button);
  }

  let folded = [];
  window.addEventListener("beforeprint", () => {
    folded = [...guide.querySelectorAll("details:not([open])")];
    for (const panel of folded) panel.open = true;
  });
  window.addEventListener("afterprint", () => {
    for (const panel of folded) panel.open = false;
  });

  selectChapter();
  openLinkedPanel();
  if (typeof HTMLDialogElement === "undefined") return;
  const viewer = document.createElement("dialog");
  viewer.className = "atlas-viewer";
  viewer.setAttribute("aria-label", "Enlarged screenshot");
  viewer.innerHTML = `
    <div class="viewer-caption">
      <span></span>
      <a>Full size <span aria-hidden="true">↗</span></a>
      <button type="button" autofocus>Close</button>
    </div>
    <div class="viewer-image"><img alt=""></div>`;
  guide.append(viewer);
  const box = viewer.querySelector(".viewer-image");
  const enlarged = box.querySelector("img");
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  for (const link of guide.querySelectorAll(".inspect-photo")) {
    const image = link.querySelector("img");
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-label", "Enlarge image. " + image.alt);
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const wide = image.naturalWidth > 4 * image.naturalHeight;
      viewer.classList.toggle("wide-board", wide);
      if (wide) box.setAttribute("tabindex", "0");
      else box.removeAttribute("tabindex");
      viewer.querySelector(".viewer-caption > span").textContent = enlarged.alt = image.alt;
      viewer.querySelector("a").href = enlarged.src = link.href;
      viewer.showModal();
      box.scrollLeft = 0;
    });
  }
})();
