'use client';

import { ImageUploader } from './ImageUploader';
import type { Section } from '@/types/sections';

interface EditableImageSectionProps {
  section: Extract<Section, { type: 'image' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}

const SIZE_CLASSES = {
  small: 'max-w-md',
  medium: 'max-w-2xl',
  large: 'max-w-4xl',
  full: 'max-w-full',
};

export function EditableImageSection({ section, isEditable, onUpdate }: EditableImageSectionProps) {
  const { imageUrl, altText, caption, size } = section.config;

  return (
    <section className="py-12 px-6">
      <div className={`mx-auto ${SIZE_CLASSES[size]}`}>
        {/* Image Display or Upload */}
        {imageUrl ? (
          <div className="relative group">
            <img
              src={imageUrl}
              alt={altText}
              className="w-full h-auto rounded-lg shadow-lg"
            />
            
            {isEditable && (
              <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                <button
                  onClick={() => onUpdate({ ...section, config: { ...section.config, imageUrl: undefined } })}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>
        ) : isEditable ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 bg-gray-50">
            <ImageUploader
              currentImage={imageUrl}
              onUploadComplete={(url) => onUpdate({ ...section, config: { ...section.config, imageUrl: url } })}
              label="Upload Image"
              aspectRatio="landscape"
              maxSizeMB={5}
            />
          </div>
        ) : (
          <div className="bg-gray-100 rounded-lg p-12 text-center text-gray-500">
            <svg className="w-16 h-16 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>No image uploaded</p>
          </div>
        )}

        {/* Caption */}
        {(caption || isEditable) && (
          <div className="mt-4 text-center">
            <p
              className={`text-sm ${caption ? 'text-gray-600' : 'text-gray-400 italic'}`}
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({ ...section, config: { ...section.config, caption: e.currentTarget.textContent || '' } });
              }}
            >
              {caption || (isEditable ? 'Add caption (optional)' : '')}
            </p>
          </div>
        )}

        {/* Edit Hint */}
        {isEditable && !imageUrl && (
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              💡 Tip: Use the uploader above or configure settings in the left panel
            </p>
          </div>
        )}
      </div>
    </section>
  );
}


