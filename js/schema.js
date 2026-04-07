window.APP_SCHEMA = {
  "title": "Personal Security Recovery Kit",
  "groups": [
    {
      "id": "primary-email",
      "title": "Primary Email",
      "sections": [
        {
          "id": "primary-email-details",
          "title": "Primary Email Account",
          "notes": [],
          "fields": [
            { "id": "email-address", "label": "Email address", "hint": "", "type": "email", "multiline": false },
            { "id": "email-provider", "label": "Email provider", "hint": "", "type": "select", "options": ["Gmail", "Outlook", "Apple/iCloud", "ProtonMail", "Yahoo", "Other"], "multiline": false },
            { "id": "email-provider-other", "label": "Custom email provider", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "email-provider", "value": "Other" } },
            { "id": "email-password-hint", "label": "Password hint", "hint": "A hint only — never the actual password", "type": "text", "multiline": false },
            { "id": "email-recovery-email", "label": "Recovery email address", "hint": "", "type": "email", "multiline": false },
            { "id": "email-recovery-provider", "label": "Recovery email provider", "hint": "", "type": "select", "options": ["Gmail", "Outlook", "Apple/iCloud", "ProtonMail", "Yahoo", "Other"], "multiline": false },
            { "id": "email-recovery-provider-other", "label": "Custom recovery email provider", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "email-recovery-provider", "value": "Other" } },
            { "id": "email-recovery-phone", "label": "Recovery phone number", "hint": "Include country code", "type": "tel", "multiline": false },
            { "id": "email-backup-codes", "label": "Backup codes", "hint": "Paste the entire block", "type": "text", "multiline": true },
            { "id": "email-notes", "label": "Notes", "hint": "", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "password-manager",
      "title": "Password Manager",
      "sections": [
        {
          "id": "password-manager-details",
          "title": "Password Manager",
          "notes": [],
          "fields": [
            { "id": "pm-name", "label": "Password manager", "hint": "", "type": "select", "options": ["1Password", "Bitwarden", "ProtonPass", "Dashlane", "NordPass", "Google", "Samsung", "Apple", "Other"], "multiline": false },
            { "id": "pm-name-other", "label": "Custom password manager name", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "pm-name", "value": "Other" } },
            { "id": "pm-email", "label": "Email address", "hint": "The email used to log in to your password manager", "type": "email", "multiline": false },
            { "id": "pm-password-hint", "label": "Master password hint", "hint": "A hint only — never the actual password", "type": "text", "multiline": false },
            { "id": "pm-secret-key", "label": "Secret key", "hint": "Required to set up on a new device (1Password etc.)", "type": "text", "multiline": true },
            { "id": "pm-recovery-key", "label": "Recovery key", "hint": "Emergency access key if your password manager provides one", "type": "text", "multiline": true },
            { "id": "pm-notes", "label": "Notes", "hint": "", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "device-access",
      "title": "Device Access",
      "sections": [
        {
          "id": "device-access-details",
          "title": "Phone & SIM",
          "notes": [],
          "fields": [
            { "id": "device-primary-number", "label": "Primary phone number", "hint": "Include country code", "type": "tel", "multiline": false },
            { "id": "device-primary-sim-pin", "label": "Primary SIM PIN", "hint": "", "type": "text", "multiline": false },
            { "id": "device-primary-sim-pin-hint", "label": "Primary SIM PIN hint / formula", "hint": "Describe how the PIN is derived if it follows a pattern", "type": "text", "multiline": false },
            { "id": "device-secondary-number", "label": "Secondary phone number", "hint": "If different / available — include country code", "type": "tel", "multiline": false },
            { "id": "device-secondary-sim-pin", "label": "Secondary SIM PIN", "hint": "If different / applicable", "type": "text", "multiline": false },
            { "id": "device-notes", "label": "Notes", "hint": "", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "banking-financial",
      "title": "Banking & Financial",
      "sections": [
        {
          "id": "banking-financial-details",
          "title": "Accounts",
          "notes": [],
          "fields": [],
          "table": {
            "id": "banking-table",
            "columns": [
              "Bank / Institution",
              "Customer service number",
              "Username or account ID",
              "Notes"
            ]
          }
        }
      ]
    },
    {
      "id": "emergency-notes",
      "title": "Emergency Notes",
      "sections": [
        {
          "id": "emergency-notes-details",
          "title": "Additional Notes",
          "notes": [],
          "fields": [
            { "id": "emergency-notes-text", "label": "Notes", "hint": "Anything important that doesn't fit elsewhere", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    }
  ]
};
