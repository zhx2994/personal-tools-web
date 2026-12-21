import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from './AppShell'

describe('AppShell', () => {
  it('renders breadcrumb navigation in tool view and triggers palette, pin, home, and clear actions', async () => {
    const onNavigate = vi.fn()
    const onOpenPalette = vi.fn()
    const onToggleCurrentPin = vi.fn()
    const onClearLocalData = vi.fn()

    render(
      <AppShell
        activeView="base64"
        isCurrentToolPinned={false}
        onNavigate={onNavigate}
        onOpenPalette={onOpenPalette}
        onToggleCurrentPin={onToggleCurrentPin}
        onClearLocalData={onClearLocalData}
      >
        <div>工作区</div>
      </AppShell>,
    )

    expect(screen.getByText('Base64')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '返回全部工具' }))
    expect(onNavigate).toHaveBeenCalledWith('home')

    await userEvent.click(screen.getByRole('button', { name: '快速切换工具' }))
    expect(onOpenPalette).toHaveBeenCalledOnce()

    await userEvent.click(screen.getByRole('button', { name: '收藏 Base64' }))
    expect(onToggleCurrentPin).toHaveBeenCalledWith('base64')

    await userEvent.click(screen.getByRole('button', { name: '清除本地数据' }))
    expect(onClearLocalData).toHaveBeenCalledOnce()
  })
})
