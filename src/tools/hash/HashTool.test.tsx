import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { HashTool } from './HashTool'

describe('HashTool', () => {
  beforeEach(() => localStorage.clear())

  it('computes MD5 & SHA-256 live and verifies expected checksum', async () => {
    render(<HashTool />)
    await userEvent.type(screen.getByLabelText('待计算文本'), 'abc')

    await waitFor(() => {
      expect(screen.getByText('900150983cd24fb0d6963f7d28e17f72')).toBeInTheDocument()
      expect(
        screen.getByText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'),
      ).toBeInTheDocument()
    })

    await userEvent.type(
      screen.getByLabelText('期望哈希比对'),
      '900150983cd24fb0d6963f7d28e17f72',
    )
    expect(screen.getByRole('status')).toHaveTextContent('校验通过：与 MD5 结果完全一致')
  })
})
