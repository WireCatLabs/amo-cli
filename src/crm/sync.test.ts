import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { MessageStore } from "@wirecat/cli-core"
import { crmSyncContract } from "@wirecat/cli-core/testing"
import { afterEach, describe, it } from "vitest"
import { openAmoStore, PROVIDER } from "../store.js"

const stores: MessageStore[] = []
afterEach(async () => {
  for (const store of stores.splice(0)) await store.close()
})

describe("crmSyncContract over amo's store", () => {
  for (const one of crmSyncContract(async () => {
    const path = join(mkdtempSync(join(tmpdir(), "amo-sync-")), "wirecat.db")
    const store = await openAmoStore({ ...process.env, MESSAGING_STORE: path })
    stores.push(store)
    return { store, account: { provider: PROVIDER.name, account: "example.amocrm.test" } }
  }))
    it(one.name, () => one.run())
})
