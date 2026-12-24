import type { Publication } from './publication'

export type Action = 'draft' | 'schedule'
const keys = { draft: 'synco-publication-draft-v1', schedule: 'synco-scheduled-demo' }
const legacyKeys = { draft: 'synco-draft', schedule: 'synco-scheduled' }
const store = 'posts'

// IndexedDB lets the editor keep original images larger than the localStorage quota.
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('synco-publications', 1)
    req.onupgradeneeded = () => req.result.createObjectStore(store)
    req.onsuccess = () => resolve(req.result)
    req.onerror = req.onblocked = () => reject(new Error('Хранилище недоступно'))
  })
}

export async function connectStorage() {
  let db: IDBDatabase | undefined
  try { db = await openDatabase() } catch { /* Older browsers use localStorage. */ }

  async function get(action: Action): Promise<Publication | undefined> {
    if (db) {
      const req = db.transaction(store).objectStore(store).get(keys[action])
      const saved = await new Promise<Publication | undefined>((resolve, reject) => {
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      if (saved) return saved
    }
    // Keep reading drafts from the first version without replacing intentionally empty fields.
    const raw = localStorage.getItem(keys[action]) ?? localStorage.getItem(legacyKeys[action])
    if (!raw) return
    const saved = JSON.parse(raw)
    const result: Publication = { channel: '', text: '', time: '', date: '', image: '', imageName: '' }
    for (const field of Object.keys(result) as (keyof Publication)[]) {
      if (typeof saved[field] === 'string') result[field] = saved[field]
    }
    if (result.image === '/chess.svg') result.image = './chess.svg'
    else if (!['./chess.jpg', './chess.svg'].includes(result.image) && !result.image.startsWith('data:image/')) {
      result.image = ''
      result.imageName = ''
    }
    return result
  }

  return {
    async restore() { return await get('draft') ?? await get('schedule') },
    async save(action: Action, post: Publication) {
      if (!db) {
        localStorage.setItem(keys[action], JSON.stringify(post))
        return
      }
      const tx = db.transaction(store, 'readwrite')
      tx.objectStore(store).put(post, keys[action])
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = tx.onerror = () => reject(tx.error)
      })
    },
  }
}
export type StorageAdapter = Awaited<ReturnType<typeof connectStorage>>
