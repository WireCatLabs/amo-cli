# Changelog

Notable changes to `@wirecat/amo-cli`. One section per version, newest first.

## 0.10.0 — 09.12.2026

### Changed — may break callers

- **`mcp add` installs a profile that may write without `--allow-writes`** (cli-core 3.20). It says on stderr how many
  tools may write and how to turn writes off. `--allow-writes` is still accepted and does nothing.

### Fixed

- **Fewer "database is locked" waits in a store shared with other WireCat tools** (cli-core 3.20.3 and 3.20.4). Store
  writes hold the write lock for less time, and on a slow disk the write-ahead log is synced outside the lock.
- **`serve` no longer keeps one CPU core busy** (cli-core 3.19.2).
- Built on @wirecat/cli-core 3.20.4 and @wirecat/cli-base 3.5.0 (were 3.19.0 and 3.4.0).
- **A `readonly` profile refuses `account remove --delete-data`**, which deletes the account's data from this
  computer. `--keep-data` runs as before.

## 0.9.0 — 08.12.2026

### Changed — may break callers

- **Rename `AMO_*` to `WCAMO_*`.** From this release amo reads only the `WCAMO_` names (`WCAMO_PROFILE`,
  `WCAMO_TOKEN`, `WCAMO_HOST`, `WCAMO_READ_ONLY`, `WCAMO_CONFIG_DIR`, `WCAMO_STATE_DIR`, `WCAMO_AMOCRM_CLIENT_ID`,
  `WCAMO_AMOCRM_CLIENT_SECRET`, …); the old `AMO_*` names do nothing. Rename them in your shell profile, scripts,
  cron jobs and systemd units. Schedules saved before keep running. Restart a running `mcp serve`.
- Built on @wirecat/cli-core 3.19.0 and @wirecat/cli-base 3.4.0 (were 3.17.5 and 3.3.1).

## 0.8.6 — 08.12.2026

### Added

- **Search by meaning embeds on the GPU, 3-5x faster where a GPU answers.** `embeddinggemma-gpu` is the default text
  model now. The first use downloads it (334 MB) and llama.cpp (46-89 MB). The store moves to it one part per sync,
  and search reads the earlier vectors until the move is done. A model chosen with `models set` never moves.
- **Write switches.** `amo config set writes off` stops amo's writes, `amo config set writes.all off` stops every
  WireCat tool's. A refused write names the line the owner runs to allow it.
- **`sync` makes what it saved findable by meaning**, within its time limit; `--embed` is no longer needed.
- **The MCP server runs calls side by side**: a search no longer waits behind a sync.
- **`mcp add hermes`** adds amo's MCP server to Hermes Agent.

### Fixed

- **amo and wcat no longer embed one shared store again and again.** wcat moves a shared store to the new default
  model and drops the old vectors. amo on the older core embedded them again, in a loop with wcat. amo also reads a
  store that newer WireCat tools have migrated.
- **`AMO_TOKEN` no longer writes as the wrong account.** With several profiles on the computer, a write refuses the
  variable and names the profiles; reads go on.
- Built on @wirecat/cli-core 3.17.5 and @wirecat/cli-base 3.3.1 (were 3.12.10 and 3.2.5).

## 0.8.5 — 04.12.2026

### Added

- `activities create --text-file <path>` reads a comment's text from a file or stdin (`-`), so WireCat recording rules
  hand it over without the command line (cli-core 3.12.10).

## 0.8.4 — 04.12.2026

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

## 0.8.3 — 04.12.2026

### Fixed

- **An amoCRM company joins the same company from mail and other tools.** amo moves to cli-core 3.12.4, which at the
  end of a sync merges companies that share a company e-mail domain. An amoCRM company's website is not read for
  this yet.

## 0.8.2 — 04.12.2026

### Fixed

- **amo moves to cli-core 3.12.0 and cli-base 3.2.5.** A sync run by WireCat Desktop prints its progress, and the
  local store moves to version 89, which adds notifications. Every WireCat tool moves to this version together: a
  tool on an older cli-core cannot read a store a newer one has moved.

