import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TextToolLayout } from './TextToolLayout'

function renderLayout() {
  const props = {
    title: '测试工具',
    description: '测试大文本工作区',
    inputLabel: '测试输入',
    outputLabel: '测试输出',
    input: 'input content',
    output: 'output content',
    onInputChange: vi.fn(),
    onRun: vi.fn(),
    onClear: vi.fn(),
    onExample: vi.fn(),
    shortcutLabel: '执行测试',
    actions: [{ label: '执行测试', onRun: vi.fn() }],
  }
  render(<TextToolLayout {...props} />)
  return props
}

describe('TextToolLayout', () => {
  it('exposes an accessible keyboard-adjustable split', () => {
    renderLayout()
    const separator = screen.getByRole('separator', { name: '调整输入和输出宽度' })

    expect(separator).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(separator, { key: 'ArrowRight' })
    expect(separator).toHaveAttribute('aria-valuenow', '52')
    fireEvent.keyDown(separator, { key: 'ArrowLeft', shiftKey: true })
    expect(separator).toHaveAttribute('aria-valuenow', '42')
    fireEvent.keyDown(separator, { key: 'Home' })
    expect(separator).toHaveAttribute('aria-valuenow', '25')
    fireEvent.keyDown(separator, { key: 'ArrowLeft', shiftKey: true })
    expect(separator).toHaveAttribute('aria-valuenow', '25')
    fireEvent.keyDown(separator, { key: 'End' })
    expect(separator).toHaveAttribute('aria-valuenow', '75')
    fireEvent.doubleClick(separator)
    expect(separator).toHaveAttribute('aria-valuenow', '50')
  })

  it('focuses and restores either panel without losing content', async () => {
    renderLayout()

    await userEvent.click(screen.getByRole('button', { name: '放大输入面板' }))
    expect(screen.getByLabelText('测试输入')).toHaveValue('input content')
    expect(screen.queryByLabelText('测试输出')).not.toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '恢复输入面板双栏视图' }))
    expect(screen.getByLabelText('测试输出')).toHaveValue('output content')

    await userEvent.click(screen.getByRole('button', { name: '放大输出面板' }))
    expect(screen.queryByLabelText('测试输入')).not.toBeInTheDocument()
    expect(screen.getByLabelText('测试输出')).toHaveValue('output content')
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })

  it('preserves the transform shortcut', () => {
    const props = renderLayout()
    fireEvent.keyDown(screen.getByLabelText('测试输入'), { key: 'Enter', ctrlKey: true })
    expect(props.onRun).toHaveBeenCalledOnce()
  })
})
