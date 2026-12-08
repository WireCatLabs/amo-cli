import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { FAKE_COLLEAGUE_ID, FAKE_USER_ID, type FakeAmo, fakeAmo } from "../testing/fake-amo.js"
import { amo, synced } from "../testing/harness.js"

type Item = Record<string, unknown>
const item = (ran: Awaited<ReturnType<typeof amo>>) => (ran.json() as { item: Item }).item
const error = (ran: Awaited<ReturnType<typeof amo>>) => (ran.json() as { error: Item }).error

const LEAD = 301
const CONTACT = 401
const TEXT = "Example: asked for a discount"
const SETTING = "crm.amocrm:wirecatfake.amocrm.ru.activities"

const config = join(process.env.WCAMO_CONFIG_DIR ?? "", "config.json")
const permit = (permissions: Record<string, string>) => {
  mkdirSync(join(config, ".."), { recursive: true })
  writeFileSync(config, JSON.stringify({ profiles: { work: { permissions } } }))
}
afterEach(() => rmSync(config, { force: true }))

const comment = (subjects: string[], ...more: string[]) => [
  "work",
  "activities",
  "create",
  "comment",
  ...subjects.flatMap((one) => ["--subject", one]),
  "--text",
  TEXT,
  ...more,
  "--json",
]

const posted = (fake: FakeAmo) => fake.calls.filter((one) => one.method === "POST" && one.path.endsWith("/notes"))

const TITLE = "Example: send the offer"
const task = (subject: string, ...more: string[]) => [
  "work",
  "activities",
  "create",
  "task",
  "--subject",
  subject,
  "--title",
  TITLE,
  ...more,
  "--json",
]
const tasksSent = (fake: FakeAmo, method: string) =>
  fake.calls.filter((one) => one.method === method && one.path === "/api/v4/tasks")
const firstTask = (fake: FakeAmo) => ((tasksSent(fake, "POST")[0]?.body ?? []) as Item[])[0] ?? {}

