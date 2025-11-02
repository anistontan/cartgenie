'use client';

interface SectionControlsProps {
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isVisible: boolean;
}

export function SectionControls({
  onMoveUp,
  onMoveDown,
  onDelete,
  onToggleVisibility,
  canMoveUp,
  canMoveDown,
  isVisible,
}: SectionControlsProps) {
  return (
    <div className="absolute top-2 right-2 z-20 bg-white border shadow-lg rounded-lg p-2 flex gap-2">
      <button
        onClick={onMoveUp}
        disabled={!canMoveUp}
        className="p-2 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition"
        title="Move up"
      >
        ⬆️
      </button>
      <button
        onClick={onMoveDown}
        disabled={!canMoveDown}
        className="p-2 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed transition"
        title="Move down"
      >
        ⬇️
      </button>
      <button
        onClick={onToggleVisibility}
        className="p-2 hover:bg-gray-100 rounded transition"
        title={isVisible ? 'Hide section' : 'Show section'}
      >
        {isVisible ? '👁️' : '🙈'}
      </button>
      <div className="w-px bg-gray-300"></div>
      <button
        onClick={onDelete}
        className="p-2 hover:bg-red-100 text-red-600 rounded transition"
        title="Delete section"
      >
        🗑️
      </button>
    </div>
  );
}


