/**
 * File list component.
 */

import { FileInfo } from '../../api/files'
import { EmptyState, Spinner } from '../common'
import { FolderIcon, DocumentIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid'

interface FileListProps {
  files: FileInfo[]
  selectedPaths: string[]
  isLoading?: boolean
  onFileSelect?: (file: FileInfo) => void
  onToggleSelection?: (path: string) => void
}

export function FileList({
  files,
  selectedPaths,
  isLoading,
  onFileSelect,
  onToggleSelection,
}: FileListProps) {
  if (isLoading && files.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <EmptyState
        icon={<FolderIcon className="w-12 h-12" />}
        title="No files found"
        description="This category is empty or not accessible."
      />
    )
  }

  return (
    <div className="bg-white dark:bg-ios-gray-800 rounded-ios overflow-hidden">
      {files.map((file, index) => {
        const isSelected = selectedPaths.includes(file.path)
        const Icon = file.is_directory ? FolderIcon : DocumentIcon

        return (
          <div
            key={file.path}
            className={`
              flex items-center gap-3 px-4 py-3
              ${index > 0 ? 'border-t border-ios-gray-200 dark:border-ios-gray-700' : ''}
              ${isSelected ? 'bg-ios-blue/5' : ''}
              hover:bg-ios-gray-50 dark:hover:bg-ios-gray-700/50
              cursor-pointer transition-colors
            `}
            onClick={() => {
              if (file.is_directory) {
                onFileSelect?.(file)
              } else {
                onToggleSelection?.(file.path)
              }
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                onToggleSelection?.(file.path)
              }}
              className="flex-shrink-0"
            >
              {isSelected ? (
                <CheckCircleSolidIcon className="w-6 h-6 text-ios-blue" />
              ) : (
                <CheckCircleIcon className="w-6 h-6 text-ios-gray-300 dark:text-ios-gray-600" />
              )}
            </button>

            <div className={`
              flex-shrink-0 w-10 h-10 rounded-ios flex items-center justify-center
              ${file.is_directory ? 'bg-ios-blue/10' : 'bg-ios-gray-100 dark:bg-ios-gray-700'}
            `}>
              <Icon className={`w-5 h-5 ${file.is_directory ? 'text-ios-blue' : 'text-ios-gray-500'}`} />
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-medium text-ios-gray-900 dark:text-white truncate">
                {file.name}
              </p>
              <p className="text-sm text-ios-gray-500 dark:text-ios-gray-400">
                {file.is_directory ? 'Folder' : file.size_human || `${file.size} bytes`}
              </p>
            </div>

            {file.is_directory && (
              <svg
                className="w-5 h-5 text-ios-gray-400 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
          </div>
        )
      })}
    </div>
  )
}
