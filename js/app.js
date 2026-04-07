const appState = {
  schema: null,
  values: {},
  tableRows: {},
  sessionKey: null,
  sessionSalt: null,
  sessionFilename: null,
  sessionCreatedAt: null,
  sessionUpdatedAt: null,
  fileHandle: null,
  isModified: false,
  _loadedFileData: null
};

function showStatus(message, kind) {
  const sessionBox = document.getElementById("sessionBox");
  const isSetupState = sessionBox && sessionBox.dataset.state === "setup";
  const isUnlockVisible = !document.getElementById("unlockOverlay").classList.contains("hidden");
  
  let status;
  if (isSetupState && document.getElementById("initStatus")) {
    status = document.getElementById("initStatus");
  } else if (isUnlockVisible) {
    status = document.getElementById("unlockStatus");
  } else {
    status = document.getElementById("status");
  }
  
  status.className = "mb-4 rounded-lg border p-3 text-sm";
  if (kind === "error") {
    status.classList.add("border-rose-300", "bg-rose-50", "text-rose-800");
  } else if (kind === "success") {
    status.classList.add("border-emerald-300", "bg-emerald-50", "text-emerald-800");
  } else {
    status.classList.add("border-slate-300", "bg-slate-50", "text-slate-700");
  }
  
  status.textContent = message;
  status.classList.remove("hidden");
  if (kind === "success") setTimeout(() => status.classList.add("hidden"), 5000);
}

function setModified(modified) {
  appState.isModified = modified;
  
  if (appState.sessionKey) {
    setSessionState(modified ? "unsaved" : "saved");
  } else {
    setSessionState("setup");
  }
}

function setSessionState(state) {
  const sessionBox = document.getElementById("sessionBox");
  const formContent = document.getElementById("formContent");
  
  sessionBox.dataset.state = state;
  
  if (state === "setup") {
    formContent.classList.add("locked");
  } else if (state === "saved" || state === "unsaved") {
    formContent.classList.remove("locked");
  }
  
  if (state === "saved") {
    const saveIndicator = document.getElementById("saveIndicator");
    if (saveIndicator) saveIndicator.classList.add("hidden");
  } else if (state === "unsaved") {
    const saveIndicator = document.getElementById("saveIndicator");
    if (saveIndicator) saveIndicator.classList.remove("hidden");
  }
}

function updateMetadataDisplay() {
  const createdEl = document.getElementById("createdDisplay");
  const updatedEl = document.getElementById("updatedDisplay");
  const summaryFilenameEl = document.getElementById("summaryFilename");
  const savedClientName = document.getElementById("savedClientName");

  if (appState.sessionCreatedAt) {
    const createdSpan = createdEl.querySelector("span");
    if (createdSpan) {
      createdSpan.textContent = new Date(appState.sessionCreatedAt).toLocaleString();
    }
    createdEl.classList.remove("hidden");
  }
  if (appState.sessionUpdatedAt) {
    const span = updatedEl.querySelector("span");
    if (span) {
      span.textContent = new Date(appState.sessionUpdatedAt).toLocaleString();
    }
    updatedEl.classList.remove("hidden");
  }
  if (appState.sessionFilename && summaryFilenameEl) {
    summaryFilenameEl.textContent = appState.sessionFilename;
  }
  if (savedClientName && appState.values["general-display-client-name"]) {
    savedClientName.textContent = appState.values["general-display-client-name"];
  }
}

function ensureDefaults() {
  appState.schema.groups.forEach((group) => {
    group.sections.forEach((section) => {
      section.fields.forEach((field) => {
        if (!(field.id in appState.values)) appState.values[field.id] = "";
      });
      if (section.table && !Array.isArray(appState.tableRows[section.table.id])) {
        appState.tableRows[section.table.id] = [{}, {}];
      }
    });
  });
}

function setFieldValue(fieldId, value) {
  appState.values[fieldId] = value;
  setModified(true);
}

