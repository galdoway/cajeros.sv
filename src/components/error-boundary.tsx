import { Component, type ReactNode } from "react"
import { AlertTriangle, RotateCcw } from "lucide-react"

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="h-dvh w-full flex items-center justify-center bg-background px-6">
        <div className="max-w-sm w-full space-y-6 text-center">
          <div className="mx-auto size-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="size-6 text-destructive" />
          </div>

          <div className="space-y-2">
            <h1 className="text-base font-semibold text-foreground">
              Algo salió mal
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              La aplicación encontró un error inesperado. Intentá recargar la página.
            </p>
          </div>

          {this.state.error ? (
            <div className="rounded-lg bg-secondary/50 border border-border/30 px-3 py-2.5 text-left">
              <p className="text-[11px] font-mono text-muted-foreground break-all leading-relaxed">
                {this.state.error.message}
              </p>
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5">
            <button
              onClick={this.handleReload}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <RotateCcw className="size-4" />
              Recargar página
            </button>

            <button
              onClick={this.handleReset}
              className="w-full text-xs font-medium text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Intentar sin recargar
            </button>
          </div>
        </div>
      </div>
    )
  }
}
