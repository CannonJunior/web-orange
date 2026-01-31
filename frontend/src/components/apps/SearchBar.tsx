/**
 * Search bar component.
 */

import { useState, useEffect } from 'react'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface SearchBarProps {
  value?: string
  placeholder?: string
  onChange?: (value: string) => void
  onSearch?: (value: string) => void
  debounceMs?: number
}

export function SearchBar({
  value = '',
  placeholder = 'Search...',
  onChange,
  onSearch,
  debounceMs = 300,
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange?.(localValue)
        onSearch?.(localValue)
      }
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [localValue, value, onChange, onSearch, debounceMs])

  const handleClear = () => {
    setLocalValue('')
    onChange?.('')
    onSearch?.('')
  }

  return (
    <div className="relative">
      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ios-gray-400" />
      <input
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="
          w-full pl-10 pr-10 py-2.5
          bg-ios-gray-100 dark:bg-ios-gray-800
          rounded-ios
          text-ios-gray-900 dark:text-white
          placeholder-ios-gray-500
          focus:outline-none focus:ring-2 focus:ring-ios-blue
          transition-shadow
        "
      />
      {localValue && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-ios-gray-200 dark:hover:bg-ios-gray-700"
        >
          <XMarkIcon className="w-4 h-4 text-ios-gray-400" />
        </button>
      )}
    </div>
  )
}
