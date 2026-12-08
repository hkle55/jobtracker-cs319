import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { formatDate, companyInitial, statusTrack, statusShares } = require("../presentation.js");
const { countApplications } = require("../statistics.js");

describe("formatDate", () => {
  it("shows a saved YYYY-MM-DD date as month, day, year", () => {
    expect(formatDate("2026-11-27")).toBe("Nov 27, 2026");
    expect(formatDate("2026-01-05")).toBe("Jan 5, 2026");
  });

  it("returns an empty string for missing or invalid dates", () => {
    for (const value of [undefined, null, "", "27/11/2026", "2026-02-30", 20261127]) {
      expect(formatDate(value)).toBe("");
    }
  });
});

describe("companyInitial", () => {
  it("returns the first letter or digit, upper case", () => {
    expect(companyInitial("stripe")).toBe("S");
    expect(companyInitial("  3M")).toBe("3");
    expect(companyInitial("(élan)")).toBe("É");
  });

  it("returns ? when there is no letter or digit", () => {
    expect(companyInitial("")).toBe("?");
    expect(companyInitial(undefined)).toBe("?");
    expect(companyInitial("—")).toBe("?");
  });
});

describe("statusTrack", () => {
  it("places each status on the applied → interviewing → offer track", () => {
    expect(statusTrack("Applied")).toEqual({ step: 1, tone: "applied" });
    expect(statusTrack("Interviewing")).toEqual({ step: 2, tone: "interviewing" });
    expect(statusTrack("Offer")).toEqual({ step: 3, tone: "offer" });
  });

  it("stops the track for rejected applications", () => {
    expect(statusTrack("Rejected")).toEqual({ step: 0, tone: "rejected" });
  });

  it("treats missing or unknown statuses as unknown, including built-in names", () => {
    for (const status of [undefined, "", "applied", "Ghosted", "constructor", "toString"]) {
      expect(statusTrack(status)).toEqual({ step: 0, tone: "unknown" });
    }
  });
});

describe("statusShares", () => {
  it("gives each status its fraction of the total", () => {
    const stats = countApplications([
      { status: "Applied" },
      { status: "Applied" },
      { status: "Offer" },
      { status: "Rejected" },
    ]);
    expect(statusShares(stats)).toEqual({ Applied: 0.5, Interviewing: 0, Offer: 0.25, Rejected: 0.25 });
  });

  it("returns zeros for an empty list instead of dividing by zero", () => {
    expect(statusShares(countApplications([]))).toEqual({
      Applied: 0,
      Interviewing: 0,
      Offer: 0,
      Rejected: 0,
    });
  });

  it("leaves room for applications with an unknown status", () => {
    const shares = statusShares(countApplications([{ status: "Offer" }, { status: "?" }]));
    expect(shares.Offer).toBe(0.5);
  });
});
