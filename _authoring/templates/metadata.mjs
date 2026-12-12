const origin = "https://mttcnnng.com";

export function publicTitle(title) {
  if (!title.endsWith(" | Matt")) return title;
  const name = title.slice(0, -" | Matt".length);
  const full = `${name} | Matt Canning`;
  return full.length <= 52 ? full : name;
}

export function socialImage(page) {
  if (page.id === "builds/my-dream-my-wish" || page.id === "notes/did-i-earn-the-pound") {
    return {
      url: `${origin}/assets/img/builds/my-dream-my-wish-launch.png`,
      alt: "My Dream, My Wish: a gold coin on a stone wishing well",
      width: 1200,
      height: 630,
      type: "image/png",
    };
  }
  const isMp3 = page.id === "builds/mp3-home-player" || page.id === "notes/30-years-of-building-software";
  if (isMp3) {
    return {
      url: `${origin}/assets/img/builds/mp3-home-player-social.jpg`,
      alt: "Original MP3 Home Player hardware and Matt Canning",
      width: 1200,
      height: 630,
      type: "image/jpeg",
    };
  }

  const sectionTitles = {
    home: "Matt Canning",
    journey: "How I got here.",
    workbench: "On the workbench",
    archive: "The archive",
    "archive/builds": "Things I've built",
    "archive/ideas": "A few ideas",
    "archive/startups": "Startups",
    notes: "Notes",
    contact: "Get in touch",
    "domains-for-sale": "Domains for sale",
    "404": "Page not found",
  };
  const title = sectionTitles[page.id] ?? page.listing?.title ?? page.title;
  const kind = page.kind[0].toUpperCase() + page.kind.slice(1);
  const date = page.archive?.dateLabel;
  const subtitle = page.listing
    ? "Matt Canning / " + [kind, date].filter(Boolean).join(" · ")
    : page.id === "home" ? "Building things with software since 1996." : "Matt Canning";
  const alt = `${title} — ${subtitle}`.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return {
    url: `${origin}/assets/img/social/${page.id.replaceAll("/", "--")}.png`,
    alt,
    width: 1200,
    height: 630,
    type: "image/png",
  };
}
