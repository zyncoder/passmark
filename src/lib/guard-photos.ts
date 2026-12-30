"use client"

import { openDB, type DBSchema, type IDBPDatabase } from "idb"
import { createClient } from "@/utils/supabase/client"
import { PHOTO_BUCKET } from "./photos"
import { shrinkImage } from "./shrink-image"

/**
 * Small copies of the pass holders' photos, kept on the guard's phone so they
 * show the moment a pass is scanned, with or without a signal. An approved
 * photo never changes under the same path, so a saved copy stays correct.
 */
interface PhotoDB extends DBSchema {
  photos: { key: string; value: Blob }
}

let _db: Promise<IDBPDatabase<PhotoDB>> | null = null
function getDB() {
  _db ??= openDB<PhotoDB>("zonepass-guard-photos", 1, {
    upgrade(db) {
      db.createObjectStore("photos")
    },
  })
  return _db
}

export async function getSavedPhoto(path: string | null): Promise<Blob | undefined> {
  if (!path) return undefined
  return (await getDB()).get("photos", path).catch(() => undefined)
}

// A newer sync or a sign-out stops the download that is still running.
let run = 0

export async function clearPhotos() {
  run++
  await (await getDB()).clear("photos")
}

/** Saves the photos in `paths` and removes all others. Photos that fail are tried again on the next sync. */
export async function savePhotos(paths: string[], onProgress?: (saved: number, total: number) => void) {
  const mine = ++run
  const db = await getDB()
  const wanted = new Set(paths)
  const have = new Set(await db.getAllKeys("photos"))
  for (const path of have) if (!wanted.has(path)) await db.delete("photos", path)

  const missing = [...wanted].filter((path) => !have.has(path))
  let saved = wanted.size - missing.length
  onProgress?.(saved, wanted.size)

  const storage = createClient().storage.from(PHOTO_BUCKET)
  for (let i = 0; i < missing.length && mine === run; i += 50) {
    const { data } = await storage.createSignedUrls(missing.slice(i, i + 50), 600)
    const queue: { path: string | null; signedUrl: string }[] = data ?? []
    const worker = async () => {
      while (queue.length > 0 && mine === run) {
        const { path, signedUrl } = queue.pop()!
        if (!path || !signedUrl) continue
        try {
          const res = await fetch(signedUrl)
          if (!res.ok) continue
          const full = await res.blob()
          const photo = await shrinkImage(full, 480).catch(() => full)
          if (mine !== run) return
          await db.put("photos", photo, path)
          onProgress?.(++saved, wanted.size)
        } catch {
          // Tried again on the next sync.
        }
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()])
  }
}
