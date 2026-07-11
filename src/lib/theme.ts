// Light/dark theme, persisted. Every component reads CSS variables, so flipping
// the root data-theme reskins the whole app (see styles.css).
export type Theme = "dark" | "light";

const KEY = "apiary-theme";

export function getTheme(): Theme {
  return (localStorage.getItem(KEY) as Theme) === "light" ? "light" : "dark";
}

export function applyTheme(t: Theme): void {
  document.documentElement.dataset.theme = t;
  localStorage.setItem(KEY, t);
}

export function initTheme(): void {
  applyTheme(getTheme());
}
