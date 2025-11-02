'use client';

import type { Section } from '@/types/sections';

interface FileUploadSectionSettingsProps {
  section: Extract<Section, { type: 'fileupload' }>;
  onUpdate: (section: Section) => void;
}

const FILE_TYPES = [
  { value: 'image/png', label: 'PNG Images' },
  { value: 'image/jpeg', label: 'JPEG Images' },
  { value: 'image/jpg', label: 'JPG Images' },
  { value: 'application/pdf', label: 'PDF Documents' },
];

export function FileUploadSectionSettings({ section, onUpdate }: FileUploadSectionSettingsProps) {
  const toggleFileType = (fileType: string) => {
    const currentTypes = section.config.acceptedFileTypes;
    const newTypes = currentTypes.includes(fileType)
      ? currentTypes.filter(t => t !== fileType)
      : [...currentTypes, fileType];
    
    onUpdate({ ...section, config: { ...section.config, acceptedFileTypes: newTypes } });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input
          type="text"
          value={section.config.title}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, title: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Upload Payment Proof"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={section.config.description}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, description: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          rows={3}
          placeholder="Instructions for customers..."
        />
      </div>

      <div className="border-t pt-4">
        <label className="block text-sm font-medium mb-2">Accepted File Types</label>
        <div className="space-y-2">
          {FILE_TYPES.map((type) => (
            <label key={type.value} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={section.config.acceptedFileTypes.includes(type.value)}
                onChange={() => toggleFileType(type.value)}
                className="rounded"
              />
              <span>{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Max File Size (MB)
        </label>
        <input
          type="number"
          min="1"
          max="50"
          value={section.config.maxFileSize}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, maxFileSize: parseInt(e.target.value) || 5 } })}
          className="w-full px-3 py-2 border rounded text-sm"
        />
        <p className="text-xs text-gray-500 mt-1">
          Maximum file size customers can upload (1-50 MB)
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Submit Button Text</label>
        <input
          type="text"
          value={section.config.submitButtonText}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, submitButtonText: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Upload Receipt"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Success Message</label>
        <textarea
          value={section.config.successMessage}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, successMessage: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          rows={2}
          placeholder="Thank you message after upload..."
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          <strong>💡 Use Case:</strong> Perfect for QR code payments! Customers can upload screenshots of their payment confirmation.
        </p>
      </div>
    </div>
  );
}


