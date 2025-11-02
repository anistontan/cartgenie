'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Section, SectionType } from '@/types/sections';
import { SECTION_LABELS } from '@/types/sections';
import { FormSectionSettings } from './FormSectionSettings';
import { StripeSectionSettings } from './StripeSectionSettings';
import { FileUploadSectionSettings } from './FileUploadSectionSettings';
import { ImageSectionSettings } from './ImageSectionSettings';
import { HeaderSectionSettings } from './HeaderSectionSettings';

interface BuilderLayoutProps {
  sections: Section[];
  selectedSectionId: string | null;
  onSelectSection: (id: string | null) => void;
  onAddSection: (type: SectionType) => void;
  onDeleteSection: (id: string) => void;
  onMoveSection: (id: string, direction: 'up' | 'down') => void;
  onToggleSection: (id: string) => void;
  onUpdateSection: (section: Section) => void;
  onSave: () => void;
  onPublish: () => void;
  hasChanges: boolean;
  isPublished: boolean;
  previewMode: 'desktop' | 'mobile';
  onPreviewModeChange: (mode: 'desktop' | 'mobile') => void;
  shopHandle: string;
  children: React.ReactNode;
  allowedSectionTypes?: SectionType[]; // Optional: filter available sections
}

export function BuilderLayout({
  sections,
  selectedSectionId,
  onSelectSection,
  onAddSection,
  onDeleteSection,
  onMoveSection,
  onToggleSection,
  onUpdateSection,
  onSave,
  onPublish,
  hasChanges,
  isPublished,
  previewMode,
  onPreviewModeChange,
  shopHandle,
  children,
  allowedSectionTypes,
}: BuilderLayoutProps) {
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [addSectionExpanded, setAddSectionExpanded] = useState(true);
  const [sectionListExpanded, setSectionListExpanded] = useState(true);
  const [settingsExpanded, setSettingsExpanded] = useState(true);

  const selectedSection = sections.find(s => s.id === selectedSectionId);
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);
  
  // Filter section types if allowedSectionTypes is provided
  const availableSectionTypes = allowedSectionTypes || (Object.keys(SECTION_LABELS) as SectionType[]);

  return (
    <div className="flex h-full">
      {/* Left Panel */}
      <div
        className={`bg-white border-r transition-all duration-300 flex flex-col ${
          leftPanelCollapsed ? 'w-0' : 'w-80'
        } overflow-hidden`}
      >
        {!leftPanelCollapsed && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Add Sections Group */}
            <div className="border rounded-lg">
              <button
                onClick={() => setAddSectionExpanded(!addSectionExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition font-semibold"
              >
                <span>➕ Add Section</span>
                <span>{addSectionExpanded ? '▼' : '▶'}</span>
              </button>
              {addSectionExpanded && (
                <div className="p-3 grid grid-cols-2 gap-2">
                  {availableSectionTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => onAddSection(type)}
                      className="p-3 border rounded-lg hover:border-blue-500 hover:bg-blue-50 text-left transition"
                    >
                      <div className="text-2xl mb-1">{SECTION_LABELS[type].icon}</div>
                      <div className="text-xs font-medium">{SECTION_LABELS[type].label}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Section Settings Group - Now between Add Section and Sections */}
            <div className="border rounded-lg">
              <button
                onClick={() => setSettingsExpanded(!settingsExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition font-semibold"
              >
                <span>⚙️ Settings</span>
                <span>{settingsExpanded ? '▼' : '▶'}</span>
              </button>
              {settingsExpanded && selectedSection && (
                <div className="p-4 space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Section Type</p>
                    <p className="text-sm text-gray-600">
                      {SECTION_LABELS[selectedSection.type].icon} {SECTION_LABELS[selectedSection.type].label}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Visibility</p>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedSection.enabled}
                        onChange={() => onToggleSection(selectedSection.id)}
                        className="rounded"
                      />
                      <span>{selectedSection.enabled ? 'Visible' : 'Hidden'}</span>
                    </label>
                  </div>

                    {/* Color Controls - for sections that support it */}
                    {('backgroundColor' in selectedSection.config || 'textColor' in selectedSection.config) && (
                      <div className="pt-3 border-t">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Colors</h4>
                          <div className="space-y-3">
                            {'backgroundColor' in selectedSection.config && (
                              <div>
                                <label className="block text-xs text-gray-600 mb-1">Background Color</label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={(selectedSection.config as any).backgroundColor || '#ffffff'}
                                    onChange={(e) =>
                                      onUpdateSection({
                                        ...selectedSection,
                                        config: { ...selectedSection.config, backgroundColor: e.target.value },
                                      } as Section)
                                    }
                                    className="w-10 h-10 rounded cursor-pointer border"
                                  />
                                  <input
                                    type="text"
                                    value={(selectedSection.config as any).backgroundColor || '#ffffff'}
                                    onChange={(e) =>
                                      onUpdateSection({
                                        ...selectedSection,
                                        config: { ...selectedSection.config, backgroundColor: e.target.value },
                                      } as Section)
                                    }
                                    className="flex-1 px-2 py-1 border rounded text-sm"
                                    placeholder="#ffffff"
                                  />
                                </div>
                              </div>
                            )}
                            {'textColor' in selectedSection.config && (
                              <div>
                                <label className="block text-xs text-gray-600 mb-1">Text Color</label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="color"
                                    value={(selectedSection.config as any).textColor || '#000000'}
                                    onChange={(e) =>
                                      onUpdateSection({
                                        ...selectedSection,
                                        config: { ...selectedSection.config, textColor: e.target.value },
                                      } as Section)
                                    }
                                    className="w-10 h-10 rounded cursor-pointer border"
                                  />
                                  <input
                                    type="text"
                                    value={(selectedSection.config as any).textColor || '#000000'}
                                    onChange={(e) =>
                                      onUpdateSection({
                                        ...selectedSection,
                                        config: { ...selectedSection.config, textColor: e.target.value },
                                      } as Section)
                                    }
                                    className="flex-1 px-2 py-1 border rounded text-sm"
                                    placeholder="#000000"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Header Section Custom Settings */}
                    {selectedSection.type === 'header' && (
                      <div className="pt-3 border-t">
                        <HeaderSectionSettings
                          section={selectedSection as Extract<Section, { type: 'header' }>}
                          onUpdate={onUpdateSection}
                        />
                      </div>
                    )}

                    {/* Form Section Custom Settings */}
                    {selectedSection.type === 'form' && (
                      <div className="pt-3 border-t">
                        <FormSectionSettings
                          section={selectedSection as Extract<Section, { type: 'form' }>}
                          onUpdate={onUpdateSection}
                        />
                      </div>
                    )}

                    {/* Stripe Section Custom Settings */}
                    {selectedSection.type === 'stripe' && (
                      <div className="pt-3 border-t">
                        <StripeSectionSettings
                          section={selectedSection as Extract<Section, { type: 'stripe' }>}
                          onUpdate={onUpdateSection}
                        />
                      </div>
                    )}

                    {/* File Upload Section Custom Settings */}
                    {selectedSection.type === 'fileupload' && (
                      <div className="pt-3 border-t">
                        <FileUploadSectionSettings
                          section={selectedSection as Extract<Section, { type: 'fileupload' }>}
                          onUpdate={onUpdateSection}
                        />
                      </div>
                    )}

                    {/* Image Section Custom Settings */}
                    {selectedSection.type === 'image' && (
                      <div className="pt-3 border-t">
                        <ImageSectionSettings
                          section={selectedSection as Extract<Section, { type: 'image' }>}
                          onUpdate={onUpdateSection}
                        />
                      </div>
                    )}

                    {/* Generic inline editing tip */}
                    {selectedSection.type !== 'form' && selectedSection.type !== 'stripe' && selectedSection.type !== 'fileupload' && selectedSection.type !== 'image' && (
                      <div className="pt-3 border-t">
                        <p className="text-xs text-gray-500">
                          Click on the section in the preview to edit content inline.
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {settingsExpanded && !selectedSection && (
                  <div className="p-4 text-center">
                    <p className="text-sm text-gray-500">Click on a section in the preview to edit its settings</p>
                  </div>
                )}
              </div>

            {/* Section List Group */}
            <div className="border rounded-lg">
              <button
                onClick={() => setSectionListExpanded(!sectionListExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition font-semibold"
              >
                <span>📋 Sections ({sections.length})</span>
                <span>{sectionListExpanded ? '▼' : '▶'}</span>
              </button>
              {sectionListExpanded && (
                <div className="p-2 space-y-1">
                  {sortedSections.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No sections yet</p>
                  ) : (
                    sortedSections.map((section, index) => (
                      <div
                        key={section.id}
                        className={`p-3 rounded-lg border transition cursor-pointer ${
                          selectedSectionId === section.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        } ${!section.enabled ? 'opacity-50' : ''}`}
                        onClick={() => onSelectSection(section.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span>{SECTION_LABELS[section.type].icon}</span>
                            <span className="text-sm font-medium">{SECTION_LABELS[section.type].label}</span>
                          </div>
                          {!section.enabled && (
                            <span className="text-xs text-gray-500">Hidden</span>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveSection(section.id, 'up');
                            }}
                            disabled={index === 0}
                            className="px-2 py-1 text-xs border rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move up"
                          >
                            ⬆️
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveSection(section.id, 'down');
                            }}
                            disabled={index === sortedSections.length - 1}
                            className="px-2 py-1 text-xs border rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move down"
                          >
                            ⬇️
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSection(section.id);
                            }}
                            className="px-2 py-1 text-xs border rounded hover:bg-gray-100"
                            title={section.enabled ? 'Hide' : 'Show'}
                          >
                            {section.enabled ? '👁️' : '🙈'}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Delete this section?')) {
                                onDeleteSection(section.id);
                              }
                            }}
                            className="px-2 py-1 text-xs border border-red-200 rounded hover:bg-red-50 text-red-600"
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Collapse Toggle */}
        <button
          onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
          className="border-t px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition"
        >
          {leftPanelCollapsed ? '▶ Show Panel' : '◀ Hide Panel'}
        </button>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Toolbar */}
        <div className="bg-white border-b px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => onPreviewModeChange('desktop')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition ${
                  previewMode === 'desktop'
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                🖥️ Desktop
              </button>
              <button
                onClick={() => onPreviewModeChange('mobile')}
                className={`px-3 py-1.5 rounded text-sm font-medium transition ${
                  previewMode === 'mobile'
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                📱 Mobile
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onSave}
              disabled={!hasChanges}
              className="px-4 py-1.5 bg-gray-600 text-white rounded text-sm font-semibold hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Save your changes as a draft (not visible to public)"
            >
              {hasChanges ? '💾 Save Draft' : '✓ Saved'}
            </button>
            <button
              onClick={onPublish}
              className="px-4 py-1.5 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700 transition"
              title="Publish changes to make them live on your shop"
            >
              {isPublished ? '✓ Published' : '🚀 Publish Changes'}
            </button>
            <Link
              href={`/${shopHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition"
              title="View your live shop (shows published version)"
            >
              👁️ View Live
            </Link>
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          <div
            className={`mx-auto bg-white shadow-lg transition-all ${
              previewMode === 'mobile' ? 'max-w-[375px]' : 'w-full'
            }`}
            onClick={() => onSelectSection(null)}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

