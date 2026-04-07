const appState = {
  schema: null,
  values: {},
  tableRows: {},
  sessionKey: null,
  sessionSalt: null,
  fileHandle: null,
  sessionFilename: null,
  sessionStartDate: null
};

let autoSaveTimer = null;

function showStatus(message, kind) {
  const status = document.getElementById("status");
  status.className = "no-print mb-4 rounded-lg border p-3 text-sm";
  if (kind === "error") {
    status.classList.add("border-rose-300", "bg-rose-50", "text-rose-800");
  } else if (kind === "success") {
    status.classList.add("border-emerald-300", "bg-emerald-50", "text-emerald-800");
  } else {
    status.classList.add("border-slate-300", "bg-slate-50", "text-slate-700");
  }
  status.textContent = message;
  status.classList.remove("hidden");
}

function getTodaysDateISO() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function ensureDefaults() {
  appState.schema.groups.forEach((group) => {
    group.sections.forEach((section) => {
      section.fields.forEach((field) => {
        if (!(field.id in appState.values)) {
          if (field.type === "date") {
            appState.values[field.id] = getTodaysDateISO();
          } else {
            appState.values[field.id] = "";
          }
        }
      });
      if (section.table && !Array.isArray(appState.tableRows[section.table.id])) {
        appState.tableRows[section.table.id] = [{}, {}];
      }
    });
  });
}

function setFieldValue(fieldId, value) {
  appState.values[fieldId] = value;
  scheduleAutoSave();
}

function updateTableCell(tableId, rowIndex, colIndex, value) {
  const rows = appState.tableRows[tableId];
  if (!rows[rowIndex]) {
    rows[rowIndex] = {};
  }
  rows[rowIndex][colIndex] = value;
  scheduleAutoSave();
}

function addTableRow(tableId) {
  appState.tableRows[tableId].push({});
  renderForm();
  scheduleAutoSave();
}

function removeTableRow(tableId, index) {
  if (appState.tableRows[tableId].length <= 1) return;
  appState.tableRows[tableId].splice(index, 1);
  renderForm();
  scheduleAutoSave();
}

function renderField(field) {
  const wrapper = document.createElement("div");
  wrapper.id = field.id + "-wrapper";
  wrapper.className = "rounded-lg border border-slate-200 bg-white p-3";

  // Handle conditional visibility
  if (field.showIfFieldValue) {
    const depFieldValue = appState.values[field.showIfFieldValue.fieldId] || "";
    if (depFieldValue !== field.showIfFieldValue.value) {
      wrapper.style.display = "none";
    }
  }

  const label = document.createElement("label");
  label.className = "mb-1 block text-sm font-semibold text-slate-800";
  label.setAttribute("for", field.id);
  label.textContent = field.label;
  wrapper.appendChild(label);

  if (field.hint) {
    const hint = document.createElement("p");
    hint.className = "mb-2 text-xs text-slate-500";
    hint.textContent = field.hint;
    wrapper.appendChild(hint);
  }

  if (field.type === "select" && field.options) {
    const select = document.createElement("select");
    select.id = field.id;
    select.className = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200";

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Select an option...";
    select.appendChild(emptyOption);

    field.options.forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt;
      option.textContent = opt;
      select.appendChild(option);
    });

    // Set value AFTER options are added
    select.value = appState.values[field.id] || "";

    select.addEventListener("change", (event) => {
      setFieldValue(field.id, event.target.value);
      renderForm();
    });

    wrapper.appendChild(select);
  } else if (field.multiline) {
    const textarea = document.createElement("textarea");
    textarea.id = field.id;
    textarea.rows = 3;
    textarea.value = appState.values[field.id] || "";
    textarea.autocomplete = "off";
    textarea.className = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200";
    textarea.addEventListener("input", (event) => setFieldValue(field.id, event.target.value));
    wrapper.appendChild(textarea);
  } else {
    const input = document.createElement("input");
    input.id = field.id;
    input.type = field.type || "text";
    input.value = appState.values[field.id] || "";
    input.autocomplete = "off";
    input.className = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200";
    input.addEventListener("input", (event) => setFieldValue(field.id, event.target.value));
    if (field.type === "date") {
      input.addEventListener("click", () => input.showPicker());
    }
    wrapper.appendChild(input);
  }

  return wrapper;
}

