'use client';

import { useState } from 'react';
import type { Section } from '@/types/sections';

interface HeaderSectionSettingsProps {
  section: Extract<Section, { type: 'header' }>;
  onUpdate: (section: Section) => void;
}

export function HeaderSectionSettings({ section, onUpdate }: HeaderSectionSettingsProps) {
  const { navigation, showCart, backgroundColor, textColor } = section.config;
  const [editingNavId, setEditingNavId] = useState<string | null>(null);

  const updateNavigation = (navId: string, updates: { label?: string; url?: string }) => {
    const updatedNav = navigation.map((n) =>
      n.id === navId ? { ...n, ...updates } : n
    );
    onUpdate({ ...section, config: { ...section.config, navigation: updatedNav } });
  };

  const addNavigation = () => {
    const newNav = {
      id: `nav_${Date.now()}`,
      label: 'New Link',
      url: '#',
    };
    onUpdate({ ...section, config: { ...section.config, navigation: [...navigation, newNav] } });
    setEditingNavId(newNav.id);
  };

  const deleteNavigation = (navId: string) => {
    if (navigation.length <= 1) {
      alert('You must have at least one navigation link.');
      return;
    }
    if (!confirm('Delete this navigation link?')) return;
    const updatedNav = navigation.filter((n) => n.id !== navId);
    onUpdate({ ...section, config: { ...section.config, navigation: updatedNav } });
  };

  return (
    <div className="space-y-4">
      {/* Navigation Links Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-gray-700">Navigation Links</h4>
          <button
            onClick={addNavigation}
            className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition"
          >
            + Add Link
          </button>
        </div>

        <div className="space-y-3">
          {navigation.map((nav, index) => (
            <div
              key={nav.id}
              className="border rounded-lg p-3 bg-white hover:border-blue-300 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-500">Link {index + 1}</span>
                {navigation.length > 1 && (
                  <button
                    onClick={() => deleteNavigation(nav.id)}
                    className="text-red-600 text-xs hover:underline"
                  >
                    Delete
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Label</label>
                  <input
                    type="text"
                    value={nav.label}
                    onChange={(e) => updateNavigation(nav.id, { label: e.target.value })}
                    placeholder="Home"
                    className="w-full px-2 py-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">URL</label>
                  <input
                    type="text"
                    value={nav.url || ''}
                    onChange={(e) => updateNavigation(nav.id, { url: e.target.value })}
                    placeholder="/products or https://..."
                    className="w-full px-2 py-1.5 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Use #products, #about, etc. or a full URL
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Show Cart Toggle */}
      <div className="pt-3 border-t">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showCart}
            onChange={(e) => onUpdate({ ...section, config: { ...section.config, showCart: e.target.checked } })}
            className="rounded"
          />
          <span>Show Cart Icon</span>
        </label>
      </div>
    </div>
  );
}

