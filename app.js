const form = document.getElementById("application-form");
const formError = document.getElementById("form-error");
const list = document.getElementById("application-list");
const emptyMessage = document.getElementById("empty-message");
const formHeading = document.getElementById("form-heading");
const submitButton = document.getElementById("submit-button");
const cancelEditButton = document.getElementById("cancel-edit");
const searchInput = document.getElementById("search");
const statusFilter = document.getElementById("status-filter");
const sortSelect = document.getElementById("sort-by");
const resultCount = document.getElementById("result-count");
const noMatchesMessage = document.getElementById("no-matches-message");
const statTotal = document.getElementById("stat-total");
const statApplied = document.getElementById("stat-applied");
const statInterviewing = document.getElementById("stat-interviewing");
const statOffer = document.getElementById("stat-offer");
const statRejected = document.getElementById("stat-rejected");
const pipelineBar = document.getElementById("pipeline-bar");
const formPanel = document.getElementById("form-panel");
const themeToggle = document.getElementById("theme-toggle");

// Functions such as readApplications (storage.js), migrateApplications
// (applications.js), filterApplications (filters.js), sortApplications
// (sorting.js), countApplications (statistics.js), formatDate and statusTrack
// (presentation.js), and readTheme/writeTheme (theme.js) come from the
// scripts loaded before this one in index.html.

// Load saved applications and give any without a unique id one.
// The original data is backed up first so the migration can be undone.
const migration = migrateApplications(readApplications(localStorage), createId);
let applications = migration.applications;
if (migration.changed) {
  backupOriginalData(localStorage);
  saveApplications();
}

// id of the application being edited, or null when adding.
let editingId = null;

// id of the application just added or saved, highlighted once in the list.
let changedId = null;

function saveApplications() {
  writeApplications(localStorage, applications);
}

// Creates an element with a class and (optionally) text. textContent keeps
// user input from being interpreted as HTML.
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// A label read out by screen readers before a value, e.g. "Company: ".
function hiddenLabel(text) {
  return createElement("span", "visually-hidden", `${text}: `);
}

// The small applied → interviewing → offer track shown on each row.
function createTrack(status) {
  const { step, tone } = statusTrack(status);
  const track = createElement("span", "track");
  track.setAttribute("aria-hidden", "true");
  for (let i = 1; i <= 3; i += 1) {
    const node = createElement("span", "track-node");
    if (i <= step) node.classList.add("is-reached");
    track.appendChild(node);
  }
  track.dataset.tone = tone;
  return track;
}

