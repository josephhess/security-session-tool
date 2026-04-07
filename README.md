# Personal Security Recovery Kit

A professional, client-side security tool for capturing recovery details, exporting encrypted session files, and printing hard copies. Designed for high privacy and reliability.

## Stack

- `index.html` (Application shell)
- `js/schema.js` (Form structure and field definitions)
- `js/app.js` (Business logic, encryption, and UI)
- `css/style.css` (Print-optimized styles)
- Tailwind CSS (Via CDN)
- CryptoJS (Via CDN)
- **Zero-Dependency:** No npm, no node_modules, no backend.

## Security & Persistence Model

- **Secure Local Persistence:** Work-in-progress is automatically encrypted and stored in `localStorage`. This prevents data loss from accidental refreshes or browser closure.
- **Zero-Knowledge Encryption:** Data is AES-encrypted using a password provided by the user. The password is never stored and exists only in-memory while the tool is unlocked.
- **Encrypted Exports:** Users can save their progress to an AES-encrypted JSON file. These files are self-contained and can be reloaded later with the same password.
- **Automated Metadata:** `Date Created` and `Last Updated` timestamps are handled automatically to ensure an accurate audit trail for the physical document.

## Professional Features

- **Unlock UI:** A dedicated on-page interface for starting new sessions or resuming existing drafts, replacing generic browser prompts.
- **Responsive Design:** Optimized for both desktop and tablet use during client sessions.
- **Print Optimization:** Generates a clean, labeled, white-background printout of only the captured data.

## Usage

1. **Start Session:** Enter a password to begin. This password is required to unlock your data.
2. **Fill Details:** Work through the Tier 1, 2, and 3 sections to capture recovery keys, backup codes, and account inventories.
3. **Save/Load:** Export your progress to a secure file. Use 'Load Session' to resume work from a previously exported file.
4. **Print:** Generate a hard copy for physical storage. 
5. **Clear Data:** Use 'Clear In-Memory Session' to wipe the local encrypted draft and restart.

## Verification Checklist

1. **Inspect Storage:** Confirm that `localStorage` contains only encrypted ciphertext and salt.
2. **Persistence Test:** Refresh the page or close the tab; verify that the "Unlock" screen appears and requires the password to resume.
3. **Decryption Test:** Verify that an incorrect password fails to unlock the draft or a loaded file.
4. **Print Preview:** Confirm that the print view hides all interactive UI elements and shows a clean, labeled list of data.
