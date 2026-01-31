/**
 * iOS-style card component.
 */

import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  hoverable?: boolean
}

export function Card({ children, className = '', onClick, hoverable = false }: CardProps) {
  const isClickable = !!onClick || hoverable

  return (
    <div
      className={`
        bg-white dark:bg-ios-gray-800
        rounded-ios shadow-ios
        ${isClickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  children: ReactNode
  className?: string
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div
      className={`
        px-4 py-3
        border-b border-ios-gray-200 dark:border-ios-gray-700
        ${className}
      `}
    >
      {children}
    </div>
  )
}

interface CardContentProps {
  children: ReactNode
  className?: string
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return <div className={`p-4 ${className}`}>{children}</div>
}

interface CardFooterProps {
  children: ReactNode
  className?: string
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div
      className={`
        px-4 py-3
        border-t border-ios-gray-200 dark:border-ios-gray-700
        ${className}
      `}
    >
      {children}
    </div>
  )
}
