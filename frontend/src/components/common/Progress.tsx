/**
 * iOS-style progress bar component.
 */

interface ProgressProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  color?: 'blue' | 'green' | 'orange' | 'red'
  showLabel?: boolean
  label?: string
}

const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
}

const colorStyles = {
  blue: 'bg-ios-blue',
  green: 'bg-ios-green',
  orange: 'bg-ios-orange',
  red: 'bg-ios-red',
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  color = 'blue',
  showLabel = false,
  label,
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-ios-gray-600 dark:text-ios-gray-400">
            {label || 'Progress'}
          </span>
          <span className="text-sm font-medium text-ios-gray-900 dark:text-white">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div
        className={`
          w-full ${sizeStyles[size]}
          bg-ios-gray-200 dark:bg-ios-gray-700
          rounded-full overflow-hidden
        `}
      >
        <div
          className={`
            ${sizeStyles[size]} ${colorStyles[color]}
            rounded-full
            transition-all duration-300 ease-out
          `}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