function updateTableCell(tableId, rowIndex, colIndex, value) {
  const rows = appState.tableRows[tableId];
  if (!rows[rowIndex]) rows[rowIndex] = {};
  rows[rowIndex][colIndex] = value;
  setModified(true);
}

function addTableRow(tableId) {
  appState.tableRows[tableId].push({});
  renderForm();
  setModified(true);
}

function removeTableRow(tableId, index) {
  if (appState.tableRows[tableId].length <= 1) return;
  appState.tableRows[tableId].splice(index, 1);
  renderForm();
  setModified(true);
}

function renderField(field) {
  const wrapper = document.createElement("div");
  wrapper.id = field.id + "-wrapper";
  wrapper.className = "rounded-lg border border-slate-200 bg-white p-3";

  if (field.showIfFieldValue) {
    const depFieldValue = appState.values[field.showIfFieldValue.fieldId] || "";
    if (depFieldValue !== field.showIfFieldValue.value) wrapper.style.display = "none";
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
    if (field.type === "date") input.addEventListener("click", () => input.showPicker());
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

      if (section.table) sectionCard.appendChild(renderTable(section));

      const updateBtn = document.createElement("button");
      updateBtn.type = "button";
      updateBtn.className = "no-print mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50";
      updateBtn.textContent = "Save Progress";
      updateBtn.addEventListener("click", async () => {
        if (!appState.sessionKey) {
          updateBtn.textContent = "Create a file first";
          setTimeout(() => { updateBtn.textContent = "Save Progress"; }, 2500);
          return;
        }
        const ok = await handleSave();
        if (ok) {
          updateBtn.textContent = "Saved ✓";
          setTimeout(() => { updateBtn.textContent = "Save Progress"; }, 2500);
        }
      });
      sectionCard.appendChild(updateBtn);

      groupCard.appendChild(sectionCard);
    });

    form.appendChild(groupCard);
  });
  updateMetadataDisplay();
}

function exportPayload() {
  return {
    version: 2,
    createdAt: appState.sessionCreatedAt,
    updatedAt: appState.sessionUpdatedAt,
    values: appState.values,
    tableRows: appState.tableRows
  };
}

function decryptEncryptedSessionBundle(bundle, password) {
  if (!bundle || !bundle.ciphertext || !bundle.salt || !bundle.iv) throw new Error("Missing data");
  const salt = CryptoJS.enc.Hex.parse(bundle.salt);
  const iv = CryptoJS.enc.Hex.parse(bundle.iv);
  const key = CryptoJS.PBKDF2(password, salt, { keySize: 256 / 32, iterations: 100000, hasher: CryptoJS.algo.SHA256 });
  const decrypted = CryptoJS.AES.decrypt({ ciphertext: CryptoJS.enc.Base64.parse(bundle.ciphertext) }, key, { iv });
  const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
  if (!plaintext) throw new Error("Fail");
  return JSON.parse(plaintext);
}

async function handleInitializeNew() {
  const name = (document.getElementById("initClientName").value || "").trim();
  const pass = (document.getElementById("initPassword").value || "").trim();
  const confirm = (document.getElementById("initConfirm").value || "").trim();

  if (!name) return showStatus("Client name is required.", "error");
  if (!pass) return showStatus("Session password is required.", "error");
  if (pass !== confirm) return showStatus("Passwords do not match.", "error");

  const salt = CryptoJS.lib.WordArray.random(128 / 8);
  appState.sessionKey = CryptoJS.PBKDF2(pass, salt, { keySize: 256 / 32, iterations: 100000, hasher: CryptoJS.algo.SHA256 });
  appState.sessionSalt = salt.toString(CryptoJS.enc.Hex);
  appState.sessionCreatedAt = new Date().toISOString();
  appState.sessionUpdatedAt = appState.sessionCreatedAt;
  
  const safeName = name.replace(/\s+/g, "-").toLowerCase();
  const dateStr = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 16);
  appState.sessionFilename = `security-recovery-${safeName}-${dateStr}.json`;
  
  // Store the client name for display
  appState.values["general-display-client-name"] = name;

  const success = await handleSave();
  if (success) {
    setSessionState("saved");
    showStatus("New session file initialized and saved.", "success");
  }
}

