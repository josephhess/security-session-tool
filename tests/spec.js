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
  });

  describe('Zero-trace verification', () => {
    it('keeps localStorage empty after save', () => {
      const originalPrompt = window.prompt;
      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      const originalClick = HTMLAnchorElement.prototype.click;

      try {
        window.prompt = () => 'test-pass';
        URL.createObjectURL = () => 'blob:test';
        URL.revokeObjectURL = () => {};
        HTMLAnchorElement.prototype.click = () => {};

        window.__SESSION_TOOL__.saveEncryptedSession();

        expect(localStorage.length).to.equal(0);
      } finally {
        window.prompt = originalPrompt;
        URL.createObjectURL = originalCreateObjectURL;
        URL.revokeObjectURL = originalRevokeObjectURL;
        HTMLAnchorElement.prototype.click = originalClick;
      }
    });
  });
});
