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
  return {
    url: `${origin}/assets/img/${isMp3 ? "builds/mp3-home-player-social.jpg" : "social-matt-canning.jpg"}`,
    alt: isMp3 ? "Original MP3 Home Player hardware and Matt Canning" : "Matt Canning — MTTCNNNG",
    width: 1200,
    height: 630,
    type: "image/jpeg",
  };
}