describe("activities create task and activities close", () => {
  it("adds a task to a deal with the title as its text and the date's end as its deadline", async () => {
    const { account, ref } = await synced()
    const ran = await amo(task(ref(LEAD), "--due", "2026-12-20"), { account })
    expect([ran.code, ran.err]).toEqual([0, ""])
    const body = firstTask(account)
    expect(body).toMatchObject({ entity_id: LEAD, entity_type: "leads", text: TITLE })
    expect(body).not.toHaveProperty("task_type_id")
    expect(new Date(Number(body.complete_till) * 1000).getDate()).toBe(20)
    expect(item(ran).activity).toMatchObject({
      external_id: "task:901",
      subject: TITLE,
      done: false,
      on: [{ kind: "deal", external_id: String(LEAD) }],
    })
  })

  it("gives a task without --due the end of today, as a recording's task often has no date", async () => {
    const { account } = await synced()
    const ran = await amo(task(`person:crm:${CONTACT}`), { account })
    expect(ran.code).toBe(0)
    const body = firstTask(account)
    expect(body).toMatchObject({ entity_type: "contacts", entity_id: CONTACT })
    const due = new Date(Number(body.complete_till) * 1000)
    expect([due.toDateString(), due.getHours(), due.getMinutes(), due.getSeconds()]).toEqual([
      new Date().toDateString(),
      23,
      59,
      59,
    ])
  })

  it("refuses --text and a second --subject before anything is sent", async () => {
    const { account, ref } = await synced()
    expect(error(await amo(task(ref(LEAD), "--text", "more"), { account }))).toMatchObject({ param: "--text" })
    const two = await amo(task(ref(LEAD), "--subject", `person:crm:${CONTACT}`), { account })
    expect(error(two)).toMatchObject({ param: "--subject" })
    expect(account.writes()).toBe(0)
  })

  it("stores the task under the id a later sync reads it by, and closes it with a result", async () => {
    const { account, ref } = await synced()
    expect((await amo(["work", "config", "set", SETTING, "on", "--json"], { account })).code).toBe(0)
    const made = await amo(task(ref(LEAD)), { account })
    expect(item(made).stored).toBe(true)
    expect((await amo(["work", "sync", "--json"], { account })).code).toBe(0)
    const shown = item(await amo(["work", "deals", "show", ref(LEAD), "--json"], { account }))
    expect((shown.activities as Item[]).filter((one) => one.subject === TITLE)).toHaveLength(1)
    const closed = await amo(["work", "activities", "close", "task:901", "--json"], { account })
    expect([closed.code, closed.err]).toEqual([0, ""])
    expect(item(closed).activity).toMatchObject({ external_id: "task:901", done: true })
    const bare = await amo(["work", "activities", "close", "601", "--json"], { account })
    expect(item(bare).activity).toMatchObject({ external_id: "task:601", done: true })
    expect(tasksSent(account, "PATCH").map((one) => one.body)).toEqual([
      [{ id: 901, is_completed: true, result: { text: "Done" } }],
      [{ id: 601, is_completed: true, result: { text: "Done" } }],
    ])
  })

  it("assigns the task to --owner, which checks crm.assign-others", async () => {
    const { account, ref } = await synced()
    permit({ "crm.assign-others": "allow" })
    const ran = await amo(task(ref(LEAD), "--owner", String(FAKE_COLLEAGUE_ID)), { account })
    expect([ran.code, ran.err]).toEqual([0, ""])
    expect(firstTask(account)).toMatchObject({ responsible_user_id: FAKE_COLLEAGUE_ID })
  })

  it("a task made but not read back says so, is journaled as sent and is not sent again", async () => {
    const account = fakeAmo({
      perSecond: 10_000,
      routes: {
        "GET /api/v4/tasks/{id}": () =>
          new Response(JSON.stringify({ title: "Scripted", status: 500 }), {
            status: 500,
            headers: { "content-type": "application/problem+json" },
          }),
      },
    })
    const { ref } = await synced(account)
    const ran = await amo(task(ref(LEAD)), { account })
    expect(error(ran)).toMatchObject({ code: "invalid_response", details: { sent: true } })
    expect(String(error(ran).message)).toContain("amoCRM wrote task 901, but reading it back failed")
    expect(String(error(ran).message)).toContain("do not write it again")
    expect(tasksSent(account, "POST")).toHaveLength(1)
  })

  it("closes only a task, and activities.close: deny stops a raw task edit too", async () => {
    const { account } = await synced()
    const note = await amo(["work", "activities", "close", "note:leads:701", "--json"], { account })
    expect(note.code).toBe(2)
    permit({ "activities.close": "deny" })
    const body = JSON.stringify([{ id: 601, is_completed: true, result: { text: "Done" } }])
    const raw = await amo(["work", "api", "call", "PATCH /api/v4/tasks", "--yes", "--body", body, "--json"], {
      account,
    })
    expect(raw.code).toBe(5)
    expect(account.writes()).toBe(0)
  })
})

