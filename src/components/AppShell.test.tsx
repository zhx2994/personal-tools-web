import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from './AppShell'

describe('AppShell', () => {
  it('renders every tool and changes the active tool', async () => {
    const onToolChange = vi.fn()
    render(
      <AppShell activeTool="json" onToolChange={onToolChange} onClearLocalData={vi.fn()}>
        <div>工作区</div>
      </AppShell>,
    )
    expect(screen.getAllByText('JSON').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Base64').length).toBeGreaterThan(0)
    expect(screen.getAllByText('URL 参数 ↔ JSON').length).toBeGreaterThan(0)
    await userEvent.click(screen.getByRole('button', { name: /打开 Base64/ }))
    expect(onToolChange).toHaveBeenCalledWith('base64')
    expect(screen.getAllByRole('button', { name: '清除本地数据' })).toHaveLength(2)
  })
})
