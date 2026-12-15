const origin = "https://mttcnnng.com";

export function publicTitle(title) {
  return title.replace(/ \| Matt$/, " | Matt Canning");
}

const home = origin + "/";
const author = { "@type": "Person", "@id": home + "#person", name: "Matt Canning", url: home };
const site = { "@id": home + "#website" };
const sections = {
  journey: "Journey", workbench: "Workbench", archive: "Archive", notes: "Notes",
  "archive/builds": "Builds", "archive/startups": "Startups", "archive/ideas": "Ideas",
  contact: "Contact", "domains-for-sale": "Domains for sale", "about-this-site": "About this site",
};

// Follow the navigation people use. Project URLs live outside their Archive categories.
function breadcrumbs(page, name) {
  const trail = [[author.name, home]];
  if (page.listing || page.id.startsWith("archive/")) {
    trail.push([sections.archive, home + "archive/"]);
  }
  if (page.listing) {
    const category = "archive/" + page.kind + "s";
    trail.push([sections[category], home + category + "/"]);
  }
  if (page.publishedAt) trail.push([sections.notes, home + "notes/"]);
  trail.push([name, origin + page.path]);
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([label, item], index) => ({
      "@type": "ListItem", position: index + 1, name: label, item,
    })),
  };
}

function structuredData(page, social) {
  const url = origin + page.path;
  if (page.id === "home") {
    return [
      { "@type": "WebSite", ...site, name: author.name, alternateName: "MTTCNNNG", url, publisher: { "@id": author["@id"] } },
      {
        "@type": "ProfilePage", url, name: author.name, isPartOf: site,
        mainEntity: {
          ...author, alternateName: "mttcnnng",
          image: home + "assets/img/builds/mp3-home-player-photo.jpg",
          homeLocation: { "@type": "Place", name: "London, UK" },
          sameAs: ["https://www.linkedin.com/in/mttcnnng", "https://github.com/mttcnnng", "https://x.com/mttcnnng"],
        },
      },
    ];
  }

  // These are plain public strings. Legacy head fields can contain HTML entities.
  const name = page.listing?.title ?? page.headline ?? sections[page.id];
  if (!name) throw new Error(`${page.id}: missing public page name`);
  const types = {
    archive: "CollectionPage", notes: "CollectionPage", workbench: "CollectionPage",
    domains: "CollectionPage", contact: "ContactPage", about: "AboutPage",
  };
  const webPage = {
    "@type": page.publishedAt ? "WebPage" : types[page.kind] ?? "WebPage",
    name, url, isPartOf: site, author, breadcrumb: breadcrumbs(page, name),
  };
  if (page.publishedAt) {
    webPage.mainEntity = {
      "@type": "BlogPosting", headline: name, description: page.description,
      url, mainEntityOfPage: url, author, datePublished: page.publishedAt, image: social.url,
    };
  }
  return [webPage];
}

export function renderSearchMetadata(page, social) {
  const data = { "@context": "https://schema.org", "@graph": structuredData(page, social) };
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return [
    `<meta name="author" content="${author.name}">`,
    `<meta property="og:site_name" content="${author.name}">`,
    '<meta property="og:locale" content="en_GB">',
    '<meta name="twitter:creator" content="@mttcnnng">',
    ...(page.publishedAt ? [`<meta property="article:published_time" content="${page.publishedAt}">`] : []),
    `<script type="application/ld+json">${json}</script>`,
  ].join(page.newline === "crlf" ? "\r\n    " : "\n    ");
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
    "about-this-site": "Who wrote this?",
    "404": "Page not found",
  };
  const title = sectionTitles[page.id] ?? page.listing?.title ?? page.headline ?? page.title.replace(/ \| Matt$/, "");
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
