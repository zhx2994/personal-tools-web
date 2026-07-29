import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('opens JSON by default and shows the local-processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'JSON' })).toBeInTheDocument()
    expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
  })
})
