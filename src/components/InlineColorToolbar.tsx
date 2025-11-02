'use client';

interface InlineColorToolbarProps {
  backgroundColor?: string;
  textColor?: string;
  onBackgroundColorChange: (color: string) => void;
  onTextColorChange: (color: string) => void;
}

export function InlineColorToolbar({
  backgroundColor,
  textColor,
  onBackgroundColorChange,
  onTextColorChange,
}: InlineColorToolbarProps) {
  return (
    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-white border shadow-lg rounded-lg p-3 flex gap-3 items-center z-50">
      <label className="flex items-center gap-2 text-sm">
        <span className="text-gray-700 font-medium">BG:</span>
        <input
          type="color"
          value={backgroundColor || '#ffffff'}
          onChange={(e) => onBackgroundColorChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-gray-700 font-medium">Text:</span>
        <input
          type="color"
          value={textColor || '#000000'}
          onChange={(e) => onTextColorChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border"
        />
      </label>
    </div>
  );
}


