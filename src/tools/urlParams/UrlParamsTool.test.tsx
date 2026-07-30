import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { UrlParamsTool } from './UrlParamsTool'

describe('UrlParamsTool', () => {
  beforeEach(() => localStorage.clear())

  it('converts parameters to JSON and exposes the result for copying', async () => {
    render(<UrlParamsTool />)
    fireEvent.change(screen.getByLabelText('URL 参数输入'), {
      target: { value: 'test=1&tag=a&tag=b' },
    })
    await userEvent.click(screen.getByRole('button', { name: '转换为 JSON' }))
    expect(screen.getByLabelText('JSON 输出')).toHaveValue(
      '{\n  "test": "1",\n  "tag": [\n    "a",\n    "b"\n  ]\n}',
    )
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })

  it('switches modes while retaining input and clearing stale state', async () => {
    render(<UrlParamsTool />)
    const input = screen.getByLabelText('URL 参数输入')
    fireEvent.change(input, { target: { value: 'tag=a' } })
    await userEvent.click(screen.getByRole('button', { name: '转换为 JSON' }))
    expect(screen.getByLabelText('JSON 输出')).not.toHaveValue('')

    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('tag=a')
    expect(screen.getByLabelText('URL 参数输出')).toHaveValue('')
    expect(screen.getByRole('button', { name: '转换为 URL 参数' })).toBeInTheDocument()
  })

  it('loads the example for each mode and clears all state', async () => {
    render(<UrlParamsTool />)
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByLabelText('URL 参数输入')).toHaveValue('?name=工具+箱&tag=a&tag=b')

    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('{"name":"工具 箱","tag":["a","b"]}')
    await userEvent.click(screen.getByRole('button', { name: '转换为 URL 参数' }))
    expect(screen.getByLabelText('URL 参数输出')).not.toHaveValue('')

    await userEvent.click(screen.getByRole('button', { name: '清空' }))
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('')
    expect(screen.getByLabelText('URL 参数输出')).toHaveValue('')
  })

  it('keeps invalid JSON input and shows a Chinese error', async () => {
    render(<UrlParamsTool />)
    await userEvent.click(screen.getByRole('button', { name: 'JSON 转 URL 参数' }))
    const input = screen.getByLabelText('JSON 输入')
    fireEvent.change(input, { target: { value: '{"nested":{"value":1}}' } })
    await userEvent.click(screen.getByRole('button', { name: '转换为 URL 参数' }))
    expect(input).toHaveValue('{"nested":{"value":1}}')
    expect(screen.getByRole('alert')).toHaveTextContent('只支持字符串、数字、布尔值、null')
    expect(screen.getByLabelText('URL 参数输出')).toHaveValue('')
  })

  it('runs the active conversion with Ctrl+Enter', async () => {
    render(<UrlParamsTool />)
    const input = screen.getByLabelText('URL 参数输入')
    fireEvent.change(input, { target: { value: 'name=%E5%B7%A5%E5%85%B7+%E7%AE%B1' } })
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true })
    expect(screen.getByLabelText('JSON 输出')).toHaveValue('{\n  "name": "工具 箱"\n}')
  })
})
