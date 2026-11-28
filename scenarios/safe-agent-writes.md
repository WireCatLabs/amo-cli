---
title: Let an agent change the CRM without surprises
goal: Give an agent your CRM over MCP while the writes that reach clients or cannot be undone stay yours.
steps:
  - run: amo work config set permissions.deals.move readonly
    why: a stage change can start the account's own automation, such as a Salesbot that writes to a client. Over MCP ask does not ask, so ask stops nothing there
  - run: amo work config set permissions.deals.close deny
    why: no agent marks a deal won or lost, whatever it is asked
  - run: amo work mcp add claude-code --permission people.update=deny --allow-writes
    why: add this profile to Claude Code. This server also refuses contact changes, and --allow-writes acknowledges the writes it still offers
  - run: amo work config show
    why: each permission with its level and where it came from
  - run: amo work runs list
    why: what the agent ran, refused writes too
look:
  - the levels of deals.move, deals.close and people.update in config show
  - refused runs in runs list, and which command asked
---

The commands use `work` as the profile, the name you gave the account's sign-in. Put your own name in its place.
At a terminal `ask` still asks before the write. Over MCP nobody is there to answer, so a write at `ask` goes ahead.
Set `readonly` or `deny`, or turn on approval of `amo_write` in the agent client.
