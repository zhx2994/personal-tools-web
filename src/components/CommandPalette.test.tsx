import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommandPalette } from './CommandPalette'

describe('CommandPalette', () => {
  it('filters by keyword and supports keyboard selection and escape', async () => {
    const onSelectView = vi.fn()
    const onClose = vi.fn()

    render(
      <CommandPalette
        open
        activeView="json"
        pinnedTools={['timestamp']}
        recentTools={['json']}
        onClose={onClose}
        onSelectView={onSelectView}
      />,
    )

    const input = screen.getByLabelText('搜索工具')
    await userEvent.type(input, 'epoch')
    expect(screen.getByRole('option', { name: /时间戳/ })).toBeInTheDocument()

    await userEvent.keyboard('{Enter}')
    expect(onSelectView).toHaveBeenCalledWith('timestamp')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on Escape without changing view', async () => {
    const onSelectView = vi.fn()
    const onClose = vi.fn()

    render(
      <CommandPalette
        open
        activeView="home"
        pinnedTools={[]}
        recentTools={[]}
        onClose={onClose}
        onSelectView={onSelectView}
      />,
    )

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
    expect(onSelectView).not.toHaveBeenCalled()
  })
})