function renderTable(section) {
  const tableId = section.table.id;
  const rows = appState.tableRows[tableId];
  const container = document.createElement("div");
  container.className = "rounded-lg border border-slate-200 bg-white p-3";

  const topBar = document.createElement("div");
  topBar.className = "mb-3 flex items-center justify-between gap-3";
  const label = document.createElement("p");
  label.className = "text-sm font-semibold";
  label.textContent = "Account rows";
  topBar.appendChild(label);

  const add = document.createElement("button");
  add.type = "button";
  add.className = "no-print rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700";
  add.textContent = "Add Row";
  add.addEventListener("click", () => addTableRow(tableId));
  topBar.appendChild(add);
  container.appendChild(topBar);

  rows.forEach((row, rowIndex) => {
    const rowWrap = document.createElement("div");
    rowWrap.className = "mb-3 rounded-lg border border-slate-200 p-3";

    const rowTitle = document.createElement("div");
    rowTitle.className = "mb-2 flex items-center justify-between";
    rowTitle.innerHTML = `<span class=\"text-xs font-semibold text-slate-600\">Row ${rowIndex + 1}</span>`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "no-print rounded-md border border-rose-300 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeTableRow(tableId, rowIndex));
    rowTitle.appendChild(remove);
    rowWrap.appendChild(rowTitle);

    const grid = document.createElement("div");
    grid.className = "grid gap-3 md:grid-cols-2";

    section.table.columns.forEach((column, colIndex) => {
      const colWrap = document.createElement("div");
      const colLabel = document.createElement("label");
      colLabel.className = "mb-1 block text-xs font-semibold text-slate-700";
      colLabel.textContent = column;
      colWrap.appendChild(colLabel);

      const input = document.createElement("input");
      input.type = "text";
      input.autocomplete = "off";
      input.value = row[colIndex] || "";
      input.className = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm";
      input.addEventListener("input", (event) => updateTableCell(tableId, rowIndex, colIndex, event.target.value));
      colWrap.appendChild(input);

      grid.appendChild(colWrap);
    });

    rowWrap.appendChild(grid);
    container.appendChild(rowWrap);
  });

  return container;
}

function renderForm() {
  const form = document.getElementById("sessionForm");
  form.innerHTML = "";

  appState.schema.groups.forEach((group) => {
    const groupCard = document.createElement("section");
    groupCard.className = "rounded-2xl border border-slate-300 bg-slate-50 p-4 shadow-sm";

    const groupHeading = document.createElement("h2");
    groupHeading.className = "mb-4 text-lg font-bold text-slate-900";
    groupHeading.textContent = group.title;
    groupCard.appendChild(groupHeading);

    group.sections.forEach((section) => {
      const sectionCard = document.createElement("article");
      sectionCard.className = "mb-4 rounded-xl border border-slate-200 bg-white p-4";

      const sectionTitle = document.createElement("h3");
      sectionTitle.className = "mb-2 text-base font-semibold text-slate-900";
      sectionTitle.textContent = section.title;
      sectionCard.appendChild(sectionTitle);

      if (section.notes.length) {
        section.notes.forEach((note) => {
          const noteBlock = document.createElement("p");
          noteBlock.className = "mb-2 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900";
          noteBlock.textContent = note;
          sectionCard.appendChild(noteBlock);
        });
      }

      if (section.fields.length) {
        const grid = document.createElement("div");
        grid.className = "grid gap-3 lg:grid-cols-2";
        section.fields.forEach((field) => grid.appendChild(renderField(field)));
        sectionCard.appendChild(grid);
      }

      if (section.table) {
        sectionCard.appendChild(renderTable(section));
      }

      groupCard.appendChild(sectionCard);
    });

    form.appendChild(groupCard);
  });
}

function scheduleAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(autoSave, 400);
}

function autoSave() {
  if (!appState.sessionKey) {
    return;
  }

  const payload = exportPayload();
  const iv = CryptoJS.lib.WordArray.random(128 / 8);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(payload), appState.sessionKey, { iv });

  const draftData = {
    version: 1,
    salt: appState.sessionSalt,
    iv: iv.toString(),
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64)
  };

  sessionStorage.setItem("security-session-draft", JSON.stringify(draftData));
  
  if (appState.sessionFilename) {
    sessionStorage.setItem("security-session-filename", appState.sessionFilename);
  }
}

