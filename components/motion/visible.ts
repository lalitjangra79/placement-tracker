export function visibleNodes<T extends HTMLElement>(selector: string) {
  return Array.from(document.querySelectorAll<T>(selector)).filter((node) => node.getClientRects().length > 0);
}

export function activeMain() {
  return visibleNodes<HTMLElement>("main[id='main']")[0] ?? null;
}
