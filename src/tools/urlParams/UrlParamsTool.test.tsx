import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { UrlParamsTool } from './UrlParamsTool'

describe('UrlParamsTool', () => {
  beforeEach(() => localStorage.clear())

  it('converts parameters to JSON and exposes the result for copying', async () => {
    render(<UrlParamsTool />)
    fireEvent.change(screen.getByLabelText('输入内容'), {
      target: { value: 'test=1&tag=a&tag=b' },
    })
    await userEvent.click(screen.getByRole('button', { name: 'URL 参数转 JSON' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue(
      '{\n  "test": "1",\n  "tag": [\n    "a",\n    "b"\n  ]\n}',
    )
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })

  it('executes either direction on current input and clears stale results on failure', async () => {
    render(<UrlParamsTool />)
    const input = screen.getByLabelText('输入内容')
    fireEvent.change(input, { target: { value: 'tag=a' } })
    await userEvent.click(screen.getByRole('button', { name: 'URL 参数转 JSON' }))
    expect(screen.getByLabelText('处理结果')).not.toHaveValue('')

    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    expect(input).toHaveValue('tag=a')
    expect(screen.getByLabelText('处理结果')).toHaveValue('')
    expect(screen.getByRole('alert')).toHaveTextContent('JSON')
    fireEvent.change(input, { target: { value: '{"tag":"b"}' } })
    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('tag=b')
  })

  it('loads the example for each mode and clears all state', async () => {
    render(<UrlParamsTool />)
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByLabelText('输入内容')).toHaveValue('?name=工具+箱&tag=a&tag=b')

    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByLabelText('输入内容')).toHaveValue('{"name":"工具 箱","tag":["a","b"]}')
    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    expect(screen.getByLabelText('处理结果')).not.toHaveValue('')

    await userEvent.click(screen.getByRole('button', { name: '清空' }))
    expect(screen.getByLabelText('输入内容')).toHaveValue('')
    expect(screen.getByLabelText('处理结果')).toHaveValue('')
  })

  it('keeps invalid JSON input and shows a Chinese error', async () => {
    render(<UrlParamsTool />)
    const input = screen.getByLabelText('输入内容')
    fireEvent.change(input, { target: { value: '{"nested":{"value":1}}' } })
    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    expect(input).toHaveValue('{"nested":{"value":1}}')
    expect(screen.getByRole('alert')).toHaveTextContent('只支持字符串、数字、布尔值、null')
    expect(screen.getByLabelText('处理结果')).toHaveValue('')
  })

  it('runs the active conversion with Ctrl+Enter', async () => {
    render(<UrlParamsTool />)
    const input = screen.getByLabelText('输入内容')
    fireEvent.change(input, { target: { value: 'name=%E5%B7%A5%E5%85%B7+%E7%AE%B1' } })
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true })
    expect(screen.getByLabelText('处理结果')).toHaveValue('{\n  "name": "工具 箱"\n}')
  })
})
