// Light/dark theme preference. Pure functions plus storage helpers that take
// any object with getItem/setItem (the browser passes localStorage, tests pass
// a fake). The theme is saved under its own key, so application data is
// never read or changed here.

const THEME_KEY = "jobtracker.theme";
const THEMES = ["light", "dark"];

// Returns the saved theme, or null when none (or an unknown value) is saved.
function readTheme(storage) {
  const saved = storage.getItem(THEME_KEY);
  return THEMES.includes(saved) ? saved : null;
}

function writeTheme(storage, theme) {
  if (THEMES.includes(theme)) storage.setItem(THEME_KEY, theme);
}

// A saved choice wins; with none, follow the system setting.
function resolveTheme(savedTheme, systemPrefersDark) {
  if (THEMES.includes(savedTheme)) return savedTheme;
  return systemPrefersDark ? "dark" : "light";
}

function toggleTheme(theme) {
  return theme === "dark" ? "light" : "dark";
}

// In the browser these are globals used by index.html and app.js.
// In Node (the Vitest tests) they are exported instead.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { THEME_KEY, readTheme, writeTheme, resolveTheme, toggleTheme };
}
