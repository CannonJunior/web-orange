/**
 * Category tabs for file browsing.
 */

import { DataCategory } from '../../api/files'
import {
  PhotoIcon,
  MusicalNoteIcon,
  DocumentIcon,
  MicrophoneIcon,
  ArrowDownTrayIcon,
  BookOpenIcon,
} from '@heroicons/react/24/outline'

interface CategoryTabsProps {
  categories: DataCategory[]
  selectedId?: string | null
  onSelect: (category: DataCategory) => void
}

const categoryIcons: Record<string, typeof PhotoIcon> = {
  photos: PhotoIcon,
  music: MusicalNoteIcon,
  downloads: ArrowDownTrayIcon,
  books: BookOpenIcon,
  recordings: MicrophoneIcon,
  podcasts: MusicalNoteIcon,
}

export function CategoryTabs({ categories, selectedId, onSelect }: CategoryTabsProps) {
  return (
    <div className="flex overflow-x-auto gap-2 pb-2 -mx-4 px-4 scrollbar-hide">
      {categories.map((category) => {
        const Icon = categoryIcons[category.id] || DocumentIcon
        const isSelected = category.id === selectedId

        return (
          <button
            key={category.id}
            onClick={() => onSelect(category)}
            className={`
              flex items-center gap-2 px-4 py-2
              rounded-full whitespace-nowrap
              transition-all
              ${isSelected
                ? 'bg-ios-blue text-white'
                : 'bg-white dark:bg-ios-gray-800 text-ios-gray-700 dark:text-ios-gray-300 hover:bg-ios-gray-100 dark:hover:bg-ios-gray-700'
              }
            `}
          >
            <Icon className="w-5 h-5" />
            <span className="font-medium">{category.name}</span>
          </button>
        )
      })}
    </div>
  )
}
