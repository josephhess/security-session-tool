function waitForAppReady() {
  return window.sessionToolReady || Promise.resolve();
}

function flattenSchema() {
  return window.APP_SCHEMA.groups.flatMap((group) => group.sections);
}

function expectedFieldIds() {
  return window.APP_SCHEMA.groups.flatMap((group) =>
    group.sections.flatMap((section) => section.fields.map((field) => field.id))
  );
}

function expectedTableIds() {
  return flattenSchema().filter((section) => section.table).map((section) => section.table.id);
}

describe('Security Session Tool', () => {
  before(async () => {
    await waitForAppReady();
  });

  beforeEach(() => {
    localStorage.clear();
    const state = window.__SESSION_TOOL__.state;
    state.values = {};
    state.tableRows = {};
    window.__SESSION_TOOL__.ensureDefaults();
    window.__SESSION_TOOL__.renderForm();
  });

  describe('Encryption round-trip', () => {
    it('encrypts and decrypts back to the original JSON string', () => {
      const payload = window.__SESSION_TOOL__.exportPayload();
      const plaintext = JSON.stringify(payload);
      const password = 'Password A';
      const bundle = window.__SESSION_TOOL__.createEncryptedSessionBundle(payload, password);

      expect(bundle.version).to.equal(2);
      expect(bundle.salt).to.be.a('string').with.length.greaterThan(0);
      expect(bundle.iv).to.be.a('string').with.length.greaterThan(0);
      expect(bundle.ciphertext).to.not.include(plaintext);

      const decrypted = window.__SESSION_TOOL__.decryptEncryptedSessionBundle(bundle, password);
      expect(JSON.stringify(decrypted)).to.equal(plaintext);
    });
  });

  describe('Decryption security', () => {
    it('fails cleanly with the wrong password and returns no partial data', () => {
      const payload = window.__SESSION_TOOL__.exportPayload();
      const bundle = window.__SESSION_TOOL__.createEncryptedSessionBundle(payload, 'Password A');
      const attempt = () => window.__SESSION_TOOL__.decryptEncryptedSessionBundle(bundle, 'Wrong Password');

      expect(attempt).to.throw('Decryption failed');
    });

    it('fails when required v2 fields are missing', () => {
      const payload = window.__SESSION_TOOL__.exportPayload();
      const bundle = window.__SESSION_TOOL__.createEncryptedSessionBundle(payload, 'Password A');
      delete bundle.salt;
      const attempt = () => window.__SESSION_TOOL__.decryptEncryptedSessionBundle(bundle, 'Password A');

      expect(attempt).to.throw('Missing ciphertext');
    });
  });

  describe('Password confirmation', () => {
    it('does not save and shows an error when passwords do not match', () => {
      let promptCount = 0;
      const originalPrompt = window.prompt;
      const originalCreateObjectURL = URL.createObjectURL;
      let downloadAttempted = false;

      try {
        window.prompt = () => promptCount++ === 0 ? 'Password A' : 'Password B';
        URL.createObjectURL = () => { downloadAttempted = true; return 'blob:test'; };

        window.__SESSION_TOOL__.saveEncryptedSession();

        expect(downloadAttempted).to.equal(false);
        const status = document.getElementById('status');
        expect(status.textContent).to.include('do not match');
      } finally {
        window.prompt = originalPrompt;
        URL.createObjectURL = originalCreateObjectURL;
      }
    });

    it('does not save when password confirmation is canceled', () => {
      let promptCount = 0;
      const originalPrompt = window.prompt;
      const originalCreateObjectURL = URL.createObjectURL;
      let downloadAttempted = false;

      try {
        window.prompt = () => promptCount++ === 0 ? 'Password A' : null;
        URL.createObjectURL = () => { downloadAttempted = true; return 'blob:test'; };

        window.__SESSION_TOOL__.saveEncryptedSession();

        expect(downloadAttempted).to.equal(false);
        const status = document.getElementById('status');
        expect(status.textContent).to.include('Save canceled');
      } finally {
        window.prompt = originalPrompt;
        URL.createObjectURL = originalCreateObjectURL;
      }
    });

    it('requires an initial password before save', () => {
      const originalPrompt = window.prompt;
      const originalCreateObjectURL = URL.createObjectURL;
      let downloadAttempted = false;

      try {
        window.prompt = () => '';
        URL.createObjectURL = () => { downloadAttempted = true; return 'blob:test'; };

        window.__SESSION_TOOL__.saveEncryptedSession();

        expect(downloadAttempted).to.equal(false);
        const status = document.getElementById('status');
        expect(status.textContent).to.include('Password is required');
      } finally {
        window.prompt = originalPrompt;
        URL.createObjectURL = originalCreateObjectURL;
      }
    });
  });

  describe('Schema mapping', () => {
    it('exports all expected schema field ids', () => {
      const payload = window.__SESSION_TOOL__.exportPayload();
      const payloadFieldIds = Object.keys(payload.values).sort();
      const schemaFieldIds = expectedFieldIds().sort();

      expect(payloadFieldIds).to.deep.equal(schemaFieldIds);
    });

    it('exports table row containers for every table section', () => {
      const payload = window.__SESSION_TOOL__.exportPayload();
      const tableIds = expectedTableIds().sort();
      const payloadTableIds = Object.keys(payload.tableRows).sort();

      expect(payloadTableIds).to.deep.equal(tableIds);
    });

    it('renders the created and updated fields as date selectors', () => {
      const created = document.getElementById('general-date-created');
      const updated = document.getElementById('general-last-updated');

      expect(created).to.exist;
      expect(updated).to.exist;
      expect(created.type).to.equal('date');
      expect(updated.type).to.equal('date');
    });

    it('prepopulates date fields with today\'s date', () => {
      const created = document.getElementById('general-date-created');
      const updated = document.getElementById('general-last-updated');
      const today = new Date();
      const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      expect(created.value).to.equal(todayISO);
      expect(updated.value).to.equal(todayISO);
    });

    it('respects pre-existing date values and does not override them', () => {
      const customDate = '2025-06-15';
      const state = window.__SESSION_TOOL__.state;
      state.values['general-date-created'] = customDate;
      window.__SESSION_TOOL__.ensureDefaults();

      expect(state.values['general-date-created']).to.equal(customDate);
    });

    it('opens date picker on click anywhere in date field', () => {
      const created = document.getElementById('general-date-created');
      let pickerShowCalled = false;
      const originalShowPicker = created.showPicker;
      
      created.showPicker = () => { pickerShowCalled = true; };
      created.click();
      
      expect(pickerShowCalled).to.be.true;
      created.showPicker = originalShowPicker;
    });
  });

  describe('Zero-trace verification', () => {
    it('keeps browser persistence stores empty after save', () => {
      const originalPrompt = window.prompt;
      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      const originalClick = HTMLAnchorElement.prototype.click;
      const initialCookie = document.cookie;

      try {
        window.prompt = () => 'test-pass';
        URL.createObjectURL = () => 'blob:test';
        URL.revokeObjectURL = () => {};
        HTMLAnchorElement.prototype.click = () => {};

        window.__SESSION_TOOL__.saveEncryptedSession();

        expect(localStorage.length).to.equal(0);
        expect(sessionStorage.length).to.equal(0);
        expect(document.cookie).to.equal(initialCookie);
      } finally {
        window.prompt = originalPrompt;
        URL.createObjectURL = originalCreateObjectURL;
        URL.revokeObjectURL = originalRevokeObjectURL;
        HTMLAnchorElement.prototype.click = originalClick;
      }
    });
  });
});
