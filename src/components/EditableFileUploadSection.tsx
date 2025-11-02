'use client';

import { useState } from 'react';
import type { Section } from '@/types/sections';

interface EditableFileUploadSectionProps {
  section: Extract<Section, { type: 'fileupload' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
  hideSubmitButton?: boolean; // Smart button system
}

export function EditableFileUploadSection({ section, isEditable, onUpdate, hideSubmitButton = false }: EditableFileUploadSectionProps) {
  const { title, description, submitButtonText, successMessage, acceptedFileTypes, maxFileSize } = section.config;
  const [uploaded, setUploaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size
      if (file.size > maxFileSize * 1024 * 1024) {
        alert(`File size must be less than ${maxFileSize}MB`);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || isEditable) return;

    // In production, upload to your storage
    // For now, just show success
    setUploaded(true);
  };

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <h2
            className="text-2xl font-bold mb-4"
            contentEditable={isEditable}
            suppressContentEditableWarning
            onBlur={(e) => {
              onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
            }}
          >
            {title}
          </h2>

          <p
            className="text-gray-600 mb-6"
            contentEditable={isEditable}
            suppressContentEditableWarning
            onBlur={(e) => {
              onUpdate({ ...section, config: { ...section.config, description: e.currentTarget.textContent || description } });
            }}
          >
            {description}
          </p>

          {uploaded && !isEditable ? (
            <div className="bg-green-100 border border-green-200 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">✅</div>
              <p className="text-green-800 font-semibold">{successMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept={acceptedFileTypes.join(',')}
                    disabled={isEditable}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100
                      disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Accepted formats: {acceptedFileTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')}
                  {' • '}
                  Max size: {maxFileSize}MB
                </p>
              </div>

              {selectedFile && !isEditable && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Selected:</strong> {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                </div>
              )}

              {/* Submit Button (hidden if smart button system detects multiple forms) */}
              {!hideSubmitButton && (
                <button
                  type="submit"
                  disabled={!selectedFile || isEditable}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <span
                    contentEditable={isEditable && !selectedFile}
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      if (isEditable) {
                        onUpdate({ ...section, config: { ...section.config, submitButtonText: e.currentTarget.textContent || submitButtonText } });
                      }
                    }}
                  >
                    {submitButtonText}
                  </span>
                </button>
              )}

              {/* Hidden Button Indicator */}
              {hideSubmitButton && isEditable && (
                <div className="w-full py-3 px-6 bg-yellow-50 border-2 border-yellow-300 rounded-lg text-center text-sm text-yellow-800">
                  ⚠️ Submit button hidden (multiple form sections detected). Master button at page bottom.
                </div>
              )}

              {isEditable && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-xs text-yellow-800">
                    <strong>💡 Preview mode:</strong> Use the settings panel on the left to configure file upload options.
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

