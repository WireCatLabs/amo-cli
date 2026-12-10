### Fixed

- **The clients of your own deals are your contacts, not strangers.** `sync` links the amoCRM user who signed in to
  you in WireCat (cli-core 3.20.10). A user already joined to someone under another name is only proposed. For a
  shared or a service sign-in, `config set crm.amocrm:<address>.owner-link off` turns it off
  (docs/configuration.md, "You in the CRM").
- **cli-core 3.20.10** (from 3.20.4): contacts never list the owner as a contact of their own, and the shared store
  moves to version 92, so every other WireCat CLI that opens it needs a version that speaks it (`<cli> upgrade`).
