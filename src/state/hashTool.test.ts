import { beforeEach, describe, expect, it } from 'vitest'
import { parseToolHash, readStoredTool, toolHash, type ToolId } from './hashTool'

describe('tool hash state', () => {
  beforeEach(() => window.localStorage.clear())

  it.each<[string, ToolId | null]>([
    ['#/json', 'json'],
    ['#/base64', 'base64'],
    ['#/url', 'url'],
    ['#/url-params', 'url-params'],
    ['#/timestamp', 'timestamp'],
    ['#/unknown', null],
    ['', null],
  ])('parses %s', (hash, expected) => {
    expect(parseToolHash(hash)).toBe(expected)
  })

  it('creates a stable shareable hash', () => {
    expect(toolHash('timestamp')).toBe('#/timestamp')
  })

  it('restores a valid last-used tool only when the hash is absent', () => {
    window.localStorage.setItem('personal-tools:active-tool', 'url')
    expect(readStoredTool()).toBe('url')
    window.localStorage.setItem('personal-tools:active-tool', 'unknown')
    expect(readStoredTool()).toBeNull()
  })
})
