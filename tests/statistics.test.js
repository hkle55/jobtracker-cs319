import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { STATUSES, countApplications } = require("../statistics.js");
const { addApplication, updateApplication, deleteApplication } = require("../applications.js");

function app(id, status) {
  return { id, company: `Company ${id}`, position: "Intern", dateApplied: "2026-10-01", status };
}

// Counts with every status at zero, overridden by `counts`.
function expected(total, counts = {}) {
  return { total, byStatus: { Applied: 0, Interviewing: 0, Offer: 0, Rejected: 0, ...counts } };
}

describe("STATUSES", () => {
  it("matches the options in the form's Status dropdown", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const select = html.match(/<select id="status"[^>]*>([\s\S]*?)<\/select>/)[1];
    const options = [...select.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
    expect(STATUSES).toEqual(options);
  });
});

describe("countApplications", () => {
  it("returns zero for everything when there are no applications", () => {
    expect(countApplications([])).toEqual(expected(0));
  });

  it("counts a single application", () => {
    expect(countApplications([app("a", "Interviewing")])).toEqual(
      expected(1, { Interviewing: 1 })
    );
  });

  it("counts mixed statuses", () => {
    const list = [app("a", "Applied"), app("b", "Interviewing"), app("c", "Offer"), app("d", "Rejected")];
    expect(countApplications(list)).toEqual(
      expected(4, { Applied: 1, Interviewing: 1, Offer: 1, Rejected: 1 })
    );
  });

  it("adds up applications that share a status", () => {
    const list = [app("a", "Applied"), app("b", "Applied"), app("c", "Applied"), app("d", "Offer")];
    expect(countApplications(list)).toEqual(expected(4, { Applied: 3, Offer: 1 }));
  });

  it("counts missing or unrecognized statuses in the total only", () => {
    const list = [
      app("a", "Applied"),
      app("b", undefined),
      app("c", ""),
      app("d", "applied"), // wrong case is not a real status
      app("e", "Ghosted"),
      app("f", "constructor"), // must not touch built-in object properties
      { id: "g" },
    ];
    expect(countApplications(list)).toEqual(expected(7, { Applied: 1 }));
  });

  it("does not change the applications it was given", () => {
    const list = [app("a", "Applied"), app("b", "Offer")];
    const copy = structuredClone(list);
    countApplications(list);
    expect(list).toEqual(copy);
  });
});

// The page recounts after every add, edit, and delete, using the functions
// from applications.js. These tests follow the same steps.
describe("countApplications after changes to the list", () => {
  const ids = () => {
    let next = 1;
    return () => `id-${next++}`;
  };

  it("goes up when an application is added", () => {
    const list = addApplication([app("a", "Applied")], app(undefined, "Offer"), ids());
    expect(countApplications(list)).toEqual(expected(2, { Applied: 1, Offer: 1 }));
  });

  it("moves a count when an application's status is edited", () => {
    const list = updateApplication([app("a", "Applied"), app("b", "Applied")], "a", {
      status: "Interviewing",
    });
    expect(countApplications(list)).toEqual(expected(2, { Applied: 1, Interviewing: 1 }));
  });

  it("stays the same when an edit doesn't change the status", () => {
    const list = updateApplication([app("a", "Offer")], "a", { company: "Renamed" });
    expect(countApplications(list)).toEqual(expected(1, { Offer: 1 }));
  });

  it("goes down when an application is deleted", () => {
    const list = deleteApplication([app("a", "Applied"), app("b", "Rejected")], "b");
    expect(countApplications(list)).toEqual(expected(1, { Applied: 1 }));
  });

  it("returns to zero when the last application is deleted", () => {
    expect(countApplications(deleteApplication([app("a", "Offer")], "a"))).toEqual(expected(0));
  });
});
