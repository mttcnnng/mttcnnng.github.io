// Journey owns the ordering and entry fragments. Reuse them on every detail page.
export function journeyLocations(source) {
  const locations = new Map();
  const chapters = source.split(/<section class="journey-chapter\b/).slice(1);
  for (const chapter of chapters) {
    const number = chapter.match(/class="journey-chapter__number">Chapter (\d+)/)?.[1];
    const title = chapter.match(/<h2 id="chapter-[^"]+-title">([^<]+)<\/h2>/)?.[1];
    if (!title || !number) throw new Error("Missing Journey chapter title or number");
    for (const [, fragment, id, topics] of chapter.matchAll(/\bid="(entry-[^"]+)"\s+data-entry-id="([^"]+)"[^>]*?data-themes="([^"]+)"/g)) {
      if (locations.has(id)) throw new Error(`Duplicate Journey entry for ${id}`);
      locations.set(id, { fragment, number, title, topics });
    }
  }
  return locations;
}

// Original two-colour spot illustrations, printed over the same disc as the portrait.
const illustrations = {
  "builds/order-chat": `
    <g stroke="currentColor" stroke-width="6" stroke-linejoin="round">
      <path d="M12 40h145v90H68l-33 27v-27H12z" fill="var(--color-bg)"/>
      <path d="M30 62h86M30 81h65M30 100h28"/>
      <path d="M87 91h122v72h-21v26l-34-26H87z" fill="currentColor"/>
      <path d="M128 128l14 14 28-32" fill="none" stroke="var(--color-bg)" stroke-width="9"/>
    </g>`,
  "builds/equity-research-platform-for-hedge-funds": `
    <g transform="rotate(-9 110 110)" stroke="currentColor" stroke-width="6">
      <path d="M42 24h130v155H42z" fill="var(--color-bg)"/>
      <path d="M58 44h59m-59 16h98M58 80h33m-33 15h33m-33 15h33m-33 15h24"/>
      <path d="M69 85h132v106H69z" fill="currentColor"/>
      <path stroke="var(--color-bg)" d="M87 168v-27m21 27v-38m20 38v-27m20 27v-48m20 48v-33" stroke-width="11"/>
      <path stroke="var(--color-accent)" d="M87 121l21-11 20 8 20-17 20 9 16-12" fill="none"/>
    </g>`,
  "builds/mp3-home-player": `
    <g transform="rotate(-13 110 110)">
      <rect x="8" y="67" width="192" height="97" rx="6" fill="currentColor"/>
      <path d="M15 75h178v81H15z" fill="var(--color-bg)"/>
      <path d="M22 83h109v40H22zM22 132h18v15H22zm26 0h18v15H48zm26 0h18v15H74zm26 0h18v15h-18z" fill="currentColor"/>
      <circle cx="163" cy="115" r="26" fill="currentColor"/>
      <path d="M163 95v10M31 95l12 8-12 8zM51 107v6m9-15v15m9-20v20m9-13v13m9-8v8m9-21v21m9-15v15m9-7v7" stroke="var(--color-accent)" stroke-width="5"/>
    </g>`,
  "builds/harkster": `
    <g fill="var(--color-bg)" stroke="currentColor" stroke-width="6">
      <path d="M45 64l130 -40 27 88-130 40z"/>
      <path d="M27 65l144 -12 8 94-144 12z"/>
      <g transform="rotate(11 110 132)">
        <path d="M18 83h152v104H18z"/>
        <path d="M20 86l74 57 74-57M20 184l55-55m38 0 55 55"/>
      </g>
    </g>
    <circle cx="172" cy="159" r="32" fill="currentColor"/>
    <path d="M172 140v24m0 5v7" stroke="var(--color-bg)" stroke-width="7"/>`,
  "builds/alphacapture": `
    <path d="M48 29h121v151H48z" fill="currentColor" transform="rotate(11 108 105)"/>
    <g transform="rotate(-9 100 111)" stroke="currentColor" stroke-width="6">
      <path d="M30 34h122v150H30z" fill="var(--color-bg)"/>
      <path d="M45 58h69M45 75h92M45 92h92M45 109h53M45 126h67M45 143h69M45 160h42"/>
    </g>
    <circle cx="128" cy="122" r="48" fill="var(--color-accent)" stroke="currentColor" stroke-width="10"/>
    <path d="M161 157l42 46" stroke="currentColor" stroke-width="17"/>
    <path d="M93 135l23-26 13 19 29-33" fill="none" stroke="currentColor" stroke-width="7"/>`,
  "builds/my-dream-my-wish": `
    <g fill="none" stroke="currentColor" stroke-width="5">
      <ellipse cx="110" cy="168" rx="104" ry="30"/>
      <ellipse cx="110" cy="168" rx="75" ry="20"/>
      <ellipse cx="110" cy="168" rx="43" ry="9" fill="currentColor"/>
      <path d="M72 17v40m23-53v29m49-12v29"/>
    </g>
    <g transform="rotate(18 110 97)">
      <circle cx="110" cy="97" r="46" fill="var(--color-bg)" stroke="currentColor" stroke-width="7"/>
      <text x="110" y="120" text-anchor="middle" font-size="67" font-family="Georgia, serif" fill="currentColor">£</text>
    </g>`,
  "builds/systematic-trading-strategy": `
    <path d="M36 19v145h166M72 19v145m36-145v145m36-145v145m36-145v145M36 55h166M36 91h166M36 127h166" stroke="currentColor" stroke-width="1.5" fill="none"/>
    <path d="M8 186l61-80 32 23 37-75 49 50 22-51" fill="none" stroke="currentColor" stroke-width="8"/>
    <g fill="var(--color-bg)" stroke="currentColor" stroke-width="6">
      <circle cx="69" cy="106" r="11"/><circle cx="101" cy="129" r="11"/>
      <circle cx="138" cy="54" r="11"/><circle cx="187" cy="104" r="11"/>
    </g>`,
  "startups/hedgd-limited": `
    <g stroke="currentColor" stroke-width="6" stroke-linejoin="round">
      <path d="M10 130l100-48 100 48-100 51z" fill="currentColor"/>
      <path d="M10 102l100-48 100 48-100 51z" fill="var(--color-bg)"/>
      <path d="M10 74l100-48 100 48-100 51z" fill="currentColor"/>
    </g>
    <path d="M70 70l45 26m-13-42 47 26m-54 2 30-16" stroke="var(--color-bg)" stroke-width="9"/>`,
  "ideas/api-of-you": `
    <g fill="currentColor">
      <circle cx="110" cy="76" r="36"/>
      <path d="M58 167q2-48 52-48t52 48z"/>
    </g>
    <path d="M54 64L8 109l46 45m112-90 46 45-46 45" stroke="currentColor" stroke-width="10" fill="none"/>`,
  "ideas/point-of-sale-betting-terminals": `
    <g transform="rotate(-9 110 110)" stroke="currentColor" stroke-width="7">
      <path d="M80 125h60v57H80zM57 182h106" fill="currentColor"/>
      <rect x="17" y="38" width="186" height="115" rx="9" fill="var(--color-bg)"/>
      <path d="M33 54h154v82H33z" fill="var(--color-accent)"/>
      <path d="M50 75h39m-39 20h59m-59 20h45m37-19 12 13 25-31"/>
    </g>`,
};

