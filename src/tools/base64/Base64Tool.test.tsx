import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { Base64Tool } from './Base64Tool'

describe('Base64 direct actions', () => {
  beforeEach(() => localStorage.clear())

  it('decodes pasted input on the first click, then encodes without changing modes', async () => {
    render(<Base64Tool />)
    const user = userEvent.setup()
    const input = screen.getByLabelText('输入内容')
    await user.click(input)
    await user.paste('5L2g5aW9')
    await userEvent.click(screen.getByRole('button', { name: '解码' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('你好')
    expect(input).toHaveValue('5L2g5aW9')
    fireEvent.change(input, { target: { value: '5bel5YW3' } })
    fireEvent.keyDown(input, { key: 'Enter', metaKey: true })
    expect(screen.getByLabelText('处理结果')).toHaveValue('工具')
    fireEvent.change(input, { target: { value: '你好' } })
    await userEvent.click(screen.getByRole('button', { name: '编码' }))
    expect(screen.getByLabelText('处理结果')).toHaveValue('5L2g5aW9')
    await userEvent.click(screen.getByRole('button', { name: '解码' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('处理结果')).toHaveValue('')
    expect(input).toHaveValue('你好')
  })
})
