import { describe, expect, it } from 'vitest'
import {
  parseToolHash,
  parseViewHash,
  toolHash,
  viewHash,
  type ActiveView,
  type ToolId,
} from './hashTool'

describe('tool hash state', () => {
  it.each<[string, ToolId | null]>([
    ['#/json', 'json'],
    ['#/base64', 'base64'],
    ['#/url', 'url'],
    ['#/url-params', 'url-params'],
    ['#/escape', 'escape'],
    ['#/jwt', 'jwt'],
    ['#/hash', 'hash'],
    ['#/diff', 'diff'],
    ['#/timestamp', 'timestamp'],
    ['#/cron', 'cron'],
    ['#/uuid', 'uuid'],
    ['#/unknown', null],
    ['#/', null],
    ['', null],
  ])('parses tool hash %s', (hash, expected) => {
    expect(parseToolHash(hash)).toBe(expected)
  })

  it.each<[string, ActiveView | null]>([
    ['', 'home'],
    ['#', 'home'],
    ['#/', 'home'],
    ['#/json', 'json'],
    ['#/url-params', 'url-params'],
    ['#/unknown', null],
  ])('parses view hash %s', (hash, expected) => {
    expect(parseViewHash(hash)).toBe(expected)
  })

  it('creates stable shareable hashes', () => {
    expect(toolHash('timestamp')).toBe('#/timestamp')
    expect(viewHash('home')).toBe('#/')
    expect(viewHash('json')).toBe('#/json')
  })
})