## 0.8.1 — 03.12.2026

### Added

- **`search all --quick`** finds words and word starts only, for typing as you go: no meaning, no typo fixes, and it
  writes nothing. Built on @wirecat/cli-core 3.6.0 and @wirecat/cli-base 3.1.4 (were 3.4.1 and 2.1.1).
- `activities create comment` adds a note to a deal, a contact or a company (`POST /api/v4/<type>/notes`, a `common`
  note). A note is on one record, so `--subject` is given once. It is read back under the id a sync gives it, so the
  copy holds it once. `cli-core`'s CRM writer and `wcat` now see that `amo` writes comments.

### Fixed

- **Times show in your own time zone, with the offset.** Text output printed stored times in UTC with no mark, so a
  task due at 00:30 in Madrid read as the day before. It now prints the computer's zone, as `2026-01-15 00:30 +01:00`,
  and a `--compact` row prints the whole date with its year and offset instead of `06-10 12:33`. A `--json` answer
  keeps every UTC field and adds `<field>_local` beside it, with the zone in `meta.timezone`. Built on
  @wirecat/cli-core 3.9.0 and @wirecat/cli-base 3.2.1 (were 3.6.0 and 3.1.4).
- **`--help` and `commands` are shorter for agents.** The first `--help` screen points to `amo skill show` first, and a
  `commands` list or group help that grows too large prints an index of its groups instead.
- **A search never writes to the local store**, so a store this CLI may not write is searched too. A command that
  writes indexes what it stored when it closes the store.
- **`session end` after `session start --credential-storage file` deletes `credentials.json`** when it held the last
  sign-in. It was left behind as `{}`. A file that still holds another profile's sign-in is kept.
- **The release checks keep passing after 2026-12-11.** cli-base 2.x's audit named shared differences due on
  2026-11-27, which cli-base 3.1.4 has reviewed.
- **The skill sends "find a deal by what its notes say" to `wcat search all`.** It said wcat matches CRM records by
  title only; wcat finds a deal by the words of its activities too, and by their meaning once
  `amo <profile> sync --embed` has built their vectors. `amo`'s own `search all` stays the fallback without wcat, and
  the CRM's custom fields are searched only by `amo`.
- **The skill sends every read of the synced CRM to `wcat` first.** An agent picks one skill by its description, and
  the old one claimed every amoCRM question for `amo`. The description now keeps `amo` for syncing, changing records
  and setup, and sends "how does a deal stand, what is open, who is this client, what was said" to `wcat search all`,
  `wcat deals list` and `wcat deals context`. `amo`'s own search and reads stay the fallback without wcat.
- **The agent skill is a 6 KB core that sends searches to `wcat` first.** `SKILL.md` keeps what amo does, the profile
  rule, the usual read in six steps, the write boundaries and the mistakes agents made in tests; the detail stays in
  `references/`. It says `wcat search all` searches the CRM together with mail, chats and notes, and that `amo`'s own
  `search all` is the one that finds deals by what their notes and tasks mean.
- `api call POST /api/v4/<type>/notes` also checks `activities.create`, so denying it stops a note on every path.
- **A token amo cannot send no longer reads as "could not reach amoCRM".** A token with a character an HTTP header
  cannot carry, such as a line break or a non-Latin letter, now fails before any request with `configuration_error`
  (`account.token-unsendable`): copy the token again and run `session start`.

### Security

