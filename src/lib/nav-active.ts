export function isActivePath(pathname: string, url: string): boolean {
  return pathname === url || pathname.startsWith(`${url}/`);
}

/** The entry to highlight: the most specific match, so a list isn't lit along with a screen nested under it. */
export function findActiveItem<T extends { url: string }>(pathname: string, items: readonly T[]): T | undefined {
  return items
    .filter((item) => isActivePath(pathname, item.url))
    .reduce<T | undefined>((best, item) => (best && best.url.length >= item.url.length ? best : item), undefined);
}
