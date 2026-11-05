import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { UrlTool } from './UrlTool'

describe('URL direct actions', () => {
  beforeEach(() => localStorage.clear())

  it('decodes pasted input directly and preserves input when reversing actions', async () => {
    render(<UrlTool />)
    const input = screen.getByLabelText('输入内容')
    fireEvent.change(input, { target: { value: '%E4%BD%A0%E5%A5%BD' } })
    await userEvent.click(screen.getByRole('button', { name: '解码' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('你好')
    fireEvent.change(input, { target: { value: 'a b' } })
    await userEvent.click(screen.getByRole('button', { name: '编码' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('a%20b')
    fireEvent.change(input, { target: { value: '%not-valid' } })
    await userEvent.click(screen.getByRole('button', { name: '解码' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('处理结果')).toHaveValue('')
    expect(input).toHaveValue('%not-valid')
  })
})
