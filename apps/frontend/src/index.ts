import { hasPostText, type PostDraft } from '@synco/core'

const draft: PostDraft = { content: 'Привет, Synco!' }
console.log('[frontend] В черновике есть текст:', hasPostText(draft))
