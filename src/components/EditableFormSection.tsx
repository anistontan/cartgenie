'use client';

import { useState } from 'react';
import type { Section } from '@/types/sections';

interface EditableFormSectionProps {
  section: Extract<Section, { type: 'form' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
  hideSubmitButton?: boolean; // Smart button system
}

type FieldType = 'text' | 'email' | 'tel' | 'textarea';

export function EditableFormSection({ section, isEditable, onUpdate, hideSubmitButton = false }: EditableFormSectionProps) {
  const { title, description, fields, submitButtonText, successMessage } = section.config;
  const [submitted, setSubmitted] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);

  const updateField = (fieldId: string, updates: Partial<typeof fields[0]>) => {
    const newFields = fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f));
    onUpdate({ ...section, config: { ...section.config, fields: newFields } });
  };

  const deleteField = (fieldId: string) => {
    if (!confirm('Delete this field?')) return;
    const newFields = fields.filter((f) => f.id !== fieldId);
    onUpdate({ ...section, config: { ...section.config, fields: newFields } });
  };

  const moveField = (fieldId: string, direction: 'up' | 'down') => {
    const index = fields.findIndex((f) => f.id === fieldId);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= fields.length) return;

    const newFields = [...fields];
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    onUpdate({ ...section, config: { ...section.config, fields: newFields } });
  };

  const addField = () => {
    const newField = {
      id: `field-${Date.now()}`,
      label: 'New Field',
      type: 'text' as FieldType,
      required: false,
      placeholder: 'Enter value...',
    };
    onUpdate({ ...section, config: { ...section.config, fields: [...fields, newField] } });
  };

  return (
    <section className="py-16 px-6 bg-white">
      <div className="max-w-2xl mx-auto">
        {/* Title */}
        <h2
          className="text-3xl font-bold mb-4 text-center outline-none"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h2>
        
        {/* Description */}
        <p
          className="text-gray-600 mb-8 text-center whitespace-pre-wrap outline-none"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({
              ...section,
              config: { ...section.config, description: e.currentTarget.textContent || description },
            });
          }}
        >
          {description}
        </p>

        {/* Success Message */}
        {submitted && !isEditable ? (
          <div className="bg-green-100 text-green-800 px-6 py-4 rounded-lg text-center">
            <p>{successMessage}</p>
          </div>
        ) : (
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!isEditable) {
                setSubmitted(true);
              }
            }}
          >
            {/* Form Fields */}
            {fields.map((field, idx) => (
              <div
                key={field.id}
                className={`relative group ${isEditable ? 'border-2 border-transparent hover:border-blue-300 rounded-lg p-3 -m-3' : ''}`}
              >
                {/* Hover Controls (Edit Mode Only) */}
                {isEditable && (
                  <div className="absolute -top-3 right-0 flex gap-1 opacity-0 group-hover:opacity-100 transition bg-white rounded shadow-md p-1">
                    <button
                      type="button"
                      onClick={() => moveField(field.id, 'up')}
                      disabled={idx === 0}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-30"
                      title="Move up"
                    >
                      ⬆️
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(field.id, 'down')}
                      disabled={idx === fields.length - 1}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-30"
                      title="Move down"
                    >
                      ⬇️
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingFieldId(editingFieldId === field.id ? null : field.id)}
                      className="px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 rounded"
                      title="Edit field type"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteField(field.id)}
                      className="px-2 py-1 text-xs bg-red-100 hover:bg-red-200 rounded"
                      title="Delete field"
                    >
                      🗑️
                    </button>
                  </div>
                )}

                {/* Field Type Editor (when ✏️ clicked) */}
                {isEditable && editingFieldId === field.id && (
                  <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={field.type}
                        onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                        className="flex-1 px-2 py-1 border rounded text-sm"
                      >
                        <option value="text">Text</option>
                        <option value="email">Email</option>
                        <option value="tel">Phone Number</option>
                        <option value="textarea">Long Text (Textarea)</option>
                      </select>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateField(field.id, { required: e.target.checked })}
                          className="rounded"
                        />
                        Required
                      </label>
                    </div>
                  </div>
                )}

                {/* Field Label */}
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span
                    contentEditable={isEditable}
                    suppressContentEditableWarning
                    className="outline-none"
                    onBlur={(e) => {
                      updateField(field.id, { label: e.currentTarget.textContent || field.label });
                    }}
                  >
                    {field.label}
                  </span>
                  {field.required && <span className="text-red-600 ml-1">*</span>}
                </label>

                {/* Field Input */}
                {field.type === 'textarea' ? (
                  <textarea
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isEditable}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-pointer"
                    rows={4}
                    onClick={
                      isEditable
                        ? () => {
                            const newPlaceholder = prompt('Edit placeholder:', field.placeholder);
                            if (newPlaceholder !== null) {
                              updateField(field.id, { placeholder: newPlaceholder });
                            }
                          }
                        : undefined
                    }
                    title={isEditable ? 'Click to edit placeholder' : undefined}
                  />
                ) : (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isEditable}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-pointer"
                    onClick={
                      isEditable
                        ? () => {
                            const newPlaceholder = prompt('Edit placeholder:', field.placeholder);
                            if (newPlaceholder !== null) {
                              updateField(field.id, { placeholder: newPlaceholder });
                            }
                          }
                        : undefined
                    }
                    title={isEditable ? 'Click to edit placeholder' : undefined}
                  />
                )}
              </div>
            ))}

            {/* Add Field Button (Edit Mode Only) */}
            {isEditable && (
              <button
                type="button"
                onClick={addField}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition font-medium"
              >
                + Add Field
              </button>
            )}

            {/* Submit Button (hidden if smart button system detects multiple forms) */}
            {!hideSubmitButton && (
              <button
                type="submit"
                disabled={isEditable}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
              >
                <span
                  contentEditable={isEditable}
                  suppressContentEditableWarning
                  className="outline-none"
                  onBlur={(e) => {
                    onUpdate({
                      ...section,
                      config: { ...section.config, submitButtonText: e.currentTarget.textContent || submitButtonText },
                    });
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
          </form>
        )}

        {/* Editing Hint */}
        {isEditable && (
          <div className="mt-6 p-3 bg-gray-50 border rounded-lg text-sm text-gray-600">
            <p className="font-medium mb-1">💡 Editing Tips:</p>
            <ul className="space-y-1 text-xs">
              <li>• Click on labels to edit field names</li>
              <li>• Click on input fields to edit placeholders</li>
              <li>• Hover over fields to see controls (⬆️⬇️✏️🗑️)</li>
              <li>• Click ✏️ to change field type and set required</li>
              <li>• Use "+ Add Field" to add more fields</li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
