# JobTracker

[![CI](https://github.com/hkle55/jobtracker-cs319/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hkle55/jobtracker-cs319/actions/workflows/ci.yml)

A simple job application tracker for CS319. Sprint 1 lets you add a job application, view saved applications, and keep them after refreshing or reopening the page. Saved applications can also be edited and deleted, and a summary at the top shows how many applications have each status.

Built with HTML, CSS, and vanilla JavaScript. Data is stored in the browser's `localStorage`. There is no framework, backend, database, or build step. Automated tests use [Vitest](https://vitest.dev/).

## Running the app

1. Clone the repository:

   ```
   git clone git@github.com:hkle55/jobtracker-cs319.git
   cd jobtracker-cs319
   ```

2. Open `index.html` in a web browser, for example by double-clicking it. No installation or server is needed to use the app.

Tested in Google Chrome on macOS. Reloading, Back navigation, and damaged saved data were also checked in Chromium and Firefox using browser automation (Playwright).

## Running the tests

The tests need [Node.js](https://nodejs.org/) 22.12 or newer (check with `node -v`).

1. Install the test tools (one time, from the project folder):

   ```
   npm install
   ```

2. Run the tests:

   ```
   npm test
   ```

   `npm run test:watch` reruns the tests whenever a file changes.

Tests live in `tests/`. They cover validation, ID creation, migration of saved data, adding, editing, and deleting by ID, reading, writing, and backing up `localStorage` (using a fake storage object, since Node has no `localStorage`), skipping damaged saved entries (such as `null`) while keeping valid ones, search and status filtering, sorting by date or company (including ties, missing or invalid dates, and sorting filtered results), and the summary counts (empty lists, shared and mixed statuses, missing or unrecognized statuses, and counts after adding, editing, and deleting). A test also checks that the summary's statuses match the form's Status dropdown. Filtering, sorting, and counting tests also check that the saved list is never modified and that Edit and Delete still reach the right application by ID.

## Continuous integration

GitHub Actions runs the tests automatically ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) on every push to `main` and every pull request into `main`. The job runs on Ubuntu with Node.js 22 (LTS), installs the exact test tools from `package-lock.json` with `npm ci`, and runs `npm test`. If any test fails, the run fails and the pull request shows a red ✗; if all pass, it shows a green ✓. The badge at the top of this README shows the result of the latest run on `main`.

There is no build or deploy step, because the app is plain HTML, CSS, and JavaScript. The workflow only has read access to the repository and uses no secrets.

## Using the app

1. Fill in company name, position, date applied, and status.
2. Select **Add application**. The application appears under **Saved applications**, to the right of the form on wider screens and below it on small screens.
3. To change an application, select **Edit** next to it. Its details load into the form. Make your changes and select **Save changes**, or select **Cancel edit** to discard them.
4. To remove an application, select **Delete** next to it and confirm.
5. To find applications, type in **Search** above the list. It matches the company name or position, ignores upper and lower case, and matches part of a word (for example, `acme` finds "Acme Labs").
6. To show only one status, choose it from the **Status** dropdown above the list. Choose **All statuses** to show every status.
7. To change the order of the list, choose an option from the **Sort by** dropdown:
   - **Newest first** (default): most recent date applied at the top.
   - **Oldest first**: earliest date applied at the top.
   - **Company A–Z**: alphabetical by company name, ignoring upper and lower case.

8. **Your pipeline** at the top of the page shows the total number of saved applications and how many are Applied, Interviewing, Offers, and Rejected, with a bar showing each status's share of the total. It updates as soon as you add, edit, or delete an application, including when you change an application's status.

The summary always counts every saved application. Search, the status filter, and sorting change only the list, never the summary. An application whose saved status is missing or not one of the four statuses (only possible with damaged saved data) counts toward Total but no status, so the status counts can add up to less than Total. The counts are worked out from the saved applications each time; they are not stored separately.

Search, status, and sorting work together: the list first keeps only applications that match both the search and the status, then shows those matches in the chosen order. A "Showing X of Y" line tells you how many match. The list updates as soon as you type or change a dropdown.

Searching, filtering, and sorting only change what is displayed. Saved applications are never changed, removed, or reordered by them: they stay in `localStorage` in the order they were added. Edit and Delete find applications by ID, so they work the same in any displayed order.

Applications with the same date (or the same company name, when sorting by company) stay in the order they were added. Applications with a missing or invalid date are listed last when sorting by date.

If a field is blank, the form shows an error naming the missing fields and does not add or save the application.

9. To switch between light and dark mode, select the moon or sun button at the top right. The first time you open the app it follows your system setting; after you choose, your choice is remembered (under its own `jobtracker.theme` key, separate from your applications).

## Visual design

Sprint 3 Phase 3 gave JobTracker its own look without changing what the app does. Screenshots of the final app, including a before-and-after comparison, are in [`docs/sprint-3-evidence`](docs/sprint-3-evidence) (all with fictional sample data).

- **The stage track.** One idea carries the identity: an application moves along a track from Applied to Interviewing to Offer. The track is the logo, the pipeline bar on the dashboard, and the small three-node track on every row (filled up to the current stage; a dashed, hollow track for Rejected). Everything else is kept quiet so the track reads.
- **Colour.** Cool sage paper with pine-green ink and a deep green action colour in light mode; deep pine with a mint action colour in dark mode. Each status has its own colour, used only for marks (dots, segments, tracks, monograms), never as the only way a status is shown: the status is always written next to it.
- **Type.** System fonts only, so the app works offline and loads instantly. The rounded system face (SF Pro Rounded on Apple devices) is used for the wordmark and the large numbers; numbers use tabular figures so they line up.
- **Motion.** One entrance on load (the panels rise in and the pipeline bar draws from the left), a mint flash on a row you just added or saved, the bar resizing after any change, and small hover and press responses on buttons. Turning on "Reduce motion" in your system settings stops all of it.
- **Accessibility.** Text meets WCAG AA contrast in both themes (4.5:1, with field and button borders at 3:1), every control shows a visible focus ring for keyboard users, a "Skip to saved applications" link is the first thing Tab reaches, Edit and Delete buttons name the company they act on for screen readers, and touch screens get 44px buttons.

## Saved data and IDs

Each application is saved with a unique `id`, which Edit and Delete use to find it.

Applications saved before IDs were added (Sprint 1) are upgraded automatically the first time the page loads: each gets an `id`, and all other fields stay the same. Before upgrading, the app copies the original data, exactly as it was, to the `jobtracker.applications.backup` key in `localStorage`. That backup is written once and never overwritten.

If the saved list contains entries that are not applications (for example `null`, a number, or a piece of text, which can happen if the data is edited by hand or damaged), the app skips them and loads every valid application. Applications with missing fields are kept and their missing fields are shown as a dash (an invalid date is shown exactly as saved). Loading never rewrites the saved data just to remove damaged entries; they are dropped the next time the list is saved (after adding, editing, or deleting). Skipping them never replaces the migration backup.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure; loads the scripts in order |
| `style.css` | Visual design: colour tokens for light and dark mode, layout, components, and motion |
| `applications.js` | Data rules: validation, ID creation, migration, add/update/delete. No DOM or storage code |
| `storage.js` | Reading, writing, and backing up saved applications |
| `filters.js` | Search and status filtering: decides which applications are shown, without changing them |
| `sorting.js` | Sorting: decides the order applications are shown in, by sorting a copy |
| `statistics.js` | Summary counts: counts saved applications in total and by status, without changing them |
| `presentation.js` | How fields are shown: date formatting, the monogram letter, each status's place on the track, and each status's share of the pipeline bar. No DOM code |
| `theme.js` | Light/dark preference: reads and saves the choice under its own key and resolves it against the system setting |
| `app.js` | DOM and event handling: renders the summary and the list and connects the form, buttons, and theme toggle to the functions above |
| `tests/` | Vitest tests for `applications.js`, `storage.js`, `filters.js`, `sorting.js`, `statistics.js`, `presentation.js`, and `theme.js` |

`applications.js`, `storage.js`, `filters.js`, `sorting.js`, `statistics.js`, `presentation.js`, and `theme.js` are plain browser scripts rather than ES modules, so the app still opens by double-clicking `index.html` (browsers block ES modules on `file://` pages). When Node loads them for the tests, they export their functions through `module.exports`.

## Design principles (SOLID)

- **Single Responsibility Principle.** Each script has one reason to change: `storage.js` only changes if how data is saved changes, `applications.js` only if the rules for applications change, `filters.js` only if the rules for which applications are shown change, `sorting.js` only if the rules for their order change, `statistics.js` only if the rules for the summary counts change, `presentation.js` only if how a field is displayed changes, `theme.js` only if how the theme choice is stored changes, and `app.js` only if the page changes. `app.js` combines them in `renderApplications`: filter, then sort, then display, then update the summary from the full saved list. Before Sprint 2, `app.js` did all of this.
- **Dependency Inversion Principle.** The data and storage functions do not reach for browser features directly; they receive them as arguments. `readApplications(storage)` and the other storage functions accept any object with `getItem` and `setItem`, and `migrateApplications(records, generateId)` and `addApplication` accept the function that makes IDs. `readTheme(storage)` and `writeTheme(storage, theme)` work the same way. The page passes in the real `localStorage` and `createId`; the tests pass a fake storage and a predictable ID generator.

## Known limitations

- Applications are stored only in the browser profile where they were added. They do not appear in other browsers, other profiles, or other devices.
- Clearing the browser's site data deletes saved applications. Private or incognito windows may not keep them after closing.
- Saving requires `localStorage`. If the browser blocks it or storage is full, applications cannot be saved and the app does not show a message about it.
- Opening the app from a different folder or address may show an empty list, depending on the browser, because browsers can store data separately by location.
- Deleted applications cannot be recovered. (The migration backup only holds the data from before IDs were added.)
- Validation only checks that all fields are filled in. Future dates and duplicate applications are accepted.
- The search text, status filter, and sort choice are not saved. Reloading the page, or returning to it with the browser's Back button, resets them (sorting goes back to Newest first), and the list always shows every application again. Text typed into the form but not yet added or saved is also cleared, so an unfinished edit is discarded rather than reappearing as a new application. Because of this, the browser does not suggest previously typed values in these fields.
