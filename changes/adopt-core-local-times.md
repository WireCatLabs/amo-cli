### Fixed

- **Times show in your own time zone, with the offset.** Text output printed stored times in UTC with no mark, so a
  task due at 00:30 in Madrid read as the day before. It now prints the computer's zone, as `2026-01-15 00:30 +01:00`,
  and a `--compact` row prints the whole date with its year and offset instead of `06-10 12:33`. A `--json` answer
  keeps every UTC field and adds `<field>_local` beside it, with the zone in `meta.timezone`. Built on
  @wirecat/cli-core 3.9.0 and @wirecat/cli-base 3.2.1 (were 3.6.0 and 3.1.4).
- **`--help` and `commands` are shorter for agents.** The first `--help` screen points to `amo skill show` first, and a
  `commands` list or group help that grows too large prints an index of its groups instead.