function startSession() {
  const draftJson = sessionStorage.getItem("security-session-draft");

  if (draftJson) {
    // Draft exists - offer to resume
    const resumePassword = window.prompt("Resume your previous session? Enter your session password:");

    if (resumePassword === null) {
      // User canceled - offer to start fresh
      const startFresh = window.confirm("Start a new session? Your previous draft will be cleared.");
      if (!startFresh) {
        showStatus("Session not started.", "info");
        return;
      }
      // Clear draft and proceed to new session flow
      sessionStorage.removeItem("security-session-draft");
    } else {
      // User provided password - attempt to decrypt draft
      try {
        const draft = JSON.parse(draftJson);
        const salt = CryptoJS.enc.Hex.parse(draft.salt);
        const iv = CryptoJS.enc.Hex.parse(draft.iv);
        const ciphertext = CryptoJS.enc.Base64.parse(draft.ciphertext);
        
        // Re-derive key with stored salt
        const key = CryptoJS.PBKDF2(resumePassword, salt, {
          keySize: 256 / 32,
          iterations: 100000,
          hasher: CryptoJS.algo.SHA256
        });

        // Attempt decryption
        const decrypted = CryptoJS.AES.decrypt({ ciphertext: ciphertext }, key, { iv });
        const payload = JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));

        // Restore state
        appState.values = payload.values || {};
        appState.tableRows = payload.tableRows || {};
        appState.sessionKey = key;
        appState.sessionSalt = draft.salt;

        const storedFilename = sessionStorage.getItem("security-session-filename");
        if (storedFilename) {
          appState.sessionFilename = storedFilename;
        }

        ensureDefaults();
        renderForm();
        showStatus("Session resumed.", "success");
        return;
      } catch (error) {
        showStatus("Wrong password. Refresh to try again or start a new session.", "error");
        return;
      }
    }
  }

  // New session flow
  const password = window.prompt("Create a session password. You will need this to resume if you close the tab.");
  if (!password) {
    showStatus("Session not started. Refresh to begin.", "info");
    return;
  }

  const confirm = window.prompt("Confirm session password:");
  if (confirm === null || confirm !== password) {
    showStatus("Passwords do not match. Refresh to try again.", "error");
    return;
  }

  // Generate salt and derive key
  const salt = CryptoJS.lib.WordArray.random(128 / 8);
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 100000,
    hasher: CryptoJS.algo.SHA256
  });

  appState.sessionKey = key;
  appState.sessionSalt = salt.toString(CryptoJS.enc.Hex);
  appState.sessionStartDate = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  })();

  ensureDefaults();
  renderForm();
  showStatus("Session started. Your work will be saved automatically.", "success");
}

function exportPayload() {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    values: appState.values,
    tableRows: appState.tableRows
  };
}

function createEncryptedSessionBundle(payload, password) {
  const salt = CryptoJS.lib.WordArray.random(128 / 8);
  const iv = CryptoJS.lib.WordArray.random(128 / 8);
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 100000,
    hasher: CryptoJS.algo.SHA256
  });
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(payload), key, { iv });

  return {
    format: "security-session-tool/aes",
    version: 2,
    algorithm: "AES-256-CBC/PBKDF2-SHA256/100000",
    createdAt: new Date().toISOString(),
    salt: salt.toString(),
    iv: iv.toString(),
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64)
  };
}

function decryptEncryptedSessionBundle(bundle, password) {
  if (!bundle || !bundle.ciphertext || !bundle.salt || !bundle.iv) {
    throw new Error("Missing ciphertext");
  }

  try {
    const salt = CryptoJS.enc.Hex.parse(bundle.salt);
    const iv = CryptoJS.enc.Hex.parse(bundle.iv);
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: 100000,
      hasher: CryptoJS.algo.SHA256
    });
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: CryptoJS.enc.Base64.parse(bundle.ciphertext)
    });
    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, { iv });
    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
    if (!plaintext) {
      throw new Error("Decryption failed");
    }

    return JSON.parse(plaintext);
  } catch (error) {
    throw new Error("Decryption failed");
  }
}

