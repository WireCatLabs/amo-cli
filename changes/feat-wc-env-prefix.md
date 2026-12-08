### Changed — may break callers

- **Rename `AMO_*` to `WCAMO_*`.** From this release amo reads only the `WCAMO_` names (`WCAMO_PROFILE`,
  `WCAMO_TOKEN`, `WCAMO_HOST`, `WCAMO_READ_ONLY`, `WCAMO_CONFIG_DIR`, `WCAMO_STATE_DIR`, `WCAMO_AMOCRM_CLIENT_ID`,
  `WCAMO_AMOCRM_CLIENT_SECRET`, …); the old `AMO_*` names do nothing. Rename them in your shell profile, scripts,
  cron jobs and systemd units. Schedules saved before keep running. Restart a running `mcp serve`.
- Built on @wirecat/cli-core 3.19.0 and @wirecat/cli-base 3.4.0 (were 3.17.5 and 3.3.1).
