---
title: Keep the copy up to date
goal: Have the local store follow the account on its own, and search it beside your other WireCat tools.
steps:
  - run: amo work schedule command crm --every 1h -- sync
    why: a timer on this computer that runs sync every hour and reads only what changed
  - run: amo work schedule list
    why: the schedule, when it runs next and how its last run went
  - run: amo work store status
    why: how far each kind's sync is, how many records are stored and when it last ran
  - run: amo work search all invoice
    why: stored deals beside your messages, notes and meetings from other WireCat tools
look:
  - a schedule whose last run failed
  - a kind in store status that is partial, which the next sync goes on with
---

The commands use `work` as the profile, the name you gave the account's sign-in. Put your own name in its place.
`amo work sync --rescan` reads everything again, every id too, when the copy looks wrong.
