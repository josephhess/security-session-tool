# Security Session Tool

Client-side security session tool for capturing recovery details, exporting encrypted session files, reloading encrypted sessions, and printing hard copies.

## Stack

- `index.html` (app shell)
- `js/schema.js` (form schema source)
- `js/app.js` (UI + logic)
- `css/style.css` (custom styles + print rules)
- Tailwind CSS via CDN
- CryptoJS via CDN
- No npm, no node_modules, no backend

## Security Model

- Runtime data is in-memory only.
- The app does not use `localStorage`, `sessionStorage`, IndexedDB, or cookies.
- Persistent storage occurs only when you manually choose `Save Encrypted Session`.
- Exports are AES-encrypted JSON files using a password you provide at save time.

## How It Builds Fields

- The form schema is loaded from `window.APP_SCHEMA` in `js/schema.js`.
- `js/app.js` dynamically renders groups, sections, fields, and table rows from that schema.
- Inputs are rendered with `autocomplete="off"`.

## Usage

1. Open `index.html` in your browser.
2. Fill fields in the generated sections.
3. Click `Save Encrypted Session` to download an encrypted `.json` file.
4. Click `Load Session` to upload and decrypt a previously saved file.
5. Click `Print to Hard Copy` to print a clean labeled output view.
6. Click `Clear In-Memory Session` to wipe current form values.

## Print Behavior

- Print mode hides interactive app UI.
- Print mode shows a white-background, clean labeled list of captured values.
- Only filled values are printed.

## Manual Verification Checklist

1. Confirm fields render across Tier 1, Tier 2, and Tier 3 from roadmap source text.
2. Inspect DOM to confirm all inputs/textareas have `autocomplete="off"`.
3. Confirm no browser storage entries are created during normal use.
4. Save an encrypted session and verify exported JSON has ciphertext, not plaintext values.
5. Load with correct password and verify repopulation.
6. Load with wrong password and verify graceful error handling.
7. Open print preview and verify only the clean labeled data layout is shown.
8. Test responsive behavior at mobile and tablet widths.

## Browser-Based Tests

- Entry point: `tests/runner.html`
- Framework: Mocha + Chai via CDN
- Coverage:
	- encryption round-trip
	- wrong-password failure handling
	- schema mapping against `js/schema.js`
	- zero-trace verification for `localStorage`
