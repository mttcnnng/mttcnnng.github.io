// A small stack of material from the projects. The first photograph and
// its link work without JavaScript. Let the reader set the pace.
const stack = document.querySelector(".print-stack");
if (stack) {
  const sheets = [...stack.querySelectorAll("figure")];
  const controls = stack.querySelector(".print-stack__controls");
  const [previous, next] = controls.querySelectorAll("button");
  const counter = controls.querySelector(".print-stack__index");
  const digits = number => String(number).padStart(2, "0");
  let current = 0;

  function showSheet(index) {
    sheets[current].hidden = true;
    current = (index + sheets.length) % sheets.length;
    sheets[current].hidden = false;
    counter.textContent = `${digits(current + 1)} / ${digits(sheets.length)}`;
  }

  previous.addEventListener("click", () => showSheet(current - 1));
  next.addEventListener("click", () => showSheet(current + 1));
  stack.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const onImage = sheets[current].contains(document.activeElement);
    showSheet(current + (event.key === "ArrowLeft" ? -1 : 1));
    if (onImage) sheets[current].querySelector("a").focus({ preventScroll: true });
  });
  let start;
  stack.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch") start = { x: event.clientX, y: event.clientY };
  });
  stack.addEventListener("pointercancel", () => { start = null; });
  stack.addEventListener("pointerup", event => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) showSheet(current + (dx < 0 ? 1 : -1));
  });
  showSheet(0);
  controls.hidden = false;
}

const journeyChapters = [...document.querySelectorAll("[data-journey-chapter]")];

