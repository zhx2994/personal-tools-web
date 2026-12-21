import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearPersonalToolsData,
  draftKey,
  hasDraft,
  readDraft,
  readPinnedTools,
  readRecentTools,
  recordRecentTool,
  writeDraft,
  writePinnedTools,
} from './storage'

describe('browser-local storage', () => {
  beforeEach(() => window.localStorage.clear())

  it('stores drafts independently by tool and detects non-empty drafts', () => {
    writeDraft('json', '{"ok":true}')
    writeDraft('base64', '你好')
    writeDraft('url-params', 'test=1')
    expect(readDraft('json')).toBe('{"ok":true}')
    expect(readDraft('base64')).toBe('你好')
    expect(readDraft('url-params')).toBe('test=1')
    expect(hasDraft('json')).toBe(true)
    expect(hasDraft('url')).toBe(false)
  })

  it('stores pinned and recent tool lists cleanly', () => {
    writePinnedTools(['timestamp', 'json'])
    expect(readPinnedTools()).toEqual(['timestamp', 'json'])

    recordRecentTool('json')
    recordRecentTool('url')
    recordRecentTool('json')
    expect(readRecentTools()).toEqual(['json', 'url'])
  })

  it('clears only personal tool keys', () => {
    window.localStorage.setItem('unrelated', 'keep')
    window.localStorage.setItem(draftKey('json'), '{}')
    writePinnedTools(['json'])
    recordRecentTool('base64')

    clearPersonalToolsData()

    expect(window.localStorage.getItem('unrelated')).toBe('keep')
    expect(readDraft('json')).toBe('')
    expect(readPinnedTools()).toEqual([])
    expect(readRecentTools()).toEqual([])
  })
})