async function handleUnlock() {
  const pass = document.getElementById("unlockPassword").value;
  if (!pass) return showStatus("Password is required.", "error");

  try {
    const payload = decryptEncryptedSessionBundle(appState._loadedFileData, pass);
    const salt = CryptoJS.enc.Hex.parse(appState._loadedFileData.salt);
    appState.sessionKey = CryptoJS.PBKDF2(pass, salt, { keySize: 256 / 32, iterations: 100000, hasher: CryptoJS.algo.SHA256 });
    appState.sessionSalt = appState._loadedFileData.salt;
    appState.values = payload.values || {};
    appState.tableRows = payload.tableRows || {};
    appState.sessionCreatedAt = payload.createdAt || appState._loadedFileData.createdAt;
    appState.sessionUpdatedAt = payload.updatedAt || appState._loadedFileData.updatedAt;
    
    document.getElementById("unlockOverlay").classList.add("hidden");
    renderForm();
    setModified(false);
    setSessionState("saved");
    showStatus("Session unlocked.", "success");
  } catch (e) {
    showStatus("Incorrect password.", "error");
  }
}

async function handleSave() {
  if (!appState.sessionKey) return false;
  appState.sessionUpdatedAt = new Date().toISOString();
  const iv = CryptoJS.lib.WordArray.random(128 / 8);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(exportPayload()), appState.sessionKey, { iv });

  const output = {
    format: "personal-security-recovery-kit",
    version: 2,
    algorithm: "AES-256-CBC/PBKDF2-SHA256/100000",
    createdAt: appState.sessionCreatedAt,
    updatedAt: appState.sessionUpdatedAt,
    salt: appState.sessionSalt,
    iv: iv.toString(),
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64)
  };

  const content = JSON.stringify(output, null, 2);
  
  if (window.showSaveFilePicker) {
    try {
      if (!appState.fileHandle) {
        appState.fileHandle = await window.showSaveFilePicker({
          suggestedName: appState.sessionFilename,
          types: [{ description: "JSON Session File", accept: { "application/json": [".json"] } }]
        });
      }
      const writable = await appState.fileHandle.createWritable();
      await writable.write(content);
      await writable.close();
      appState.sessionFilename = appState.fileHandle.name;
      setModified(false);
      updateMetadataDisplay();
      return true;
    } catch (e) { if (e.name === "AbortError") return false; }
  }

  // Fallback
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = appState.sessionFilename; a.click();
  URL.revokeObjectURL(url);
  setModified(false);
  updateMetadataDisplay();
  return true;
}

async function handleOpen() {
  if (window.showOpenFilePicker) {
    try {
      const [handle] = await window.showOpenFilePicker({ types: [{ description: "JSON Session File", accept: { "application/json": [".json"] } }] });
      const file = await handle.getFile();
      const content = await file.text();
      appState.fileHandle = handle;
      appState.sessionFilename = file.name;
      appState._loadedFileData = JSON.parse(content);
      document.getElementById("unlockOverlay").classList.remove("hidden");
      document.getElementById("unlockFileLabel").textContent = `File: ${file.name}`;
      return;
    } catch (e) { if (e.name === "AbortError") return; }
  }

  // Fallback
  const input = document.createElement("input");
  input.type = "file"; input.accept = ".json";
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      appState.sessionFilename = file.name;
      appState._loadedFileData = JSON.parse(reader.result);
      document.getElementById("unlockOverlay").classList.remove("hidden");
      document.getElementById("unlockFileLabel").textContent = `File: ${file.name}`;
    };
    reader.readAsText(file);
  };
  input.click();
}