- **Search by meaning no longer lets ONNX Runtime report to Microsoft** (cli-core 3.4.1, was 3.2.0). Microsoft's ONNX
  Runtime runs the meaning models once a WireCat tool's `models download` placed them. Its usage telemetry is on by
  default: on Linux and macOS it kept a device id and an event queue in
  `~/.cache/Microsoft/DeveloperTools/.onnxruntime/` (macOS:
  `~/Library/Application Support/Microsoft/DeveloperTools/.onnxruntime/`) and sent usage events to Microsoft. amo
  now turns it off before the runtime loads. A folder written before this release stays until you delete it. Measured
  before and after in
  [cli-testing](https://github.com/WireCatLabs/cli-testing/blob/main/performance/search/onnx-telemetry/README.md).

## 0.8.0 — 30.11.2026

### Fixed

- **AI agents get shorter answers from amo over MCP.** `amo_tools_search` returns at most 5 matches, with full
  arguments for the first 2 only; an exact name with `schema: true` gives a command's whole schema. Records an agent
  reads leave out empty fields. The terminal, `--json` and `--full` answers stay the same. Built on
  @wirecat/cli-core 3.2.0.

## 0.7.0 — 28.11.2026

### Added

- **WireCat Desktop reads amo's sign-in and MCP port from amo itself.** The manifest (`amo --wcat-describe`) now names
  the MCP server's port, 8761, and the sign-in Desktop runs: a long-lived token, typed on stdin. Built on
  `@wirecat/cli-base` 1.2.0.

### Fixed

- `amo guide` puts the example profile `work` in every step, so a step runs as you copy it. The first-sync scenario
  names the one-click sign-in beside the token.
- The guides say that an amoCRM administrator signs in with one click, and that the list of colleagues whose deals a
  sync copies replaces your own.
- amo's package is smaller: it no longer carries its own copy of cli-core. Built on @wirecat/cli-core 3.0.0 and
  @wirecat/cli-base 2.1.1. Needed for the WireCat store version 79 (memo became wcat).

## 0.6.0 — 27.11.2026

### Changed — may break callers

- **amo is built on cli-core 2.0.0.** After its first run the store is at version 78, and only tools on cli-core 2.0
  open it: upgrade every WireCat CLI and WireCat Desktop on this computer together, and stop `serve`, `mcp` and syncs
  while it migrates. The migration keeps a rollback copy first. In `--json`, an agent that wrote a deal's task or
  note is `type: "agent"` where it was `"bot"`, and a sender bot ref is `bot:<id>` where it was `sender-bot:<id>`.

### Fixed

- **A store another process holds is `store.busy`, not a crash** (`@wirecat/cli-core` 1.3.0). When a scheduled sync
  of one profile kept the write lock, a second run failed with SQLite's raw `database is locked` as a bug. It now
  answers `conflict` (exit 15) with the reason `store.busy`.
- The first help screen names `amo session list` (cli-core 1.3.0).

## 0.5.0 — 25.11.2026

### Added

- **`search all` finds deals and leads by the meaning of their notes, calls and tasks**, in other words or another
  language, with the note's excerpt in the hit. `amo work sync --embed` builds the index with a model already
  downloaded (`amo models download embeddinggemma`); until then `search all` says it searched by words only
  (`@wirecat/cli-core` 0.751.0).
- **`people show` and `organizations show` take the `person:<id>` and `organization:<id>` a deal gives.**
- **`sync --embed` and `search all` by meaning** (cli-core 0.751.0). With the `activities` setting on, `sync --embed`
  indexes the copied comments and tasks with a model already downloaded, and `search all` then finds deals by what
  they mean, in Russian or any language, not only by their words. The skill tells an agent to ask by meaning before
  it reads every note.

### Changed — may break callers

- **`synced[].saved` in the `sync` answer counts only rows that changed** (new, different, deleted or back again), so
  a sync with nothing new answers 0.
- **amo is built on cli-core 1.0 and cli-base 1.0.** After its first run the store is at version 74, and only tools
  on cli-core 1.0 open it: upgrade every WireCat CLI on this computer together. The migration keeps a rollback copy,
  and refuses to run when it cannot write one (`store migrate --no-backup` migrates anyway).
- **`sync --rescan` no longer lets a sync mark most of a kind deleted.** It only lists everything again. When the
  guard holds a pass, `sync --allow-deletions <count>` lets it mark at most that many records deleted. The flag is
  for the owner in a terminal; the MCP server does not offer it.
- **An MCP call that names a refused folder answers `permission_error`**, not `validation_error`.

### Fixed

- **A deal moved in the same second its stage-task rules were set opens its task.**
- `search all` lists a name one letter off the one that matched after it, and finds a Latin name typed in Cyrillic
  letters and a Russian name typed in Latin letters, each marked `match: corrected`.
- `people show` and `organizations show` take the `person:<id>` and `organization:<id>` a deal gives.

## 0.4.0 — 24.11.2026

### Changed — may break callers

- **`account remove` and the check against a second sign-in are cli-core's shared CRM ones** (`@wirecat/cli-core`
  0.722.0). The reasons stay `account-remove.account-shared` and `session.duplicate`, with the same details, and a
  dry run still warns. The refusal now says `amoCRM account <host>`.