describe("activities create comment", () => {
  it("adds a common note to a deal and answers it as amoCRM holds it", async () => {
    const { account, ref } = await synced()
    const ran = await amo(comment([ref(LEAD)]), { account })
    expect([ran.code, ran.err]).toEqual([0, ""])
    expect(item(ran).activity).toMatchObject({
      external_id: "note:leads:801",
      kind: "comment",
      body: TEXT,
      done: true,
      on: [{ kind: "deal", external_id: String(LEAD) }],
    })
    expect(posted(account).map(({ path, body }) => ({ path, body }))).toEqual([
      { path: "/api/v4/leads/notes", body: [{ entity_id: LEAD, note_type: "common", params: { text: TEXT } }] },
    ])
  })

  it("reads the note's text from stdin with --text-file -", async () => {
    const { account, ref } = await synced()
    const argv = ["work", "activities", "create", "comment", "--subject", ref(LEAD), "--text-file", "-", "--json"]
    const ran = await amo(argv, { account, stdin: TEXT })
    expect([ran.code, ran.err]).toEqual([0, ""])
    expect(posted(account).map(({ body }) => body)).toEqual([
      [{ entity_id: LEAD, note_type: "common", params: { text: TEXT } }],
    ])
  })

  it("adds a note to a contact by amoCRM's id", async () => {
    const { account } = await synced()
    const ran = await amo(comment([`person:crm:${CONTACT}`]), { account })
    expect(ran.code).toBe(0)
    expect(item(ran).activity).toMatchObject({
      external_id: "note:contacts:801",
      on: [{ kind: "person", external_id: String(CONTACT) }],
    })
    expect(account.data.notes.contacts.at(-1)).toMatchObject({ entity_id: CONTACT, created_by: FAKE_USER_ID })
  })

  it("stores the note under the id a later sync reads it by, so the copy holds it once", async () => {
    const { account, ref } = await synced()
    expect((await amo(["work", "config", "set", SETTING, "on", "--json"], { account })).code).toBe(0)
    const ran = await amo(comment([ref(LEAD)]), { account })
    expect(item(ran).stored).toBe(true)
    expect((await amo(["work", "sync", "--json"], { account })).code).toBe(0)
    const shown = item(await amo(["work", "deals", "show", ref(LEAD), "--json"], { account }))
    const notes = (shown.activities as Item[]).filter((one) => one.body === TEXT)
    expect(notes).toHaveLength(1)
  })

  it("refuses a second --subject, --title, --due and --owner before anything is sent", async () => {
    const { account, ref } = await synced()
    const two = await amo(comment([ref(LEAD), `person:crm:${CONTACT}`]), { account })
    expect(two.code).toBe(2)
    expect(error(two)).toMatchObject({ param: "--subject" })
    const titled = await amo(comment([ref(LEAD)], "--title", "Call"), { account })
    expect(titled.code).toBe(2)
    expect(error(titled)).toMatchObject({ param: "--title" })
    expect(error(await amo(comment([ref(LEAD)], "--due", "2d"), { account }))).toMatchObject({ param: "--due" })
    expect(error(await amo(comment([ref(LEAD)], "--owner", "7001"), { account }))).toMatchObject({ param: "--owner" })
    expect(account.writes()).toBe(0)
  })

  it("a note made but not read back says so, is journaled as sent and is not sent again", async () => {
    const account = fakeAmo({
      perSecond: 10_000,
      routes: {
        "GET /api/v4/leads/notes/{id}": () =>
          new Response(JSON.stringify({ title: "Scripted", status: 500 }), {
            status: 500,
            headers: { "content-type": "application/problem+json" },
          }),
      },
    })
    const { ref } = await synced(account)
    const ran = await amo(comment([ref(LEAD)]), { account })
    expect(error(ran)).toMatchObject({ code: "invalid_response", details: { sent: true } })
    expect(String(error(ran).message)).toContain("amoCRM wrote note 801, but reading it back failed")
    expect(String(error(ran).message)).toContain("do not write it again")
    expect(posted(account)).toHaveLength(1)
  })

  it("a note whose answer is lost is sent once and is outcome_unknown", async () => {
    const { account, ref } = await synced(fakeAmo({ perSecond: 10_000 }))
    account.loseNextWrite()
    const ran = await amo(comment([ref(LEAD)]), { account })
    expect(ran.code).toBe(14)
    expect(posted(account)).toHaveLength(1)
  })

  it("activities.create: deny stops a raw task create too", async () => {
    const { account } = await synced()
    permit({ "activities.create": "deny" })
    const body = JSON.stringify([{ entity_id: LEAD, entity_type: "leads", text: TITLE, complete_till: 1767312000 }])
    const raw = await amo(["work", "api", "call", "POST /api/v4/tasks", "--yes", "--body", body, "--json"], {
      account,
    })
    expect(raw.code).toBe(5)
    expect(account.writes()).toBe(0)
  })

  it("activities.create: deny stops the command and a raw note create alike", async () => {
    const { account, ref } = await synced()
    permit({ "activities.create": "deny" })
    expect((await amo(comment([ref(LEAD)]), { account })).code).toBe(5)
    const body = JSON.stringify([{ entity_id: LEAD, note_type: "common", params: { text: TEXT } }])
    const raw = await amo(["work", "api", "call", "POST /api/v4/leads/notes", "--yes", "--body", body, "--json"], {
      account,
    })
    expect(raw.code).toBe(5)
    expect(account.writes()).toBe(0)
  })
})
