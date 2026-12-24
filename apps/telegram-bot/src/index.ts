import { hasPostText, type PostDraft } from '@synco/core'

const draft: PostDraft = { content: 'Привет, Synco!' }
console.log('[telegram-bot] В черновике есть текст:', hasPostText(draft))
