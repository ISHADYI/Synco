export interface PostDraft {
  content: string
}

export function hasPostText(draft: PostDraft): boolean {
  return draft.content.trim().length > 0
}
