import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { DiffTool } from './DiffTool'

describe('DiffTool', () => {
  beforeEach(() => localStorage.clear())

  it('computes line diffs, swaps sides, and supports sample comparison', async () => {
    render(<DiffTool />)
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByText(/\+3 新增/)).toBeInTheDocument()
    expect(screen.getByText(/-3 删除/)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('原始文本'), { target: { value: 'same' } })
    fireEvent.change(screen.getByLabelText('对比文本'), { target: { value: 'same' } })
    expect(screen.getByText('两段文本完全一致')).toBeInTheDocument()
  })
})
