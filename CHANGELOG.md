# Changelog

All notable project changes are documented here.

## [2.2.0] - 2026-04-07
### Added
- **Per-section Save buttons:** Each form section now has a "Save Progress" button that saves inline without scrolling. Displays "Create a file first" if no session is active, and "Saved ✓" on success.
- **Rebuilt schema:** Form reorganized into five focused sections — Primary Email, Password Manager, Device Access, Banking & Financial, Emergency Notes. Removed duplicate and low-value fields. Each section includes a Notes field.

### Changed
- **Init box redesign:** Session creation and file management moved into a single state-aware box at the top of the page. Form sections below are greyed out until a session is active, but always visible so users understand what they're filling in.
- **Banking table:** Removed login email column. Columns are now Institution, Customer service number, Username or account ID, Notes.
- **Print view:** Removed overly broad password field filter — password hints now correctly appear in the printed document.
- **Security model clarified:** Passwords are never stored. Salt is stored in the encrypted file. Decryption requires the password on every file open.

### Removed
- Platform account sections (Apple ID, Microsoft, Google) — consolidated into Primary Email where relevant.
- "Other Important Accounts" and "Other Platform Account" redundant sections.
- Session password fields from the main form schema — now handled exclusively in the init box.

## [2.0.0] - 2026-04-07
### Added
- **Secure Local Persistence:** Implemented AES-encrypted `localStorage` auto-saving. Work-in-progress now survives browser closure and reboots without compromising security.
- **Professional "Unlock" UI:** Created an on-page overlay for starting new sessions or resuming drafts, replacing generic `window.prompt` boxes. This provides a more consistent and trustworthy user experience for older clients.
- **Automated Audit Trail:** Automated the `Date Created` and `Last Updated` datetime fields. These are now read-only and updated automatically during auto-saves or file loads.
- **Improved Print View:** Enhanced the print layout to include automated metadata (Created/Updated/Printed times) and improved spacing for better readability on physical documents.

### Changed
- **Unified Security Model:** Updated the documentation and UI to reflect the "Secure Local Persistence" philosophy, moving away from the previous "Zero-Trace" mismatch.
- **Refactored `js/app.js`:** Reorganized global state management into a more structured, predictable flow.
- **Updated `js/schema.js`:** Removed manual date entry fields, simplifying the form and reducing user error.

### Fixed
- **File Update Issue:** Improved the save/load logic to ensure consistent filenames and clearer feedback when data is saved.
- **UI Inconsistencies:** Aligned the "Security notice" and `README.md` with the actual system behavior.

## [1.0.0] - Initial Release
### Added
- Established initial project structure with `index.html` and `README.md`.
- Implemented AES-encrypted session save/load using CryptoJS CDN.
- Adopted zero-trace in-memory session management (no browser persistence).
- Created browser-based unit tests for encryption and persistence.
- Moved form field definitions into a dedicated schema layer.
- Moved JavaScript logic to `js/app.js`.
- Moved stylesheet and print CSS to `css/style.css`.