- **`account remove --delete-data` refuses when amo cannot tell which account another profile holds**
  (`account-remove.account-unknown`, detail `profile`): a profile whose saved sign-in is unreadable and that
  `session start` never remembered. `--keep-data` still removes.
- **`session start` refuses a profile named `files` or `foreign-contacts`** (`profile.reserved`): every account
  shares those folders in the state folder.

### Fixed

- **The install guide quotes amoCRM's refusal for a user who is not an administrator.** The one-click sign-in shows
  that user's account too, and amoCRM refuses under «Разрешить»: «Первичная установка интеграции доступна только
  администраторам аккаунта». The guide said the sign-in listed only the accounts where one is an administrator.

## 0.3.0 — 23.11.2026

### Added

- **Sign in with one click: `amo <profile> session start --host https://<subdomain>.amocrm.ru --one-click`.** The
  browser opens a page on connect.wirecat.dev, a WireCat server in Russia that amoCRM can reach. The person
  chooses the account and clicks «Разрешить», and amoCRM creates a WireCat integration in it. Nobody copies an
  integration ID, a secret key or a token. amoCRM sends the integration's secret key to connect.wirecat.dev, and `amo`
  collects it once. `amo` exchanges the code only with the account `--host` names, and refuses one allowed in another
  account. It keeps and renews the sign-in like `--client-id`. amoCRM lets only an account administrator allow it
  ([amoCRM: the button](https://www.amocrm.ru/developers/content/oauth/button)). amoCRM accounts only for now; Kommo
  signs in with a token.
- **`amo setup` offers «Войти через amoCRM» first to an administrator,** with the token second. WireCat Desktop shows
  the link to open, and waits until access is allowed.
- **`amo setup` asks whether you are an account administrator.** An administrator creates the integration as before.
  A user who is not one gets the request to send an administrator for a long-lived token, a warning that the token
  carries the administrator's rights, and, once connected, how to sync their own deals rather than the administrator's.
  WireCat Desktop shows the same steps. The installation page has the same path under "If you are not an
  administrator".

### Fixed

- **The shared CRM help no longer mentions leads or Bitrix24's fields.** amoCRM has no separate leads: `changes list`,
  `search all` and the other shared commands now describe deals only.
- The setup and the installation page no longer say that anyone can sign in through the integration in the browser:
  amoCRM's guide says it offers that sign-in only on accounts where the person is an administrator
  ([amoCRM: step by step](https://www.amocrm.ru/developers/content/oauth/step-by-step)).

## 0.2.0 — 19.11.2026

### Added

- **`amo guide` lists scenarios for common tasks**, each as commands in order and why: the first sync and the pipeline
  board, keeping the copy up to date, and letting an agent change the CRM without surprises.
- The README opens with the WireCat banner, and the installation page says how WireCat Desktop connects `amo`.

## 0.1.1 — 18.11.2026

### Fixed

- Published from GitHub Actions with npm provenance, so WireCat Desktop installs it: Desktop refuses a built-in tool's
  release that its own repository's workflow did not build, and 0.1.0 was published from a computer.
- The user docs match bitrix24-cli's: MCP and permissions pages, a full start page, `amo <profile> setup` in the
  README's quick start, environment variables in the configuration page, and more troubleshooting rows.

## 0.1.0 — 17.11.2026

### Added

- Started from `@wirecat/cli-template` 0.24.0.
- A `host` profile setting and the WireCat Desktop setup flow for a long-lived token, in English, Russian and Spanish
  (`amo setup`, `src/setup/`); `session start` keeps `host` too.
- On cli-core 0.676.0: a profile reads offline only its own user's deals of a copy another profile on the same account
  made (the administrator's reads stay whole), `organizations create|update --email|--phone` write the company's own
  fields or refuse when the account has none, and `pipelines show --since-time|--until-time` answer a period funnel.
- On cli-core 0.681.0 and cli-base 0.106.0: `setup apply --dry-run` never opens the keyring, and a skill's parts are
  served beside it.
- On cli-core 0.683.0: `changes list` and the digest work on Node 22.16, a note shows once in `changes list`, and
  `config set crm.amocrm:<host>.self` is refused (only a signed-in sync sets the copy's user).
- With `config set crm.amocrm:<host>.activities on`, `sync` copies the tasks, comments and calls on your deals and
  their clients (90 days back at first); `activities list` lists them, `changes list` shows what changed, and
  `schedule command crm-digest --at 08:30 -- changes list --format report` sends a morning digest. A task deleted in
  amoCRM leaves the copy at the next sync. A call keeps no phone number or recording, and the digest prints no note
  text.
- `session start --host <address>` signs in to an amoCRM or Kommo account with a long-lived token, read hidden or from
  stdin and kept in the keyring with the address; `session status --check` shows the account and the user.
- `api list`, `api show` and `api call` reach every operation of the amoCRM API v4 reference, each with its own
  permission key, query parameters in `--params` and the body in `--body`. Own reads and lead, contact and company
  changes are allowed, other reads, writes and deletes ask; conversations, chats, Salesbots, webhooks, widgets,
  calls, adding users and task writes are denied until you allow them.
- Only the account's administrator deletes, sets a field to nothing, unlinks records or reads contacts, companies, notes
  and events through `api call`, whatever the permissions say.
- `sync` copies the deals assigned to you, and to colleagues an administrator chooses, with their pipelines, stage
  history and deletions, and only the contacts and companies on those deals. It narrows its reads with amoCRM's API
  filter add-on when the account has it.
- `deals list`, `show`, `create`, `update`, `move` and `close` work on the copy and write to amoCRM; `close lost`
  takes a loss reason by name. There is no `deals delete`: API v4 cannot delete a deal.
- `people`, `organizations` and `users` read the account live; contacts and companies can be created and changed.
  Someone who is not the administrator sees another user's client's phones and e-mails in at most 100 `show`s a day.
- `session start --client-id <id>` signs in through your own private integration with OAuth, and renews the access
  token itself. The integration's Redirect URI is `https://wirecat.dev/webhooks/apps/amo-callback`.
- `account remove` forgets a profile's sign-in and files; `--delete-data` also deletes the account's copy, and refuses
  while another profile reads the same account (`--dry-run` lists it all and warns).
- `schedule` runs `sync` on a timer.
- `sync` resumes inside a page when a run's request budget ends, and reads clients only by the ids its deals name.
  A colleague's client on none of your deals never enters the copy, and a record restored from amoCRM's trash comes
  back whatever order amoCRM lists the events in.

### Changed — may break callers

- **The MCP Registry entry asks which profiles to serve.** It started `mcp serve --profiles all`, so a client that
  installed the server from the registry reached every account on the computer without the owner choosing. Now
  `--profiles` is a required argument with the example `personal`: the client asks for one profile, a
  comma-separated list or `all`. Why: a CLI never picks an account for the owner
  ([WC-MCP-9](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/mcp.md#wc-mcp-9--a-server-serves-the-profiles-it-is-told-with-one-connection-for-each)). Watch for: a client set up from the old entry keeps `--profiles all` until it is set up again; a
  server added by hand or with `mcp config` does not change.

### Fixed

- A sign-in from `AMO_TOKEN` and `AMO_HOST` now finds its user: each command asks the account whose token it is, as
  `session start` does, so `deals list` and the other reads of the copy show that user's deals instead of none. The
  token is kept nowhere. Under `--offline` nobody is asked, and the reads show none.
