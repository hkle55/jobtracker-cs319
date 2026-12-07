// Counts saved applications for the summary dashboard. Pure functions only:
// no DOM or localStorage code, and the applications passed in are never
// changed. Counts are always worked out from the saved list, never stored.

// The statuses offered in the form's Status dropdown (index.html).
const STATUSES = ["Applied", "Interviewing", "Offer", "Rejected"];

// Returns the total number of applications and how many have each status.
// An application with a missing or unrecognized status (for example from
// damaged saved data) counts toward the total but toward no status, so the
// status counts can add up to less than the total.
function countApplications(applications) {
  const byStatus = {};
  for (const status of STATUSES) byStatus[status] = 0;

  for (const application of applications) {
    // includes() only matches the real statuses, so a value such as
    // "constructor" can't reach a built-in property of byStatus.
    if (STATUSES.includes(application.status)) byStatus[application.status] += 1;
  }

  return { total: applications.length, byStatus };
}

// In the browser these are globals used by app.js.
// In Node (the Vitest tests) they are exported instead.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { STATUSES, countApplications };
}
