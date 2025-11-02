'use client';

import { useState } from 'react';
import type { SectionType } from '@/types/sections';
import { SECTION_LABELS } from '@/types/sections';

interface BuilderToolbarProps {
  onAddSection: (type: SectionType, position: number) => void;
  onSave: () => void;
  onPublish: () => void;
  hasChanges: boolean;
  isPublished: boolean;
  previewMode: 'desktop' | 'mobile';
  onPreviewModeChange: (mode: 'desktop' | 'mobile') => void;
  sections: any[];
  onJumpToSection: (sectionId: string) => void;
  shopHandle: string;
}

const SECTION_OPTIONS: { type: SectionType; label: string; icon: string }[] = [
  { type: 'header', label: 'Header', icon: '🏷️' },
  { type: 'hero', label: 'Hero Banner', icon: '🎯' },
  { type: 'products', label: 'Products', icon: '🛍️' },
  { type: 'about', label: 'About', icon: '📖' },
  { type: 'testimonials', label: 'Testimonials', icon: '⭐' },
  { type: 'gallery', label: 'Gallery', icon: '🖼️' },
  { type: 'cta', label: 'Contact/CTA', icon: '📞' },
  { type: 'thankyou', label: 'Thank You', icon: '✅' },
];

export function BuilderToolbar({
  onAddSection,
  onSave,
  onPublish,
  hasChanges,
  isPublished,
  previewMode,
  onPreviewModeChange,
  sections,
  onJumpToSection,
  shopHandle,
}: BuilderToolbarProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showSectionsMenu, setShowSectionsMenu] = useState(false);
  const [insertPosition, setInsertPosition] = useState<number | null>(null);

  return (
    <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="px-6 py-3 flex items-center justify-between">
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">CartGenie Builder</h1>
          <div className="h-6 w-px bg-gray-300"></div>
          <span className="text-sm text-gray-600">
            {sections.length} section{sections.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Center: Main Actions */}
        <div className="flex items-center gap-3">
          {/* Add Section */}
          <div className="relative">
            <button
              onClick={() => {
                setShowAddMenu(!showAddMenu);
                setInsertPosition(sections.length); // Default to end
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium transition"
            >
              ➕ Add Section
            </button>
            {showAddMenu && (
              <div className="absolute top-full mt-2 left-0 bg-white border shadow-lg rounded-lg p-3 w-64 z-50">
                <div className="mb-3">
                  <label className="text-xs text-gray-600 mb-2 block">Insert Position:</label>
                  <select
                    value={insertPosition ?? sections.length}
                    onChange={(e) => setInsertPosition(Number(e.target.value))}
                    className="w-full border rounded px-2 py-1 text-sm"
                  >
                    <option value={0}>At the top</option>
                    {sections.map((section, idx) => (
                      <option key={section.id} value={idx + 1}>
                        After {section.type} ({idx + 1})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  {SECTION_OPTIONS.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => {
                        onAddSection(option.type, insertPosition ?? sections.length);
                        setShowAddMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 flex items-center gap-2 text-sm transition"
                    >
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sections List */}
          <div className="relative">
            <button
              onClick={() => setShowSectionsMenu(!showSectionsMenu)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center gap-2 transition"
            >
              📋 Sections
            </button>
            {showSectionsMenu && (
              <div className="absolute top-full mt-2 left-0 bg-white border shadow-lg rounded-lg p-2 w-56 max-h-96 overflow-y-auto z-50">
                {sections.length === 0 ? (
                  <p className="text-sm text-gray-500 p-2">No sections yet</p>
                ) : (
                  sections.map((section, idx) => (
                    <button
                      key={section.id}
                      onClick={() => {
                        onJumpToSection(section.id);
                        setShowSectionsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 text-sm transition flex items-center justify-between"
                    >
                      <span>
                        {idx + 1}. {section.type}
                      </span>
                      {!section.enabled && (
                        <span className="text-xs text-gray-400">(hidden)</span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Preview Toggle */}
          <div className="flex border rounded-lg overflow-hidden">
            <button
              onClick={() => onPreviewModeChange('desktop')}
              className={`px-3 py-2 text-sm ${
                previewMode === 'desktop'
                  ? 'bg-gray-800 text-white'
                  : 'bg-white hover:bg-gray-50'
              } transition`}
            >
              🖥️
            </button>
            <button
              onClick={() => onPreviewModeChange('mobile')}
              className={`px-3 py-2 text-sm ${
                previewMode === 'mobile'
                  ? 'bg-gray-800 text-white'
                  : 'bg-white hover:bg-gray-50'
              } transition`}
            >
              📱
            </button>
          </div>
        </div>

        {/* Right: Save & Publish */}
        <div className="flex items-center gap-3">
          <a
            href={`/${shopHandle}?preview=draft`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
          >
            Preview →
          </a>
          <button
            onClick={onSave}
            disabled={!hasChanges}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition"
          >
            💾 Save Draft
          </button>
          <button
            onClick={onPublish}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition"
          >
            {isPublished ? '✓ Published' : '🚀 Publish'}
          </button>
        </div>
      </div>
    </div>
  );
}

