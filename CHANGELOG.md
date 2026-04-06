# Changelog

All notable project changes are documented here.

## [Unreleased]
### Added
  - Established initial project structure with `index.html` and `README.md`.
  - Implemented AES-encrypted session save/load using CryptoJS CDN.
  - Adopted zero-trace in-memory session management (no browser persistence).
  - Preserved the original PDF-derived form reference text for early iteration.
### Added
- Date: 2026-04-06
- What: Added browser-based unit tests for encryption and persistence.
- Details:
  - Created `tests/runner.html` with Mocha + Chai via CDN.
  - Added browser specs for encryption round-trip, wrong-password failure, schema mapping, and zero-trace verification.
  - Added small test hooks in `js/app.js` so the suite can await initialization and exercise real app helpers.
- Why (Lesson Learned): Browser-native tests validate the real delivery model on static hosting and surface runtime integration issues earlier.

### Changed
  - Moved form field definitions into a dedicated schema layer.
  - Moved JavaScript logic to `js/app.js`.
  - Moved stylesheet and print CSS to `css/style.css`.
  - Updated `index.html` to load external assets and initialize the form from the schema layer.

  - Added `js/schema.js` to ship schema data as a local script module.
  - Updated `js/app.js` to initialize from `window.APP_SCHEMA`.
  - Updated `index.html` to load `js/schema.js` before `js/app.js`.
  - Removed duplicate `schema.json` to avoid split schema sources.

### Removed
  - Migrated historical startup context from `roadmap.md` into this changelog.
  - Removed duplicated changelog/learning-log content outside `CHANGELOG.md`.