function generateSessionFilename() {
  // If filename already stored for this session, reuse it
  if (appState.sessionFilename) {
    return appState.sessionFilename;
  }
  
  // Generate filename for first time
  const clientName = (appState.values["general-client-name"] || "recovery-kit").replace(/\s+/g, "-").toLowerCase();
  const dateStr = appState.sessionStartDate || (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  })();
  const filename = `security-recovery-${clientName}-${dateStr}.json`;
  
  // Store it so future saves use the same filename
  appState.sessionFilename = filename;
  return filename;
}

function saveEncryptedSession() {
  let key = appState.sessionKey;
  let salt = appState.sessionSalt;

  // If no session started, prompt for session password first
  if (!key) {
    const password = window.prompt("Create a session password for this file export:");
    if (!password) {
      showStatus("Save canceled. Password is required.", "info");
      return;
    }

    const confirm = window.prompt("Confirm session password:");
    if (confirm === null || confirm !== password) {
      showStatus("Passwords do not match. Refresh to try again.", "error");
      return;
    }

    // Generate salt and derive key
    const saltWordArray = CryptoJS.lib.WordArray.random(128 / 8);
    salt = saltWordArray.toString(CryptoJS.enc.Hex);
    key = CryptoJS.PBKDF2(password, saltWordArray, {
      keySize: 256 / 32,
      iterations: 100000,
      hasher: CryptoJS.algo.SHA256
    });

    appState.sessionKey = key;
    appState.sessionSalt = salt;
  }

  // Create encrypted bundle for file export
  const iv = CryptoJS.lib.WordArray.random(128 / 8);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(exportPayload()), key, { iv });

  const output = {
    format: "personal-security-recovery-kit",
    version: 2,
    algorithm: "AES-256-CBC/PBKDF2-SHA256/100000",
    createdAt: new Date().toISOString(),
    salt: CryptoJS.enc.Hex.parse(salt).toString(),
    iv: iv.toString(),
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64)
  };

  const blob = new Blob([JSON.stringify(output, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = generateSessionFilename();
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);

  showStatus("Encrypted file saved. Your session is still active.", "success");
}

function loadEncryptedSession(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));

      const password = window.prompt("Enter password to decrypt this session file:");
      if (!password) {
        showStatus("Load canceled. Password is required.", "info");
        return;
      }

      const payload = decryptEncryptedSessionBundle(parsed, password);
      appState.values = payload.values || {};
      appState.tableRows = payload.tableRows || {};
      
      // If no session key yet, establish one from the loaded file
      if (!appState.sessionKey) {
        const salt = CryptoJS.enc.Hex.parse(parsed.salt);
        const key = CryptoJS.PBKDF2(password, salt, {
          keySize: 256 / 32,
          iterations: 100000,
          hasher: CryptoJS.algo.SHA256
        });
        appState.sessionKey = key;
        appState.sessionSalt = parsed.salt;
      }

      // Store filename for consistent saves
      appState.sessionFilename = file.name;
      
      ensureDefaults();
      renderForm();
      autoSave();
      showStatus("Encrypted session loaded and decrypted. Future changes auto-save.", "success");
    } catch (error) {
      showStatus("Unable to decrypt or parse the session file. Verify password and file integrity.", "error");
    }
  };

  reader.onerror = () => {
    showStatus("Unable to read the selected file.", "error");
  };

  reader.readAsText(file);
}

