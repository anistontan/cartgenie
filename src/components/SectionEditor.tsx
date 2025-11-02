'use client';

import { useState } from 'react';
import { SectionLinkPicker } from './SectionLinkPicker';
import type { Section } from '@/types/sections';

interface SectionEditorProps {
  section: Section;
  onSave: (section: Section) => void;
  onClose: () => void;
  shopId: string;
  allSections: Section[];
}

export function SectionEditor({ section, onSave, onClose, shopId, allSections }: SectionEditorProps) {
  const [config, setConfig] = useState(section.config);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...section, config });
  };

  const updateConfig = (key: string, value: any) => {
    setConfig({ ...config, [key]: value });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold">Edit {section.type} Section</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {section.type === 'header' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Shop Name</label>
                <input
                  type="text"
                  value={(config as any).shopName || ''}
                  onChange={(e) => updateConfig('shopName', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Logo URL</label>
                <input
                  type="url"
                  value={(config as any).logoUrl || ''}
                  onChange={(e) => updateConfig('logoUrl', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Background Color</label>
                  <input
                    type="color"
                    value={(config as any).backgroundColor || '#ffffff'}
                    onChange={(e) => updateConfig('backgroundColor', e.target.value)}
                    className="w-full border rounded px-3 py-2 h-10"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Text Color</label>
                  <input
                    type="color"
                    value={(config as any).textColor || '#000000'}
                    onChange={(e) => updateConfig('textColor', e.target.value)}
                    className="w-full border rounded px-3 py-2 h-10"
                  />
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(config as any).showCart || false}
                    onChange={(e) => updateConfig('showCart', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Show Shopping Cart Icon</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Navigation Links</label>
                <div className="space-y-2">
                  {((config as any).navigation || []).map((nav: any, idx: number) => (
                    <div key={nav.id} className="flex gap-2">
                      <input
                        type="text"
                        value={nav.label}
                        onChange={(e) => {
                          const newNav = [...(config as any).navigation];
                          newNav[idx].label = e.target.value;
                          updateConfig('navigation', newNav);
                        }}
                        className="flex-1 border rounded px-3 py-2"
                        placeholder="Label"
                      />
                      <input
                        type="text"
                        value={nav.link}
                        onChange={(e) => {
                          const newNav = [...(config as any).navigation];
                          newNav[idx].link = e.target.value;
                          updateConfig('navigation', newNav);
                        }}
                        className="flex-1 border rounded px-3 py-2"
                        placeholder="Link"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newNav = (config as any).navigation.filter((_: any, i: number) => i !== idx);
                          updateConfig('navigation', newNav);
                        }}
                        className="px-3 py-2 border rounded hover:bg-red-50 text-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const newNav = [...((config as any).navigation || []), { id: Date.now().toString(), label: 'New Link', link: '#' }];
                      updateConfig('navigation', newNav);
                    }}
                    className="w-full px-3 py-2 border rounded hover:bg-gray-50 text-sm"
                  >
                    + Add Navigation Link
                  </button>
                </div>
              </div>
            </div>
          )}

          {section.type === 'hero' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Subtitle</label>
                <input
                  type="text"
                  value={(config as any).subtitle || ''}
                  onChange={(e) => updateConfig('subtitle', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Button Text</label>
                <input
                  type="text"
                  value={(config as any).buttonText || ''}
                  onChange={(e) => updateConfig('buttonText', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <SectionLinkPicker
                sections={allSections}
                currentLink={(config as any).buttonLink || '#'}
                onSelect={(link) => updateConfig('buttonLink', link)}
                label="Button Links To"
              />
            </div>
          )}

          {section.type === 'products' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Product Selection
                </label>
                <p className="text-sm text-gray-600 mb-2">
                  Select up to 6 products to feature (coming soon)
                </p>
                <div className="border rounded p-4 bg-gray-50 text-sm text-gray-500">
                  Product selector will be added here
                </div>
              </div>
            </div>
          )}

          {section.type === 'about' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Content</label>
                <textarea
                  value={(config as any).content || ''}
                  onChange={(e) => updateConfig('content', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  rows={6}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Image Position</label>
                <select
                  value={(config as any).imagePosition || 'right'}
                  onChange={(e) => updateConfig('imagePosition', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          )}

          {section.type === 'testimonials' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Testimonials
                </label>
                <p className="text-sm text-gray-600 mb-2">
                  Add customer testimonials (coming soon)
                </p>
                <div className="border rounded p-4 bg-gray-50 text-sm text-gray-500">
                  Testimonial manager will be added here
                </div>
              </div>
            </div>
          )}

          {section.type === 'gallery' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Images
                </label>
                <p className="text-sm text-gray-600 mb-2">
                  Upload gallery images (coming soon)
                </p>
                <div className="border rounded p-4 bg-gray-50 text-sm text-gray-500">
                  Image uploader will be added here
                </div>
              </div>
            </div>
          )}

          {section.type === 'cta' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={(config as any).description || ''}
                  onChange={(e) => updateConfig('description', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Button Text</label>
                <input
                  type="text"
                  value={(config as any).buttonText || ''}
                  onChange={(e) => updateConfig('buttonText', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <SectionLinkPicker
                sections={allSections}
                currentLink={(config as any).buttonLink || '#'}
                onSelect={(link) => updateConfig('buttonLink', link)}
                label="Button Links To"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Email (optional)</label>
                  <input
                    type="email"
                    value={(config as any).email || ''}
                    onChange={(e) => updateConfig('email', e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone (optional)</label>
                  <input
                    type="tel"
                    value={(config as any).phone || ''}
                    onChange={(e) => updateConfig('phone', e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>
          )}

          {section.type === 'thankyou' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={(config as any).title || ''}
                  onChange={(e) => updateConfig('title', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  value={(config as any).message || ''}
                  onChange={(e) => updateConfig('message', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  rows={4}
                  required
                />
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(config as any).showOrderDetails || false}
                    onChange={(e) => updateConfig('showOrderDetails', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Show Order Details</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Call-to-Action Button Text</label>
                <input
                  type="text"
                  value={(config as any).ctaText || ''}
                  onChange={(e) => updateConfig('ctaText', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Continue Shopping"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Call-to-Action Link</label>
                <input
                  type="text"
                  value={(config as any).ctaLink || ''}
                  onChange={(e) => updateConfig('ctaLink', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="/"
                />
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

