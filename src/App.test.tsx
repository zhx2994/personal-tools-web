import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    history.replaceState(null, '', '/')
  })

  it('opens the home launcher by default and shows the local-processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '个人工具箱' })).toBeInTheDocument()
    expect(screen.getByText(/所有处理均在当前浏览器中完成/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '打开 JSON' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '打开 时间戳' })).toBeInTheDocument()
  })

  it('clears only personal tool data after confirmation', async () => {
    history.replaceState(null, '', '/#/json')
    localStorage.setItem('personal-tools:draft:json', '{"secret":true}')
    localStorage.setItem('personal-tools:draft:url-params', 'secret=true')
    localStorage.setItem('personal-tools:pinned-tools', '["json"]')
    localStorage.setItem('unrelated', 'keep')
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: '清除本地数据' }))

    expect(localStorage.getItem('personal-tools:draft:json')).toBeNull()
    expect(localStorage.getItem('personal-tools:draft:url-params')).toBeNull()
    expect(localStorage.getItem('personal-tools:pinned-tools')).toBeNull()
    expect(localStorage.getItem('unrelated')).toBe('keep')
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('')
  })

  it('falls back to home launcher for an unknown nonempty hash', () => {
    history.replaceState(null, '', '/#/unknown')
    render(<App />)
    expect(screen.getByRole('heading', { name: '个人工具箱' })).toBeInTheDocument()
    expect(location.hash).toBe('#/')
  })

  it('opens the URL parameters tool from its direct hash and supports Cmd/Ctrl+K switching', async () => {
    history.replaceState(null, '', '/#/url-params')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'URL 参数 ↔ JSON' })).toBeInTheDocument()
    expect(screen.getByLabelText('输入内容')).toBeInTheDocument()

    await userEvent.keyboard('{Control>}k{/Control}')
    const search = screen.getByLabelText('搜索工具')
    await userEvent.type(search, 'base64')
    await userEvent.keyboard('{Enter}')
    expect(location.hash).toBe('#/base64')
  })
})
