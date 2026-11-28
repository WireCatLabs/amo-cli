---
title: First sync and the pipeline board
goal: Copy your deals and their clients into the local store and see where each deal stands.
steps:
  - run: amo work setup
    why: the account's address, then one click in the browser for an amoCRM administrator, or the long-lived token from a private integration, saved only after the account answers
  - run: amo work session status --check
    why: the account and the user the sign-in acts as, and whether that user is an administrator
  - run: amo work sync
    why: copies the pipelines, the deals assigned to you and only the contacts and companies on them, and the next sync takes only the changes
  - run: amo work pipelines show Sales
    why: the pipeline as a board and a funnel, how many deals stand in each stage and how many reached it
  - run: amo work deals list status:open
    why: the open deals with stage, amount and owner, from the store, offline too
look:
  - the user in session status, since a colleague's token copies their deals, not yours
  - warnings in the sync answer, such as a page the account refused
  - the stage where most deals wait
---

The commands use `work` as the profile, the name you gave the account's sign-in. Put your own name in its place.
`Sales` stands for one of your pipelines, and `amo work pipelines list` names them. An administrator can copy
colleagues' deals too, by their user ids: `amo work users list`, then the `unassigned` setting on the settings page.
That list replaces your own, so include your own id. No setting copies the whole CRM, and any other client is read
live with `people` or `organizations`.
