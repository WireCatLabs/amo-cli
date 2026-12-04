### Added

- **`activities create task` and `activities close`.** amo adds a task to one deal, contact or company, with
  `--title` as the task's text, `--due` as its deadline (the end of today when left out, since amoCRM needs one) and
  `--owner` as its user. `activities close task:<id>` completes it with the result "Done". amoCRM's API has no task
  delete. A recording rule's `tasks` now reach amoCRM: WireCat sends them with these commands. A raw
  `api call "POST /api/v4/tasks"` checks `activities.create`, and a raw task edit checks `activities.close`, so
  `deny` on either stops `api call` too.

### Fixed

- **An amoCRM company joins the same company from mail and other tools by its website.** The sync reads the
  company's standard website field (code `WEB`) as the company's `website`, its bare address without a path, which
  cli-core's company merge reads. It was kept only among the company's other fields.
