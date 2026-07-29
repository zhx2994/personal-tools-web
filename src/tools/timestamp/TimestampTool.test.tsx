import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TimestampTool } from './TimestampTool'

describe('TimestampTool', () => {
  it('converts seconds and labels both units and UTC', async () => {
    render(<TimestampTool />)
    await userEvent.clear(screen.getByLabelText('时间戳输入'))
    await userEvent.type(screen.getByLabelText('时间戳输入'), '1704067200')
    await userEvent.click(screen.getByRole('button', { name: '转换时间戳' }))
    expect(screen.getByText('1704067200 秒')).toBeInTheDocument()
    expect(screen.getByText('1704067200000 毫秒')).toBeInTheDocument()
    expect(screen.getByText(/2024-01-01 00:00:00 UTC/)).toBeInTheDocument()
  })

  it('switches to the detected local time zone without crashing', async () => {
    render(<TimestampTool />)
    await userEvent.selectOptions(screen.getByLabelText('显示时区'), 'local')
    expect(screen.getByText(/当前时间：/)).toHaveTextContent(/时区：本地/)
    expect(screen.getByRole('heading', { name: '时间戳' })).toBeInTheDocument()
  })
})