function buildPrintView() {
  const printView = document.getElementById("printView");
  printView.innerHTML = "";

  const heading = document.createElement("h1");
  heading.className = "mb-2 text-2xl font-bold";
  heading.textContent = "Personal Security Recovery Kit - Hard Copy";
  printView.appendChild(heading);

  const stamp = document.createElement("p");
  stamp.className = "mb-6 text-sm";
  stamp.textContent = `Printed: ${new Date().toLocaleString()}`;
  printView.appendChild(stamp);

  appState.schema.groups.forEach((group) => {
    const groupWrap = document.createElement("section");
    groupWrap.className = "mb-6";

    const groupTitle = document.createElement("h2");
    groupTitle.className = "mb-3 border-b border-slate-300 pb-1 text-xl font-semibold";
    groupTitle.textContent = group.title;
    groupWrap.appendChild(groupTitle);

    group.sections.forEach((section) => {
      const sectionWrap = document.createElement("article");
      sectionWrap.className = "mb-4";
      const sectionTitle = document.createElement("h3");
      sectionTitle.className = "mb-2 text-lg font-semibold";
      sectionTitle.textContent = section.title;
      sectionWrap.appendChild(sectionTitle);

      const list = document.createElement("ul");
      list.className = "list-none space-y-1";
      let hasRows = false;

      section.fields.forEach((field) => {
        const value = (appState.values[field.id] || "").trim();
        if (!value) return;
        hasRows = true;
        const item = document.createElement("li");
        item.textContent = `${field.label}: ${value}`;
        list.appendChild(item);
      });

      if (hasRows) {
        sectionWrap.appendChild(list);
      }

      if (section.table) {
        const rows = appState.tableRows[section.table.id] || [];
        rows.forEach((row, rowIndex) => {
          const values = section.table.columns.map((_, colIndex) => (row[colIndex] || "").trim());
          if (!values.some(Boolean)) return;
          const rowHeader = document.createElement("p");
          rowHeader.className = "mt-2 text-sm font-semibold";
          rowHeader.textContent = `Row ${rowIndex + 1}`;
          sectionWrap.appendChild(rowHeader);
          const rowList = document.createElement("ul");
          rowList.className = "mb-2 list-none space-y-1";
          section.table.columns.forEach((column, colIndex) => {
            if (!values[colIndex]) return;
            const rowItem = document.createElement("li");
            rowItem.textContent = `${column}: ${values[colIndex]}`;
            rowList.appendChild(rowItem);
          });
          sectionWrap.appendChild(rowList);
        });
      }

      if (sectionWrap.children.length > 1) {
        groupWrap.appendChild(sectionWrap);
      }
    });

    if (groupWrap.children.length > 1) {
      printView.appendChild(groupWrap);
    }
  });
}

function clearAllData() {
  if (!window.confirm("Clear all in-memory form data? This cannot be undone.")) {
    return;
  }
  appState.values = {};
  appState.tableRows = {};
  appState.sessionKey = null;
  appState.sessionSalt = null;
  appState.sessionFilename = null;
  appState.sessionStartDate = null;
  autoSaveTimer = null;
  sessionStorage.removeItem("security-session-draft");
  sessionStorage.removeItem("security-session-filename");
  document.getElementById("sessionForm").innerHTML = "";
  startSession();
}

function bindEvents() {
  document.getElementById("saveButton").addEventListener("click", saveEncryptedSession);
  document.getElementById("loadButton").addEventListener("click", () => document.getElementById("loadInput").click());
  document.getElementById("printButton").addEventListener("click", () => {
    buildPrintView();
    window.print();
  });
  document.getElementById("clearButton").addEventListener("click", clearAllData);
  document.getElementById("loadInput").addEventListener("change", (event) => {
    const [file] = event.target.files || [];
    if (file) {
      loadEncryptedSession(file);
    }
    event.target.value = "";
  });
  window.addEventListener("beforeprint", buildPrintView);
}

async function initialize() {
  try {
    if (!window.APP_SCHEMA) {
      throw new Error("APP_SCHEMA is not available");
    }
    appState.schema = JSON.parse(JSON.stringify(window.APP_SCHEMA));
    bindEvents();
    
    // Skip startSession() in test environment (mocha will handle setup in beforeEach)
    if (typeof mocha !== 'undefined' && mocha.suite) {
      // Running tests; tests handle form setup in beforeEach
    } else {
      // Normal execution; start the session with password prompt
      startSession();
    }
  } catch (error) {
    showStatus("Failed to initialize app. Ensure js/schema.js is loaded and valid.", "error");
  }
}

window.__SESSION_TOOL__ = {
  get state() {
    // Provide limited state for testing - exclude sensitive sessionKey/sessionSalt
    return {
      values: appState.values,
      tableRows: appState.tableRows,
      schema: appState.schema
    };
  },
  exportPayload,
  createEncryptedSessionBundle,
  decryptEncryptedSessionBundle,
  saveEncryptedSession,
  loadEncryptedSession,
  clearAllData,
  buildPrintView,
  renderForm,
  ensureDefaults
};

window.sessionToolReady = initialize();
