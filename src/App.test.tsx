import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('introduces the personal tools workspace and local processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '个人工具箱' })).toBeInTheDocument()
    expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
  })
})
