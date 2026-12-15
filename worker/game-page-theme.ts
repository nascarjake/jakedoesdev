type ThemeMedia = { id: string; kind: "image" | "video"; caption: string };
const themeId = /^theme-(?:(?:hero|wordmark|avatar|logo)-[a-z0-9-]+|(?:clip|poster)-(?:wide|tall)-\d{2}-[a-z0-9-]+)$/i;

export function isThemeMedia(id: string) {
  return themeId.test(id);
}

/** Encode theme selections in existing ordered game media, without a schema or permissions change. */
export function getGamePageTheme<T extends ThemeMedia>(media: T[], urlFor: (row: T) => string) {
  const findImage = (role: string) => media.find(item => item.kind === "image" && isThemeMedia(item.id) && item.id.startsWith(`theme-${role}-`));
  const hero = findImage("hero");
  const wordmark = findImage("wordmark");
  const avatar = findImage("avatar");
  const logo = findImage("logo");
  const style = /^theme-hero-(serif|arcade|mono|sans)-([a-f0-9]{6})-([a-f0-9]{6})-/i.exec(hero?.id ?? "");
  const clips: { src: string; title: string; aspect: "wide" | "tall"; group: string; poster?: string }[] = [];
  const seen = new Set<string>();
  for (const item of media) {
    if (item.kind !== "video" || !isThemeMedia(item.id)) continue;
    const key = /^theme-clip-(wide|tall)-(\d{2})-/.exec(item.id);
    if (!key || seen.has(key[0])) continue;
    seen.add(key[0]);
    const [, aspect, group] = key;
    const poster = media.find(p => p.kind === "image" && isThemeMedia(p.id) && p.id.startsWith(`theme-poster-${aspect}-${group}-`));
    clips.push({ src: urlFor(item), title: item.caption || `Clip ${Number(group)}`, aspect: aspect as "wide" | "tall", group, ...(poster && { poster: urlFor(poster) }) });
    if (clips.length === 12) break;
  }
  if (!(hero || wordmark || avatar || logo || clips.length)) return undefined;
  return {
    ...(hero && { hero: urlFor(hero) }),
    ...(wordmark && { wordmark: urlFor(wordmark) }),
    ...(avatar && { avatar: urlFor(avatar) }),
    ...(logo && { logo: urlFor(logo) }),
    ...(style && { font: style[1].toLowerCase(), accent: `#${style[2]}`, background: `#${style[3]}` }),
    ...(clips.length && { clips }),
  };
}
