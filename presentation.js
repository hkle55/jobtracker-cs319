// How an application's fields are shown on screen. Pure functions only: no
// DOM or localStorage code, and the application passed in is never changed.

// isValidDate comes from sorting.js (a global in the browser).
const checkDate =
  typeof isValidDate === "function" ? isValidDate : require("./sorting.js").isValidDate;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Where each status sits on the applied → interviewing → offer track.
// Rejected stops the track; it has no step of its own.
const STATUS_STEPS = { Applied: 1, Interviewing: 2, Offer: 3 };

// "2026-11-27" → "Nov 27, 2026". Built from the text itself rather than
// Date, so the shown day never shifts with the time zone. Missing or invalid
// dates (from damaged saved data) return "" so nothing misleading is shown.
function formatDate(value) {
  if (!checkDate(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

// The letter shown in a row's monogram tile: the first letter or digit of
// the company name, upper case, or "?" when there is none.
function companyInitial(company) {
  const match = String(company ?? "").match(/[\p{L}\p{N}]/u);
  return match ? match[0].toLocaleUpperCase() : "?";
}

// How far along the track an application is (0–3), and its tone for colour.
// Unknown statuses (damaged data) get step 0 and the "unknown" tone.
function statusTrack(status) {
  if (status === "Rejected") return { step: 0, tone: "rejected" };
  if (Object.hasOwn(STATUS_STEPS, status)) {
    return { step: STATUS_STEPS[status], tone: status.toLowerCase() };
  }
  return { step: 0, tone: "unknown" };
}

// Share of the total for each status, as fractions that sum to at most 1.
// Used for the pipeline bar widths; an empty list gives all zeros.
function statusShares(stats) {
  const shares = {};
  for (const [status, count] of Object.entries(stats.byStatus)) {
    shares[status] = stats.total > 0 ? count / stats.total : 0;
  }
  return shares;
}

// In the browser these functions are globals used by app.js.
// In Node (the Vitest tests) they are exported instead.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { formatDate, companyInitial, statusTrack, statusShares };
}
