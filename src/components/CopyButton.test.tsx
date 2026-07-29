import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CopyButton } from './CopyButton'

describe('CopyButton', () => {
  it('reports clipboard denial and leaves manual copying available', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValueOnce(new Error('denied'))
    render(<CopyButton value="保留这段结果" />)

    await userEvent.click(screen.getByRole('button', { name: '复制结果' }))

    expect(screen.getByRole('alert')).toHaveTextContent('无法访问剪贴板，请手动复制。')
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })
})
