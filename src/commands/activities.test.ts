import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { FAKE_USER_ID, type FakeAmo, fakeAmo } from "../testing/fake-amo.js"
import { amo, synced } from "../testing/harness.js"

type Item = Record<string, unknown>
const item = (ran: Awaited<ReturnType<typeof amo>>) => (ran.json() as { item: Item }).item
const error = (ran: Awaited<ReturnType<typeof amo>>) => (ran.json() as { error: Item }).error

const LEAD = 301
const CONTACT = 401
const TEXT = "Example: asked for a discount"
const SETTING = "crm.amocrm:wirecatfake.amocrm.ru.activities"

const config = join(process.env.AMO_CONFIG_DIR ?? "", "config.json")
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
