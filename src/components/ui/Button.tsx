'use client'

import { forwardRef, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed select-none'

    const variants = {
      primary: 'bg-[var(--accent)] text-white border-transparent hover:opacity-90 active:scale-[0.98]',
      secondary:
        'bg-[var(--surface)] text-[var(--ink)] border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98]',
      ghost:
        'bg-transparent text-[var(--muted)] border-transparent hover:text-[var(--ink)] hover:bg-[var(--card)]',
    }

    const sizes = {
      sm: 'px-3 py-1.5 text-[var(--text-sm)] rounded-[var(--radius-sm)]',
      md: 'px-5 py-2.5 text-[var(--text-base)] rounded-[var(--radius)]',
      lg: 'px-8 py-3.5 text-[var(--text-lg)] rounded-[var(--radius)] w-full',
    }

    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
