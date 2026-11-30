import { brevoFetch } from "./client"

const LIST_NAME = "SkillsSync Newsletter"

async function newsletterListId(): Promise<number> {
  const fromEnv = Number(process.env.BREVO_NEWSLETTER_LIST_ID)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv

  const data = (await brevoFetch("/contacts/lists?limit=50&offset=0")) as {
    lists?: Array<{ id: number; name: string }>
  }
  const found = data.lists?.find((list) => list.name === LIST_NAME)
  if (found?.id) return found.id

  const folders = (await brevoFetch("/contacts/folders?limit=20&offset=0")) as {
    folders?: Array<{ id: number }>
  }
  const folderId = folders.folders?.[0]?.id ?? 1
  const created = (await brevoFetch("/contacts/lists", {
    method: "POST",
    body: JSON.stringify({ name: LIST_NAME, folderId }),
  })) as { id?: number }
  if (!created?.id) throw new Error("Could not create the SkillsSync Newsletter list")
  return created.id
}

/** Create or update the contact and put them on the campaign list. */
export async function addNewsletterContact(email: string): Promise<void> {
  const listId = await newsletterListId()
  await brevoFetch("/contacts", {
    method: "POST",
    body: JSON.stringify({
      email,
      updateEnabled: true,
      listIds: [listId],
    }),
  })
}
