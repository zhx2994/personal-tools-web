import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { writeDraft } from '../state/storage'
import { HomeView } from './HomeView'

describe('HomeView', () => {
  beforeEach(() => localStorage.clear())

  it('filters tools by category and keyword search, and resets empty results', async () => {
    const onOpenTool = vi.fn()
    render(
      <HomeView
        pinnedTools={[]}
        recentTools={['url']}
        storageVersion={0}
        onOpenTool={onOpenTool}
        onTogglePin={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: '打开 JSON' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '打开 时间戳' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /时间日期/ }))
    expect(screen.getByRole('button', { name: '打开 时间戳' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '打开 JSON' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /全部/ }))
    await userEvent.type(screen.getByLabelText('筛选工具'), 'querystring')
    expect(screen.getByRole('button', { name: '打开 URL 参数 ↔ JSON' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '打开 Base64' })).not.toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('筛选工具'))
    await userEvent.type(screen.getByLabelText('筛选工具'), '不存在的工具名')
    expect(screen.getByText('未找到匹配的工具')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '重置筛选' }))
    expect(screen.getByRole('button', { name: '打开 JSON' })).toBeInTheDocument()
  })

  it('surfaces pinned tools, draft indicators, and pin toggle cleanly', async () => {
    writeDraft('json', '{"a":1}')
    const onTogglePin = vi.fn()
    render(
      <HomeView
        pinnedTools={['timestamp']}
        recentTools={[]}
        storageVersion={1}
        onOpenTool={vi.fn()}
        onTogglePin={onTogglePin}
      />,
    )

    expect(screen.getByText('已收藏 · 1')).toBeInTheDocument()
    expect(screen.getByText('草稿')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '收藏 JSON' }))
    expect(onTogglePin).toHaveBeenCalledWith('json')
  })
})
