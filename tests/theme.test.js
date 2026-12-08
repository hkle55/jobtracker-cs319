import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { THEME_KEY, readTheme, writeTheme, resolveTheme, toggleTheme } = require("../theme.js");
const { STORAGE_KEY } = require("../storage.js");

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

describe("theme storage", () => {
  it("uses its own key, separate from saved applications", () => {
    expect(THEME_KEY).not.toBe(STORAGE_KEY);
  });

  it("reads back a saved theme", () => {
    const storage = fakeStorage();
    writeTheme(storage, "dark");
    expect(readTheme(storage)).toBe("dark");
  });

  it("returns null when nothing or an unknown value is saved", () => {
    expect(readTheme(fakeStorage())).toBeNull();
    expect(readTheme(fakeStorage({ [THEME_KEY]: "purple" }))).toBeNull();
  });

  it("never writes an unknown theme", () => {
    const storage = fakeStorage();
    writeTheme(storage, "purple");
    expect(storage.data).toEqual({});
  });

  it("leaves saved applications untouched", () => {
    const saved = JSON.stringify([{ id: "1", company: "Acme" }]);
    const storage = fakeStorage({ [STORAGE_KEY]: saved });
    writeTheme(storage, "light");
    expect(storage.data[STORAGE_KEY]).toBe(saved);
  });
});

describe("resolveTheme", () => {
  it("uses the saved choice over the system setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the system setting when nothing is saved", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });
});

describe("toggleTheme", () => {
  it("switches between light and dark", () => {
    expect(toggleTheme("light")).toBe("dark");
    expect(toggleTheme("dark")).toBe("light");
    expect(toggleTheme(undefined)).toBe("dark");
  });
});
