import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary'

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Main CTA style: white 40px circle with an arrow on the right. */
  withArrow?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-muted disabled:bg-input-line disabled:text-white',
  secondary: 'border border-input-line bg-white text-ink hover:bg-subtle disabled:text-body',
}

export function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function PillButton({ variant = 'primary', withArrow = false, className = '', children, type = 'button', ...rest }: PillButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-3 rounded-full text-[15px] font-semibold transition disabled:cursor-not-allowed ${
        withArrow ? 'py-1 pr-1 pl-6' : 'px-5 py-2'
      } ${variants[variant]} ${className}`}
      {...rest}
    >
      <span>{children}</span>
      {withArrow && (
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink">
          <ArrowIcon />
        </span>
      )}
    </button>
  )
}
