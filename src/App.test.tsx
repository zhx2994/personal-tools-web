import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

describe('App', () => {
  beforeEach(() => localStorage.clear())

  it('opens JSON by default and shows the local-processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'JSON' })).toBeInTheDocument()
    expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
  })

  it('clears only personal tool data after confirmation', async () => {
    localStorage.setItem('personal-tools:draft:json', '{"secret":true}')
    localStorage.setItem('unrelated', 'keep')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /清除本地数据/ }))
    expect(localStorage.getItem('personal-tools:draft:json')).toBeNull()
    expect(localStorage.getItem('unrelated')).toBe('keep')
    expect(screen.getByLabelText('JSON 输入')).toHaveValue('')
  })
})
