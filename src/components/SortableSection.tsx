'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Section } from '@/types/sections';

interface SortableSectionProps {
  section: Section;
  label: string;
  icon: string;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}

export function SortableSection({
  section,
  label,
  icon,
  onEdit,
  onDelete,
  onToggle,
}: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border rounded-lg p-3 ${
        section.enabled ? '' : 'opacity-60'
      }`}
    >
      <div className="flex items-center gap-2">
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
        >
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>

        {/* Icon & Label */}
        <div className="flex-1 flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-medium">{label}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-1">
          <button
            onClick={onToggle}
            className="p-1 hover:bg-gray-100 rounded"
            title={section.enabled ? 'Hide' : 'Show'}
          >
            {section.enabled ? '👁️' : '👁️‍🗨️'}
          </button>
          <button
            onClick={onEdit}
            className="p-1 hover:bg-gray-100 rounded"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={onDelete}
            className="p-1 hover:bg-red-100 rounded text-red-600"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}


