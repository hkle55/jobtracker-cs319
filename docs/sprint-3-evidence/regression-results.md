# Final regression results (Sprint 3)

Automated with Playwright against `index.html` opened directly from disk (`file://`), on branch `feature/sprint-3-ci` (app code identical to `main` at 41d2a81). Each line is one check; the script stops nothing on failure, so every check runs.

Browsers: Playwright Chromium (build 1243) and Playwright Firefox (build 1543), headless, on Linux. Real Google Chrome, Safari, Edge, and physical phones were **not** tested.

## Chromium

```
PASS  empty: all stats zero
PASS  empty: empty message visible
PASS  validation: all four fields named
PASS  validation: only missing fields named
PASS  validation: whitespace-only company rejected
PASS  validation: nothing saved
PASS  add: stats 5/2/1/1/1
PASS  add: newest first by default
PASS  add: form reset after add
PASS  ids: unique and non-empty
PASS  edit: form filled, heading changed
PASS  edit: company field focused
PASS  edit: stats move Interviewing->Offer
PASS  edit: same id kept, no duplicate
PASS  edit cancel: nothing changed, back to Add mode
PASS  delete cancel: kept
PASS  delete confirm: removed, stats updated
PASS  delete: storage updated
PASS  search: case-insensitive, matches position
PASS  search: stats unchanged
PASS  search: result count
PASS  filter: Applied only
PASS  sort: oldest first
PASS  sort: company A-Z
PASS  combined: search+filter+sort
PASS  combined: no-matches message
PASS  stats independent of filters
PASS  filters never change saved order
PASS  edit from filtered view hits right id
PASS  reload: data persists
PASS  reload: controls reset
PASS  reload: ids persistent
PASS  back: controls reset and list matches
PASS  reload mid-edit: form cleared, Add mode
PASS  migration: ids added, fields kept
PASS  migration: backup equals original
PASS  migration: ids stable across reloads
PASS  migration: existing backup never overwritten
PASS  malformed: valid records load
PASS  malformed: no undefined shown
PASS  malformed: no errors
PASS  malformed: invalid JSON -> empty, no crash
PASS  keyboard: first Tab = skip link
PASS  keyboard: skip link moves focus to list
PASS  keyboard: Enter submits form
PASS  keyboard: Edit via Enter, focus to company
PASS  keyboard: visible focus indicator
PASS  a11y: every control has a name
PASS  theme: follows system light
PASS  theme: toggle switches to dark
PASS  theme: saved under own key
PASS  theme: persists after reload
PASS  theme: app data untouched
PASS  theme: follows system dark by default
PASS  theme: saved choice beats system
PASS  desktop 1280: no overflow, two columns
PASS  mobile 375: no overflow, stacked
PASS  mobile 320: no overflow
PASS  reduced motion: animations/transitions <= 1ms
PASS  normal motion: animations present (control)
PASS  offline: works and persists with network off
PASS  offline: no network requests at all
PASS  console: no errors in any check

chromium: 63/63 checks passed
```

## Firefox

```
PASS  empty: all stats zero
PASS  empty: empty message visible
PASS  validation: all four fields named
PASS  validation: only missing fields named
PASS  validation: whitespace-only company rejected
PASS  validation: nothing saved
PASS  add: stats 5/2/1/1/1
PASS  add: newest first by default
PASS  add: form reset after add
PASS  ids: unique and non-empty
PASS  edit: form filled, heading changed
PASS  edit: company field focused
PASS  edit: stats move Interviewing->Offer
PASS  edit: same id kept, no duplicate
PASS  edit cancel: nothing changed, back to Add mode
PASS  delete cancel: kept
PASS  delete confirm: removed, stats updated
PASS  delete: storage updated
PASS  search: case-insensitive, matches position
PASS  search: stats unchanged
PASS  search: result count
PASS  filter: Applied only
PASS  sort: oldest first
PASS  sort: company A-Z
PASS  combined: search+filter+sort
PASS  combined: no-matches message
PASS  stats independent of filters
PASS  filters never change saved order
PASS  edit from filtered view hits right id
PASS  reload: data persists
PASS  reload: controls reset
PASS  reload: ids persistent
PASS  back: controls reset and list matches
PASS  reload mid-edit: form cleared, Add mode
PASS  migration: ids added, fields kept
PASS  migration: backup equals original
PASS  migration: ids stable across reloads
PASS  migration: existing backup never overwritten
PASS  malformed: valid records load
PASS  malformed: no undefined shown
PASS  malformed: no errors
PASS  malformed: invalid JSON -> empty, no crash
PASS  keyboard: first Tab = skip link
PASS  keyboard: skip link moves focus to list
PASS  keyboard: Enter submits form
PASS  keyboard: Edit via Enter, focus to company
PASS  keyboard: visible focus indicator
PASS  a11y: every control has a name
PASS  theme: follows system light
PASS  theme: toggle switches to dark
PASS  theme: saved under own key
PASS  theme: persists after reload
PASS  theme: app data untouched
PASS  theme: follows system dark by default
PASS  theme: saved choice beats system
PASS  desktop 1280: no overflow, two columns
PASS  mobile 375: no overflow, stacked
PASS  mobile 320: no overflow
PASS  reduced motion: animations/transitions <= 1ms
PASS  normal motion: animations present (control)
PASS  offline: works and persists with network off
PASS  offline: no network requests at all
PASS  console: no errors in any check

firefox: 63/63 checks passed
```
