window.APP_SCHEMA = {
  "title": "Personal Security Recovery Kit",
  "groups": [
    {
      "id": "general",
      "title": "Document Details",
      "sections": [
        {
          "id": "general-basics",
          "title": "Basics",
          "notes": [],
          "fields": [
            { "id": "general-client-name", "label": "Client name", "hint": "", "type": "text", "multiline": false },
            { "id": "general-date-created", "label": "Date created", "hint": "", "type": "date", "multiline": false },
            { "id": "general-last-updated", "label": "Last updated", "hint": "", "type": "date", "multiline": false }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "tier-1-break-glass-essentials",
      "title": "TIER 1 - BREAK-GLASS ESSENTIALS",
      "sections": [
        {
          "id": "tier1-primary-email",
          "title": "Primary Email Account",
          "notes": [],
          "fields": [
            { "id": "tier1-primary-email-address", "label": "Email address", "hint": "", "type": "email", "multiline": false },
            { "id": "tier1-primary-email-provider", "label": "Email provider", "hint": "", "type": "select", "options": ["Gmail", "Outlook", "Apple/iCloud", "ProtonMail", "Yahoo", "Other"], "multiline": false },
            { "id": "tier1-primary-email-provider-other", "label": "Custom email provider", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "tier1-primary-email-provider", "value": "Other" } },
            { "id": "tier1-primary-email-password-hint", "label": "Password hint", "hint": "write a hint only - never the actual password", "type": "text", "multiline": false },
            { "id": "tier1-primary-backup-codes", "label": "Backup codes", "hint": "paste the entire block", "type": "text", "multiline": true }
          ],
          "table": null
        },
        {
          "id": "tier1-secondary-email",
          "title": "Secondary / Recovery Email",
          "notes": [],
          "fields": [
            { "id": "tier1-secondary-email-address", "label": "Email address", "hint": "", "type": "email", "multiline": false },
            { "id": "tier1-secondary-email-provider", "label": "Email provider", "hint": "", "type": "select", "options": ["Gmail", "Outlook", "Apple/iCloud", "ProtonMail", "Yahoo", "Other"], "multiline": false },
            { "id": "tier1-secondary-email-provider-other", "label": "Custom email provider", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "tier1-secondary-email-provider", "value": "Other" } },
            { "id": "tier1-secondary-email-password-hint", "label": "Password hint", "hint": "write a hint only - never the actual password", "type": "text", "multiline": false },
            { "id": "tier1-secondary-backup-codes", "label": "Backup codes", "hint": "paste the entire block", "type": "text", "multiline": true }
          ],
          "table": null
        },
        {
          "id": "tier1-phone-numbers",
          "title": "Phone Numbers",
          "notes": [],
          "fields": [
            { "id": "tier1-primary-phone", "label": "Primary phone number", "hint": "include country code", "type": "tel", "multiline": false },
            { "id": "tier1-backup-phone", "label": "US / backup number", "hint": "Tello or other - used for bank 2FA", "type": "tel", "multiline": false },
            { "id": "tier1-primary-sim-pin", "label": "SIM PIN - primary phone", "hint": "", "type": "tel", "multiline": false },
            { "id": "tier1-primary-phone-pin-hint", "label": "Primary phone PIN hint", "hint": "6 digits preferred but 4 is better than none. see guide for help", "type": "text", "multiline": false },
            { "id": "tier1-backup-sim-pin", "label": "SIM PIN - backup phone", "hint": "if applicable", "type": "tel", "multiline": false }
          ],
          "table": null
        },
        {
          "id": "tier1-password-manager",
          "title": "Password Manager",
          "notes": [],
          "fields": [
            { "id": "tier1-password-manager-name", "label": "Password manager", "hint": "", "type": "select", "options": ["1Password", "Bitwarden", "ProtonPass", "Dashlane", "NordPass", "Google", "Samsung", "Apple", "Other"], "multiline": false },
            { "id": "tier1-password-manager-other-name", "label": "Custom password manager name", "hint": "", "type": "text", "multiline": false, "showIfFieldValue": { "fieldId": "tier1-password-manager-name", "value": "Other" } },
            { "id": "tier1-master-password-hint", "label": "Master password", "hint": "write a hint only - never the actual password", "type": "text", "multiline": false },
            { "id": "tier1-secret-key", "label": "Secret Key", "hint": "for password managers that require it - required to set up on a new device", "type": "text", "multiline": true },
            { "id": "tier1-password-recovery-key", "label": "Recovery Key", "hint": "if your password manager has a recovery/emergency key - required to set up on a new device", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "tier-2-platform-accounts",
      "title": "TIER 2 - PLATFORM ACCOUNTS",
      "sections": [
        {
          "id": "tier2-apple-id",
          "title": "Apple ID",
          "notes": [],
          "fields": [
            { "id": "tier2-apple-email", "label": "Apple ID email address", "hint": "", "type": "email", "multiline": false },
            { "id": "tier2-apple-trusted-phone-1", "label": "Trusted phone number #1", "hint": "", "type": "tel", "multiline": false },
            { "id": "tier2-apple-trusted-phone-2", "label": "Trusted phone number #2", "hint": "if set", "type": "tel", "multiline": false },
            { "id": "tier2-apple-recovery-contact-name", "label": "Recovery Contact name", "hint": "", "type": "text", "multiline": false },
            { "id": "tier2-apple-recovery-contact", "label": "Recovery Contact - Apple ID or how to reach them", "hint": "", "type": "text", "multiline": false }
          ],
          "table": null
        },
        {
          "id": "tier2-microsoft-account",
          "title": "Microsoft Account",
          "notes": [
            "Recovery code is single-use. After using it, generate a new one at account.microsoft.com and update this line."
          ],
          "fields": [
            { "id": "tier2-microsoft-email", "label": "Microsoft account email", "hint": "", "type": "email", "multiline": false },
            { "id": "tier2-microsoft-recovery-email", "label": "Recovery email address", "hint": "should be non-Microsoft, e.g. Gmail", "type": "email", "multiline": false },
            { "id": "tier2-microsoft-recovery-phone", "label": "Recovery phone number", "hint": "", "type": "tel", "multiline": false },
            { "id": "tier2-microsoft-recovery-code", "label": "Recovery code", "hint": "SINGLE USE - generate a new one after use", "type": "text", "multiline": true }
          ],
          "table": null
        },
        {
          "id": "tier2-google-accounts",
          "title": "Google Account(s)",
          "notes": [
            "Backup codes are in Tier 1. Use this section for recovery paths and any secondary accounts."
          ],
          "fields": [
            { "id": "tier2-google-primary-email", "label": "Primary Google account email", "hint": "", "type": "email", "multiline": false },
            { "id": "tier2-google-recovery-email", "label": "Recovery email set to", "hint": "", "type": "email", "multiline": false },
            { "id": "tier2-google-recovery-phone", "label": "Recovery phone", "hint": "", "type": "tel", "multiline": false },
            { "id": "tier2-google-second-email", "label": "Second Google account email", "hint": "if applicable", "type": "email", "multiline": false },
            { "id": "tier2-google-second-recovery-email", "label": "Second account - recovery email set to", "hint": "", "type": "email", "multiline": false }
          ],
          "table": null
        },
        {
          "id": "tier2-other-platform",
          "title": "Other Platform Account",
          "notes": [],
          "fields": [
            { "id": "tier2-other-platform-name", "label": "Platform / service name", "hint": "", "type": "text", "multiline": false },
            { "id": "tier2-other-platform-account", "label": "Account email / username", "hint": "", "type": "text", "multiline": false },
            { "id": "tier2-other-platform-recovery", "label": "Recovery option or backup code", "hint": "", "type": "text", "multiline": true },
            { "id": "tier2-other-platform-notes", "label": "Notes", "hint": "", "type": "text", "multiline": true }
          ],
          "table": null
        }
      ]
    },
    {
      "id": "tier-3-account-inventory",
      "title": "TIER 3 - ACCOUNT INVENTORY",
      "sections": [
        {
          "id": "tier3-banking-financial",
          "title": "Banking & Financial",
          "notes": [],
          "fields": [],
          "table": {
            "id": "tier3-banking-table",
            "columns": [
              "Bank / Institution",
              "Login email / username",
              "Emergency number (intl)",
              "Notes (2FA method, etc.)"
            ]
          }
        },
        {
          "id": "tier3-other-accounts",
          "title": "Other Important Accounts",
          "notes": [
            "PayPal, investment accounts, healthcare, insurance, subscriptions with stored payment info, etc."
          ],
          "fields": [],
          "table": {
            "id": "tier3-other-table",
            "columns": [
              "Service",
              "Login email / username",
              "Notes"
            ]
          }
        },
        {
          "id": "tier3-storage-maintenance",
          "title": "Storage & Maintenance",
          "notes": [
            "Store physically in a safe, locked drawer, or with a trusted person.",
            "Do not photograph this document or save a digital copy.",
            "If anything changes, update and shred the old copy.",
            "Review every 6 months - check that backup codes are still valid.",
            "Microsoft recovery code is single-use - replace after using it.",
            "Confirm recovery contacts are still reachable and willing."
          ],
          "fields": [],
          "table": null
        }
      ]
    }
  ]
}
;
