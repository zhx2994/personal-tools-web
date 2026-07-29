import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
      setTimeout(() => setState('idle'), 1600)
    } catch {
      setState('error')
    }
  }

  return (
    <div className="copy-wrap">
      <button className="secondary-button" disabled={!value} onClick={copy} aria-label="复制结果">
        {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {state === 'copied' ? '已复制' : '复制'}
      </button>
      {state === 'error' && <span role="alert">无法访问剪贴板，请手动复制。</span>}
    </div>
  )
}
