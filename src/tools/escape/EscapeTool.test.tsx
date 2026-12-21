import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { EscapeTool } from './EscapeTool'

describe('EscapeTool', () => {
  beforeEach(() => localStorage.clear())

  it('unescapes JSON log strings and converts Unicode directly', async () => {
    render(<EscapeTool />)
    const input = screen.getByLabelText('输入内容')

    fireEvent.change(input, { target: { value: '"{\\"msg\\":\\"\\u4f60\\u597d\\"}"' } })
    await userEvent.click(screen.getByRole('button', { name: '反转义' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('{"msg":"你好"}')

    fireEvent.change(input, { target: { value: '你好' } })
    await userEvent.click(screen.getByRole('button', { name: '中文 → Unicode' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('\\u4f60\\u597d')
  })
})
