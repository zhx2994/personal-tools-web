import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { JsonTool } from './JsonTool'

describe('JsonTool', () => {
  beforeEach(() => localStorage.clear())

  it('formats JSON and exposes the output for copying', async () => {
    render(<JsonTool />)
    fireEvent.change(screen.getByLabelText('JSON 输入'), { target: { value: '{"ok":true}' } })
    await userEvent.click(screen.getByRole('button', { name: '执行格式化' }))
    expect(screen.getByLabelText('JSON 输出')).toHaveValue('{\n  "ok": true\n}')
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })

  it('keeps the source and shows an error for invalid JSON', async () => {
    render(<JsonTool />)
    const input = screen.getByLabelText('JSON 输入')
    fireEvent.change(input, { target: { value: '{"ok":}' } })
    await userEvent.click(screen.getByRole('button', { name: '执行格式化' }))
    expect(input).toHaveValue('{"ok":}')
    expect(screen.getByRole('alert')).toHaveTextContent('JSON')
  })
})
