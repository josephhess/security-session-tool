# Changelog

All notable project changes are documented here.

## [Unreleased]
### Added
- Date: 2026-04-06
- What: Captured the initial project baseline in `roadmap.md`.
- Details:
  - Established initial project structure with `index.html` and `README.md`.
  - Implemented AES-encrypted session save/load using CryptoJS CDN.
  - Adopted zero-trace in-memory session management (no browser persistence).
  - Preserved the original PDF-derived form reference text for early iteration.
- Why (Lesson Learned): Starting with a changelog-style working doc accelerated discovery and requirement shaping before architecture stabilized.

### Changed
- Date: 2026-04-06
- What: Refactored from a single-file implementation into a modular architecture.
- Details:
  - Moved form field definitions into a dedicated schema layer.
  - Moved JavaScript logic to `js/app.js`.
  - Moved stylesheet and print CSS to `css/style.css`.
  - Updated `index.html` to load external assets and initialize the form from the schema layer.
- Why (Lesson Learned): Separating schema, behavior, and styling makes iterative updates safer, improves maintainability, and creates a cleaner path for automated testing.

- Date: 2026-04-06
- What: Hardened schema loading to remove runtime fetch dependency.
- Details:
  - Added `js/schema.js` to ship schema data as a local script module.
  - Updated `js/app.js` to initialize from `window.APP_SCHEMA`.
  - Updated `index.html` to load `js/schema.js` before `js/app.js`.
  - Removed duplicate `schema.json` to avoid split schema sources.
- Why (Lesson Learned): Eliminating startup fetch for schema reduces runtime failure points and improves cross-environment reliability.

### Removed
- Date: 2026-04-06
- What: Retired `roadmap.md` after changelog consolidation.
- Details:
  - Migrated historical startup context from `roadmap.md` into this changelog.
  - Removed duplicated changelog/learning-log content outside `CHANGELOG.md`.
- Why (Lesson Learned): Keeping a single historical source avoids drift, contradictory instructions, and duplicated maintenance.
