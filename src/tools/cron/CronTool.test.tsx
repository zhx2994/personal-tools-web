import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { CronTool } from './CronTool'

describe('CronTool', () => {
  beforeEach(() => localStorage.clear())

  it('parses presets and reports invalid expressions clearly', async () => {
    render(<CronTool />)
    expect(screen.getByText('周一至周五 09:30 执行')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /每天 02:00/ }))
    expect(screen.getByLabelText('Cron 表达式输入')).toHaveValue('0 2 * * *')
    expect(screen.getByText('每天 02:00 执行')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Cron 表达式输入'), { target: { value: '99 * * * *' } })
    expect(screen.getByRole('alert')).toHaveTextContent('分钟字段值无效')
  })
})