if (journeyChapters.length) {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const chapterLinks = [...document.querySelectorAll(".journey-chapter-nav a")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let routes = [];
  let measureFrame = 0;
  let progressFrame = 0;
  let activeChapter = -1;

  const picker = document.querySelector(".journey-picker");
  const chapterMenu = picker.parentElement;
  const pickerLabel = picker.querySelector(".journey-picker__current");
  picker.hidden = false;

  const dates = chapterMenu.querySelector(".journey-dates");
  const steps = chapterMenu.querySelector(".journey-steps");
  const [previous, next] = steps.querySelectorAll("button");
  const dateLinks = journeyChapters.map((chapter, index) => {
    const link = document.createElement("a");
    const year = chapter.querySelector(".journey-chapter__number time").textContent;
    link.href = chapterLinks[index].getAttribute("href");
    link.textContent = year;
    link.title = chapter.querySelector("h2").textContent;
    link.setAttribute("aria-label", `${year} · ${link.title}`);
    link.addEventListener("click", closeMenu);
    dates.append(link);
    return link;
  });
  dates.hidden = steps.hidden = false;
  function stepBy(offset) {
    const link = dateLinks[activeChapter + offset];
    if (!link) return;
    closeMenu();
    location.hash = link.hash;
  }
  previous.addEventListener("click", () => stepBy(-1));
  next.addEventListener("click", () => stepBy(1));

  function closeMenu() {
    picker.setAttribute("aria-expanded", "false");
  }

  picker.addEventListener("click", () => {
    picker.setAttribute("aria-expanded", picker.getAttribute("aria-expanded") === "false" ? "true" : "false");
  });
  for (const link of chapterLinks) link.addEventListener("click", closeMenu);
  chapterMenu.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      picker.focus();
    }
  });
  for (const name of ["click", "focusin"]) {
    document.addEventListener(name, event => {
      if (!chapterMenu.contains(event.target)) closeMenu();
    });
  }

  function revealEntry() {
    const target = document.getElementById(location.hash.slice(1));
    const disclosure = target?.parentElement.closest("details");
    if (disclosure && !disclosure.open) {
      disclosure.open = true;
      target.scrollIntoView({ behavior: "instant" });
    }
  }
  window.addEventListener("hashchange", revealEntry);
  revealEntry();

  function svgElement(tag, attributes) {
    const element = document.createElementNS(svgNamespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  // Resolve a branch against the real curve, so its junction stays attached.
  function pointAtHeight(path, height, length) {
    let low = 0;
    let high = length;
    for (let step = 0; step < 14; step += 1) {
      const middle = (low + high) / 2;
      if (path.getPointAtLength(middle).y < height) low = middle;
      else high = middle;
    }
    return path.getPointAtLength((low + high) / 2);
  }

  function updateProgress() {
    progressFrame = 0;
    const readingPosition = window.scrollY + window.innerHeight * 0.6;
    let nextActive = 0;

    routes.forEach((route, index) => {
      const progress = reducedMotion.matches ? 1
        : Math.max(0, Math.min(1, (readingPosition - route.top) / route.historyHeight));
      route.progress.style.strokeDashoffset = (1 - progress).toFixed(4);
      route.chapter.classList.toggle("is-traversed", readingPosition >= route.top + route.stopY);
      for (const branch of route.branches) {
        branch.element.classList.toggle("is-branch-reached", readingPosition >= route.top + branch.y);
      }
      if (window.scrollY + Math.min(260, window.innerHeight * 0.45) >= route.top + route.stopY) nextActive = index;
    });

    if (nextActive === activeChapter) return;
    activeChapter = nextActive;
    pickerLabel.textContent = chapterLinks[activeChapter].textContent;
    previous.disabled = activeChapter === 0;
    next.disabled = activeChapter === journeyChapters.length - 1;
    dates.style.setProperty("--completed", String(activeChapter / (dateLinks.length - 1)));
    dateLinks.forEach((link, index) => {
      if (index === activeChapter) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    journeyChapters.forEach((chapter, index) => chapter.classList.toggle("is-active-chapter", index === activeChapter));
    chapterLinks.forEach((link, index) => {
      link.classList.toggle("is-active", index === activeChapter);
      if (index === activeChapter) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleProgress() {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateProgress);
  }

  function measureRoutes() {
    measureFrame = 0;
    const scrollY = window.scrollY;
    routes = journeyChapters.map((chapter) => {
      const svg = chapter.querySelector(".journey-chapter__route");
      const number = chapter.querySelector(".journey-chapter__number");
      const stop = chapter.querySelector(".journey-chapter__stop");
      const bounds = svg.getBoundingClientRect();
      const chapterBounds = chapter.getBoundingClientRect();
      const numberBounds = number.getBoundingClientRect();
      const centre = bounds.width / 2;
      const stopY = numberBounds.top + numberBounds.height / 2 - bounds.top;
      const anchor = chapter.querySelector(".journey-anchor");
      const trail = chapter.querySelector(".journey-more, .journey-trail");
      const lead = anchor ?? trail;
      const leadBounds = lead.getBoundingClientRect();
      const leadY = leadBounds.top - bounds.top + (anchor ? 64 : 40);
      const isLeft = leadBounds.left < bounds.left;
      const bend = centre + (isLeft ? -1 : 1) * Math.min(20, bounds.width * 0.25);
      const firstControl = Math.max(0, Math.min(120, (leadY - stopY) * 0.4));
      const lastControl = Math.max(0, Math.min(160, (bounds.height - leadY) * 0.4));
      const opening = `M ${centre} 0 L ${centre} ${stopY} C ${centre} ${stopY + firstControl}, ${bend} ${leadY - firstControl}, ${bend} ${leadY}`;
      const ending = ` C ${bend} ${leadY + lastControl}, ${centre} ${bounds.height - lastControl}, ${centre} ${bounds.height}`;
      const isOpen = chapter.classList.contains("journey-chapter--open");
      const history = isOpen ? opening : opening + ending;
      const line = svg.querySelector(".journey-route__line");
      const progress = svg.querySelector(".journey-route__progress");

      svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
      svg.querySelector(".journey-route__rail").setAttribute("d", opening + ending);
      line.setAttribute("d", history);
      progress.setAttribute("d", history);
      if (isOpen) svg.querySelector(".journey-route__future").setAttribute("d", `M ${bend} ${leadY}${ending}`);
      stop.style.top = `${numberBounds.top + numberBounds.height / 2 - chapterBounds.top}px`;

      let branchGroup = svg.querySelector(".journey-route__branches");
      if (!branchGroup) {
        branchGroup = svgElement("g", { class: "journey-route__branches" });
        svg.append(branchGroup);
      }
      branchGroup.replaceChildren();
      const length = line.getTotalLength();
      const branches = [];

      for (const target of [anchor, trail].filter(Boolean)) {
        const targetBounds = target.getBoundingClientRect();
        const y = targetBounds.top - bounds.top + (target === anchor ? 64 : 26);
        const junction = pointAtHeight(line, y, length);
        const left = targetBounds.left < bounds.left;
        const endX = (left ? targetBounds.right : targetBounds.left) - bounds.left;
        const element = svgElement("g", {});
        element.append(
          svgElement("path", { class: "journey-route__branch", d: `M ${junction.x} ${junction.y} L ${endX} ${y}` }),
          svgElement("circle", { class: "journey-route__pin", cx: endX, cy: y, r: 4 }),
        );
        branchGroup.append(element);
        branches.push({ element, y });
      }

      return { chapter, progress, branches, stopY, top: bounds.top + scrollY, historyHeight: isOpen ? leadY : bounds.height };
    });
    document.documentElement.classList.add("journey-enhanced");
    updateProgress();
  }

  function scheduleMeasure() {
    if (!measureFrame) measureFrame = window.requestAnimationFrame(measureRoutes);
  }

  window.addEventListener("scroll", scheduleProgress, { passive: true });
  window.addEventListener("resize", scheduleMeasure, { passive: true });
  document.addEventListener("toggle", scheduleMeasure, true);
  window.addEventListener("load", scheduleMeasure, { once: true });
  reducedMotion.addEventListener?.("change", scheduleProgress);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleMeasure);
    if (stack) observer.observe(stack);
    for (const chapter of journeyChapters) observer.observe(chapter);
  }
  if (document.fonts) document.fonts.ready.then(scheduleMeasure);
  scheduleMeasure();
}
