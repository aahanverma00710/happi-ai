import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastItem, type ToastTone } from '../hooks/useToast'

const TOAST_DURATION_MS = 4000

const tones: Record<ToastTone | 'notice', string> = {
  info: 'bg-ink text-white',
  success: 'bg-ink text-white',
  error: 'bg-blush text-coral-ink',
  notice: 'bg-lavender text-lavender-ink',
}

interface ToastProps {
  message: string
  tone?: ToastTone | 'notice'
  onDismiss?: () => void
  className?: string
}

export function Toast({ message, tone = 'info', onDismiss, className = '' }: ToastProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${tones[tone]} ${className}`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="-my-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full opacity-70 hover:opacity-100"
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  )
}

/** Global toasts (mutation errors and other app-wide messages). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), [])

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = ++counter.current
      setToasts((prev) => [...prev, { id, message, tone }])
      setTimeout(() => dismiss(id), TOAST_DURATION_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} tone={t.tone} onDismiss={() => dismiss(t.id)} className="shadow-login max-w-md" />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