// One row of the saved applications list. A field missing from damaged saved
// data is shown as a dash, never as "undefined".
function createApplicationItem(application) {
  const item = createElement("li", "application");
  item.dataset.tone = statusTrack(application.status).tone;
  if (application.id === changedId) item.classList.add("is-changed");

  const monogram = createElement("span", "monogram", companyInitial(application.company));
  monogram.setAttribute("aria-hidden", "true");

  const main = createElement("div", "application-main");
  const company = createElement("p", "application-company");
  company.append(hiddenLabel("Company"), application.company || "—");
  const position = createElement("p", "application-position");
  position.append(hiddenLabel("Position"), application.position || "—");
  main.append(company, position);

  const date = createElement("p", "application-date");
  const formatted = formatDate(application.dateApplied);
  date.append(hiddenLabel("Date applied"));
  if (formatted) {
    const time = createElement("time", "", formatted);
    time.dateTime = application.dateApplied;
    date.append(time);
  } else {
    // Show a damaged date as saved rather than hiding it.
    date.append(application.dateApplied || "—");
  }

  const status = createElement("p", "application-status");
  status.append(
    hiddenLabel("Status"),
    createTrack(application.status),
    createElement("span", "status-label", application.status || "No status")
  );

  const name = application.company || "this";
  const editButton = createElement("button", "button button-quiet", "Edit");
  editButton.type = "button";
  editButton.setAttribute("aria-label", `Edit ${name} application`);
  editButton.addEventListener("click", () => startEditing(application.id));

  const deleteButton = createElement("button", "button button-danger", "Delete");
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Delete ${name} application`);
  deleteButton.addEventListener("click", () => confirmAndDelete(application.id));

  const actions = createElement("div", "item-actions");
  actions.append(editButton, deleteButton);

  item.append(monogram, main, date, status, actions);
  return item;
}

// Shows the applications that match the current search and status filter,
// in the chosen sort order. `applications` (the saved data) is never changed
// here: filtering returns a new list, sorting reorders a copy of that list,
// and the result is only used for display.
function renderApplications() {
  const matchingApplications = filterApplications(applications, {
    query: searchInput.value,
    status: statusFilter.value,
  });
  const visibleApplications = sortApplications(matchingApplications, sortSelect.value);

  list.replaceChildren(...visibleApplications.map(createApplicationItem));
  // The highlight plays once; later renders (typing a search) don't repeat it.
  changedId = null;

  const hasApplications = applications.length > 0;
  emptyMessage.hidden = hasApplications;
  noMatchesMessage.hidden = !hasApplications || visibleApplications.length > 0;
  const noun = applications.length === 1 ? "application" : "applications";
  resultCount.textContent = hasApplications
    ? `Showing ${visibleApplications.length} of ${applications.length} ${noun}`
    : "";

  renderStatistics();
}

// Updates the summary counts. They are worked out from every saved
// application (`applications`), not the filtered and sorted list, so search,
// status filter, and sort never change them. renderApplications calls this,
// so the counts update on load and after every add, edit, and delete.
function renderStatistics() {
  const stats = countApplications(applications);
  statTotal.textContent = stats.total;
  statApplied.textContent = stats.byStatus.Applied;
  statInterviewing.textContent = stats.byStatus.Interviewing;
  statOffer.textContent = stats.byStatus.Offer;
  statRejected.textContent = stats.byStatus.Rejected;

  // Each segment's width is its share of the total.
  const shares = statusShares(stats);
  for (const segment of pipelineBar.children) {
    segment.style.flexGrow = shares[segment.dataset.status] ?? 0;
  }
}

// Fill the form with an existing application and switch to edit mode.
function startEditing(id) {
  const application = applications.find((a) => a.id === id);
  if (!application) return;
  editingId = id;
  // `?? ""` keeps a missing field blank instead of showing "undefined".
  form.elements.company.value = application.company ?? "";
  form.elements.position.value = application.position ?? "";
  form.elements.dateApplied.value = application.dateApplied ?? "";
  form.elements.status.value = application.status ?? "";
  formError.textContent = "";
  formHeading.textContent = "Edit job application";
  submitButton.textContent = "Save changes";
  cancelEditButton.hidden = false;
  formPanel.classList.add("is-editing");
  form.elements.company.focus();
}

// Clear the form and switch back to adding new applications.
function stopEditing() {
  editingId = null;
  form.reset();
  formError.textContent = "";
  formHeading.textContent = "Add a job application";
  submitButton.textContent = "Add application";
  cancelEditButton.hidden = true;
  formPanel.classList.remove("is-editing");
}

function confirmAndDelete(id) {
  const application = applications.find((a) => a.id === id);
  if (!application) return;
  const confirmed = confirm(
    `Delete the ${application.position} application at ${application.company}?`
  );
  if (!confirmed) return;

  applications = deleteApplication(applications, id);

  // Deleting the application that is open in the form ends edit mode.
  // Other edits are unaffected because ids don't shift like positions do.
  if (editingId === id) stopEditing();

  saveApplications();
  renderApplications();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const application = {
    company: form.elements.company.value.trim(),
    position: form.elements.position.value.trim(),
    dateApplied: form.elements.dateApplied.value,
    status: form.elements.status.value,
  };

  const missing = findMissingFields(application);
  if (missing.length > 0) {
    formError.textContent = `Please enter: ${missing.join(", ")}.`;
    return;
  }

  if (editingId === null) {
    applications = addApplication(applications, application, createId);
    changedId = applications[applications.length - 1].id;
  } else {
    // Replace the existing entry instead of adding a duplicate.
    applications = updateApplication(applications, editingId, application);
    changedId = editingId;
  }
  saveApplications();
  renderApplications();
  stopEditing();
});

cancelEditButton.addEventListener("click", stopEditing);

// Re-filter and re-sort the list as the user types or picks an option.
searchInput.addEventListener("input", renderApplications);
statusFilter.addEventListener("change", renderApplications);
sortSelect.addEventListener("change", renderApplications);

// The search, status, and sort controls have autocomplete="off" so browsers
// don't refill them on Back or reload. As a safety net, render again on
// `pageshow`, which fires after any refill the browser still does (Chrome
// refills controls after `load` without firing input/change events), so the
// list always matches the controls on screen.
window.addEventListener("pageshow", renderApplications);

// Light/dark toggle. index.html already applied the saved or system theme;
// the button switches it and remembers the choice under its own key.
function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
}

themeToggle.addEventListener("click", () => {
  const theme = toggleTheme(document.documentElement.dataset.theme);
  showTheme(theme);
  try {
    writeTheme(localStorage, theme);
  } catch {
    // Storage unavailable: the theme still changes for this visit.
  }
});

showTheme(
  document.documentElement.dataset.theme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
);

renderApplications();
