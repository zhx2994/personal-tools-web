import { AlertCircle } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  resetKey: string
  children: ReactNode
}

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Tool workspace failed', error, info)
  }

  componentDidUpdate(previousProps: Props) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <section className="recovery" role="alert">
          <div className="recovery-icon" aria-hidden="true">
            <AlertCircle size={20} />
          </div>
          <h1>当前工具遇到问题</h1>
          <p>你的输入仍保存在当前浏览器中。可以重新加载后继续。</p>
          <button type="button" className="primary-button" onClick={() => location.reload()}>
            重新加载工具
          </button>
        </section>
      )
    }
    return this.props.children
  }
}
