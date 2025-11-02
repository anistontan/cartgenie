'use client';

import type { Section } from '@/types/sections';

interface ImageSectionSettingsProps {
  section: Extract<Section, { type: 'image' }>;
  onUpdate: (section: Section) => void;
}

export function ImageSectionSettings({ section, onUpdate }: ImageSectionSettingsProps) {
  return (
    <div className="space-y-4">
      {section.config.imageUrl && (
        <div className="border rounded-lg overflow-hidden">
          <img
            src={section.config.imageUrl}
            alt="Preview"
            className="w-full h-32 object-cover"
          />
          <div className="p-2 bg-gray-50 text-center">
            <button
              onClick={() => onUpdate({ ...section, config: { ...section.config, imageUrl: undefined } })}
              className="text-sm text-red-600 hover:underline"
            >
              Remove Image
            </button>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Image Size</label>
        <select
          value={section.config.size}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, size: e.target.value as any } })}
          className="w-full px-3 py-2 border rounded text-sm"
        >
          <option value="small">Small (max-width: 28rem)</option>
          <option value="medium">Medium (max-width: 42rem)</option>
          <option value="large">Large (max-width: 56rem)</option>
          <option value="full">Full Width</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Alt Text (for accessibility)</label>
        <input
          type="text"
          value={section.config.altText}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, altText: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Describe the image"
        />
        <p className="text-xs text-gray-500 mt-1">
          Helps screen readers and SEO
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Caption (optional)</label>
        <input
          type="text"
          value={section.config.caption || ''}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, caption: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Add a caption below the image"
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          <strong>💡 Perfect for:</strong> QR codes, payment instructions, banners, logos, or any standalone image.
        </p>
      </div>
    </div>
  );
}


