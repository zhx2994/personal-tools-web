import { beforeEach, describe, expect, it } from 'vitest'
import { clearPersonalToolsData, draftKey, readDraft, writeDraft } from './storage'

describe('browser-local storage', () => {
  beforeEach(() => window.localStorage.clear())

  it('stores drafts independently by tool', () => {
    writeDraft('json', '{"ok":true}')
    writeDraft('base64', '你好')
    expect(readDraft('json')).toBe('{"ok":true}')
    expect(readDraft('base64')).toBe('你好')
  })

  it('clears only personal tool keys', () => {
    window.localStorage.setItem('unrelated', 'keep')
    window.localStorage.setItem(draftKey('json'), '{}')
    clearPersonalToolsData()
    expect(window.localStorage.getItem('unrelated')).toBe('keep')
    expect(readDraft('json')).toBe('')
  })
})
