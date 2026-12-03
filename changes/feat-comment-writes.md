### Added

- `activities create comment` adds a note to a deal, a contact or a company (`POST /api/v4/<type>/notes`, a `common`
  note). A note is on one record, so `--subject` is given once. It is read back under the id a sync gives it, so the
  copy holds it once. `cli-core`'s CRM writer and `wcat` now see that `amo` writes comments.

### Fixed

- `api call POST /api/v4/<type>/notes` also checks `activities.create`, so denying it stops a note on every path.
