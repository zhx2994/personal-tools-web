import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { JwtTool } from './JwtTool'

describe('JwtTool', () => {
  beforeEach(() => localStorage.clear())

  it('decodes sample JWT and shows error for invalid token', async () => {
    render(<JwtTool />)
    await userEvent.click(screen.getByRole('button', { name: '示例' }))
    expect(screen.getByLabelText('JWT Header JSON')).toHaveTextContent('"alg": "HS256"')
    expect(screen.getByLabelText('JWT Payload JSON')).toHaveTextContent('个人工具箱示例')
    expect(screen.getByText(/有效期内/)).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('JWT Token 输入'))
    await userEvent.type(screen.getByLabelText('JWT Token 输入'), 'bad.token')
    expect(screen.getByRole('alert')).toHaveTextContent('3 段')
  })
})
