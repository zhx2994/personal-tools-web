import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    history.replaceState(null, '', '/')
  })

  it('opens JSON by default and shows the local-processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'JSON' })).toBeInTheDocument()
    expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
  })

  it('clears only personal tool data after confirmation', async () => {
    localStorage.setItem('personal-tools:draft:json', '{"secret":true}')
    localStorage.setItem('personal-tools:draft:url-params', 'secret=true')
    localStorage.setItem('unrelated', 'keep')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await userEvent.click(screen.getAllByRole('button', { name: '清除本地数据' })[0])
    expect(localStorage.getItem('personal-tools:draft:json')).toBeNull()
    expect(localStorage.getItem('personal-tools:draft:url-params')).toBeNull()
    expect(localStorage.getItem('unrelated')).toBe('keep')
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('')
  })

  it('falls back to JSON for an unknown nonempty hash', () => {
    localStorage.setItem('personal-tools:active-tool', 'url')
    history.replaceState(null, '', '/#/unknown')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'JSON' })).toBeInTheDocument()
    expect(location.hash).toBe('#/json')
  })

  it('opens the URL parameters tool from its direct hash', () => {
    history.replaceState(null, '', '/#/url-params')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'URL 参数 ↔ JSON' })).toBeInTheDocument()
    expect(screen.getByLabelText('URL 参数输入')).toBeInTheDocument()
  })
})