function buildPrintView() {
  const printView = document.getElementById("printView");
  printView.innerHTML = `
    <h1 class=\"text-2xl font-bold mb-2\">Personal Security Recovery Kit</h1>
    <p class=\"text-sm text-slate-500 mb-6\">
      Printed: ${new Date().toLocaleString()} | Created: ${new Date(appState.sessionCreatedAt).toLocaleString()} | Saved: ${new Date(appState.sessionUpdatedAt).toLocaleString()}
    </p>
  `;

  appState.schema.groups.forEach((group) => {
    const groupWrap = document.createElement("section");
    groupWrap.className = "mb-6";
    groupWrap.innerHTML = `<h2 class=\"text-xl font-bold border-b pb-1 mb-3\">${group.title}</h2>`;

    group.sections.forEach((section) => {
      const sectionWrap = document.createElement("article");
      sectionWrap.className = "mb-4";
      sectionWrap.innerHTML = `<h3 class=\"text-lg font-semibold mb-2\">${section.title}</h3>`;
      const list = document.createElement("ul");
      list.className = "list-none space-y-1";
      let hasContent = false;

      section.fields.forEach((field) => {
        const val = (appState.values[field.id] || "").trim();
        if (!val) return;
        hasContent = true;
        const li = document.createElement("li");
        li.innerHTML = `<strong>${field.label}:</strong> ${val}`;
        list.appendChild(li);
      });

      if (hasContent) sectionWrap.appendChild(list);

      if (section.table) {
        const rows = appState.tableRows[section.table.id] || [];
        rows.forEach((row, i) => {
          const vals = section.table.columns.map((_, j) => (row[j] || "").trim());
          if (!vals.some(Boolean)) return;
          const head = document.createElement("p");
          head.className = "mt-2 text-sm font-bold";
          head.textContent = `Row ${i + 1}`;
          sectionWrap.appendChild(head);
          const rlist = document.createElement("ul");
          section.table.columns.forEach((col, j) => {
            if (!vals[j]) return;
            const rli = document.createElement("li");
            rli.innerHTML = `<strong>${col}:</strong> ${vals[j]}`;
            rlist.appendChild(rli);
          });
          sectionWrap.appendChild(rlist);
        });
      }

      if (sectionWrap.children.length > 1) groupWrap.appendChild(sectionWrap);
    });
    if (groupWrap.children.length > 1) printView.appendChild(groupWrap);
  });
}

function bindEvents() {
  document.getElementById("startNewBtn").addEventListener("click", handleInitializeNew);
  document.getElementById("loadExistingBtn").addEventListener("click", handleOpen);
  document.getElementById("unlockBtn").addEventListener("click", handleUnlock);
  document.getElementById("unlockCancelBtn").addEventListener("click", () => location.reload());
  document.getElementById("saveButton").addEventListener("click", handleSave);
  document.getElementById("printButton").addEventListener("click", () => { buildPrintView(); window.print(); });
  document.getElementById("closeButton").addEventListener("click", () => {
    if (appState.isModified && !confirm("Unsaved changes will be lost. Close anyway?")) return;
    location.reload();
  });
  window.addEventListener("beforeunload", (e) => {
    if (appState.isModified) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
}

async function initialize() {
  try {
    if (!window.APP_SCHEMA) throw new Error("Schema missing");
    appState.schema = JSON.parse(JSON.stringify(window.APP_SCHEMA));
    ensureDefaults();
    bindEvents();
    renderForm();
    setSessionState("setup");
  } catch (e) { showStatus("Init failed.", "error"); }
}

window.__SESSION_TOOL__ = {
  get state() { return { values: appState.values, tableRows: appState.tableRows, schema: appState.schema }; },
  exportPayload, ensureDefaults
};

window.sessionToolReady = initialize();
