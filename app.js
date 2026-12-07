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

// Functions such as readApplications (storage.js), migrateApplications
// (applications.js), filterApplications (filters.js), sortApplications
// (sorting.js), and countApplications (statistics.js) come from the scripts
// loaded before this one in index.html.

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

function saveApplications() {
  writeApplications(localStorage, applications);
}

function addLine(item, label, value) {
  const line = document.createElement("p");
  // textContent keeps user input from being interpreted as HTML.
  // A field missing from damaged saved data is shown blank, not "undefined".
  line.textContent = `${label}: ${value ?? ""}`;
  item.appendChild(line);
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

  list.replaceChildren();
  for (const application of visibleApplications) {
    const item = document.createElement("li");
    addLine(item, "Company", application.company);
    addLine(item, "Position", application.position);
    addLine(item, "Date applied", application.dateApplied);
    addLine(item, "Status", application.status);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "secondary";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEditing(application.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => confirmAndDelete(application.id));

    const actions = document.createElement("div");
    actions.className = "item-actions";
    actions.append(editButton, deleteButton);
    item.appendChild(actions);

    list.appendChild(item);
  }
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
  } else {
    // Replace the existing entry instead of adding a duplicate.
    applications = updateApplication(applications, editingId, application);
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

renderApplications();
