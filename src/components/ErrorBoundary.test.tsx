import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

function Broken(): never {
  throw new Error('broken')
}

describe('ErrorBoundary', () => {
  it('offers a safe reload instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(<ErrorBoundary resetKey="json"><Broken /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('当前工具遇到问题')
    expect(screen.getByRole('button', { name: '重新加载工具' })).toBeInTheDocument()
  })
})
