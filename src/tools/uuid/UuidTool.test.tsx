import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { UuidTool } from './UuidTool'

describe('UuidTool', () => {
  it('generates UUIDs and switches cleanly to password and API secret modes', async () => {
    render(<UuidTool />)
    expect(screen.getByText('共 5 条')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '随机密码' }))
    expect(screen.getByLabelText('密码长度')).toHaveValue(20)
    expect(screen.getByText('共 5 条')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'API 密钥' }))
    expect(screen.getByLabelText('密钥前缀')).toHaveValue('sk_')
  })
})
