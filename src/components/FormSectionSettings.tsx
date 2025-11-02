'use client';

import { useState } from 'react';
import type { Section } from '@/types/sections';

interface FormSectionSettingsProps {
  section: Extract<Section, { type: 'form' }>;
  onUpdate: (section: Section) => void;
}

const FIELD_TYPES = [
  { value: 'text', label: 'Text (Name, etc.)' },
  { value: 'email', label: 'Email' },
  { value: 'tel', label: 'Phone Number' },
  { value: 'textarea', label: 'Long Text (Message)' },
];

export function FormSectionSettings({ section, onUpdate }: FormSectionSettingsProps) {
  const [addFieldExpanded, setAddFieldExpanded] = useState(false);
  const [newFieldType, setNewFieldType] = useState<'text' | 'email' | 'tel' | 'textarea'>('text');

  const addField = () => {
    const newField = {
      id: `field-${Date.now()}`,
      label: newFieldType === 'text' ? 'Name' : newFieldType === 'email' ? 'Email' : newFieldType === 'tel' ? 'Phone' : 'Message',
      type: newFieldType,
      required: true,
      placeholder: '',
    };

    onUpdate({
      ...section,
      config: {
        ...section.config,
        fields: [...section.config.fields, newField],
      },
    });

    setAddFieldExpanded(false);
  };

  const removeField = (fieldId: string) => {
    onUpdate({
      ...section,
      config: {
        ...section.config,
        fields: section.config.fields.filter(f => f.id !== fieldId),
      },
    });
  };

  const updateField = (fieldId: string, updates: Partial<typeof section.config.fields[0]>) => {
    onUpdate({
      ...section,
      config: {
        ...section.config,
        fields: section.config.fields.map(f => 
          f.id === fieldId ? { ...f, ...updates } : f
        ),
      },
    });
  };

  const moveField = (fieldId: string, direction: 'up' | 'down') => {
    const fields = [...section.config.fields];
    const index = fields.findIndex(f => f.id === fieldId);
    
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === fields.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const [removed] = fields.splice(index, 1);
    fields.splice(newIndex, 0, removed);

    onUpdate({
      ...section,
      config: {
        ...section.config,
        fields,
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Form Title & Description */}
      <div>
        <label className="block text-sm font-medium mb-1">Form Title</label>
        <input
          type="text"
          value={section.config.title}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, title: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Contact Us"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={section.config.description}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, description: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          rows={2}
          placeholder="Fill out the form below..."
        />
      </div>

      {/* Form Fields */}
      <div className="border rounded-lg">
        <div className="px-3 py-2 bg-gray-50 border-b font-medium text-sm">
          Form Fields ({section.config.fields.length})
        </div>
        <div className="p-3 space-y-2">
          {section.config.fields.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-2">No fields yet. Add one below.</p>
          ) : (
            section.config.fields.map((field, index) => (
              <div key={field.id} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(field.id, { label: e.target.value })}
                    className="flex-1 px-2 py-1 border rounded text-sm font-medium"
                    placeholder="Field label"
                  />
                  <button
                    onClick={() => removeField(field.id)}
                    className="ml-2 text-red-600 hover:text-red-700 text-sm"
                    title="Remove field"
                  >
                    🗑️
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <select
                    value={field.type}
                    onChange={(e) => updateField(field.id, { type: e.target.value as any })}
                    className="px-2 py-1 border rounded text-xs"
                  >
                    {FIELD_TYPES.map(ft => (
                      <option key={ft.value} value={ft.value}>{ft.label}</option>
                    ))}
                  </select>

                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) => updateField(field.id, { required: e.target.checked })}
                      className="rounded"
                    />
                    <span>Required</span>
                  </label>
                </div>

                <input
                  type="text"
                  value={field.placeholder || ''}
                  onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                  className="w-full px-2 py-1 border rounded text-xs"
                  placeholder="Placeholder text (optional)"
                />

                <div className="flex gap-1 pt-1">
                  <button
                    onClick={() => moveField(field.id, 'up')}
                    disabled={index === 0}
                    className="px-2 py-1 text-xs border rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move up"
                  >
                    ⬆️
                  </button>
                  <button
                    onClick={() => moveField(field.id, 'down')}
                    disabled={index === section.config.fields.length - 1}
                    className="px-2 py-1 text-xs border rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move down"
                  >
                    ⬇️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Field */}
      <div className="border rounded-lg">
        <button
          onClick={() => setAddFieldExpanded(!addFieldExpanded)}
          className="w-full px-3 py-2 flex items-center justify-between bg-green-50 hover:bg-green-100 transition text-sm font-medium"
        >
          <span>➕ Add Field</span>
          <span>{addFieldExpanded ? '▼' : '▶'}</span>
        </button>
        {addFieldExpanded && (
          <div className="p-3 space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Field Type</label>
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as any)}
                className="w-full px-3 py-2 border rounded text-sm"
              >
                {FIELD_TYPES.map(ft => (
                  <option key={ft.value} value={ft.value}>{ft.label}</option>
                ))}
              </select>
            </div>
            <button
              onClick={addField}
              className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-semibold"
            >
              Add Field
            </button>
          </div>
        )}
      </div>

      {/* Submit Button Text */}
      <div>
        <label className="block text-sm font-medium mb-1">Submit Button Text</label>
        <input
          type="text"
          value={section.config.submitButtonText}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, submitButtonText: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Send Message"
        />
      </div>

      {/* Success Message */}
      <div>
        <label className="block text-sm font-medium mb-1">Success Message</label>
        <input
          type="text"
          value={section.config.successMessage}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, successMessage: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Thank you! We'll get back to you soon."
        />
      </div>
    </div>
  );
}


