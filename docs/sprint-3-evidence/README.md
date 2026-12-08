# Sprint 3 evidence

Screenshots and results for the final report and presentation. All application data shown is fictional (for example "Northwind Labs" and "Bluefin Analytics"); no real companies are used.

Screenshots were captured on December 8, 2026 with Playwright Chromium at 2× resolution, with the app opened directly from disk (`file://`). The desktop window is 1440 px wide and the mobile window is 390 px wide. Animations were turned off ("reduce motion") while capturing, so nothing is caught mid-animation.

| File | Shows |
| --- | --- |
| `01-desktop-light.png` | Final app on desktop, light mode, 7 sample applications |
| `02-desktop-dark.png` | The same, in dark mode |
| `03-mobile-light.png`, `03-mobile-dark.png` | Mobile layout (390 px) in light and dark mode |
| `04a-add-form-filled.png` | Add workflow: the form filled in before adding |
| `04b-added-to-list.png` | Add workflow: the new application in the list and the dashboard updated (Total 8, Applied 4) |
| `05a-edit-mode.png` | Edit workflow: Edit mode, with the status being changed from Interviewing to Offer |
| `05b-edit-saved.png` | Edit workflow: after saving, the list and dashboard show the change (Interviewing 1, Offers 2) |
| `06-search-filter-sort.png` | Search "intern" + status "Applied" + sort "Company A–Z" together ("Showing 3 of 7"), while the dashboard still counts all 7 |
| `07-dashboard-statistics.png` | The "Your pipeline" dashboard on its own |
| `08-validation-error.png` | Required-field validation naming the missing fields |
| `09-before-after-desktop.png` | Before (end of Phase 2) and after (Phase 3 visual polish) side by side, with the same data |
| `09a-before-desktop.png`, `09b-after-desktop.png` | The two halves of the comparison at full size |
| `10a-tests-passing-summary.png` | `npm test`: 7 test files, 105 tests passing |
| `10b-tests-passing-full-list.png` | Every test name, all passing (`vitest run --reporter=verbose`) |
| `11-github-actions-success.png` | GitHub Actions CI run passing on the pull request |
| `regression-results.md` | The 63 automated browser checks and their results in Chromium and Firefox |

The terminal images (10a, 10b) show the real output of those commands, copied exactly and shown in a terminal-style frame.