function featureHeader(id) {
  const art = illustrations[id];
  if (!art) return "";
  return `
        <svg class="feature-print" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
          <circle cx="110" cy="110" r="95" fill="var(--color-accent)"/>${art}
        </svg>`;
}

function featureIndex(html, newline) {
  const headings = [...html.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)];
  if (headings.length < 2) return html;
  const links = headings.map(([, id, label]) => `            <li><a href="#${id}">${label}</a></li>`);
  const index = [
    '      <nav class="feature-index" aria-label="On this page">',
    '        <p>On this page</p>',
    '        <ol>',
    ...links,
    '        </ol>',
    '      </nav>',
  ].join(newline);
  return html.replace('      <div class="editorial-detail__body">', marker => index + newline + marker);
}

export function renderProject(page, html, location) {
  if (!location) throw new Error(`${page.id} needs an entry in Journey`);
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  const { fragment, number, title } = location;
  html = html.replace(/      (<a class="back-link"[^\n]*<\/a>)/, (_, back) => [
    '      <nav class="project-path" aria-label="Project navigation">',
    `        ${back}`,
    `        <a href="${page.root}journey/#${fragment}">Journey · ${number}<span> / ${title}</span> →</a>`,
    '      </nav>',
  ].join(newline));
  if (page.rendering === "editorial") {
    html = html.replace('<header class="editorial-detail__hero">', marker =>
      marker + featureHeader(page.id).replaceAll("\n", newline));
    html = featureIndex(html, newline);
  } else if (Object.hasOwn(illustrations, page.id)) {
    html = html.replace(/\r?\n        <div class="project-icon project-icon--large".*?<\/div>/,
      () => featureHeader(page.id).replaceAll("\n", newline));
  }
  return html.replace(/(<figure\b[^>]*>\s*)(<img\b[^>]*?src="([^"]+)"[^>]*>)/g,
    (_, prefix, image, src) => `${prefix}<a class="plate-link" href="${src}">${image}</a>`);
}
