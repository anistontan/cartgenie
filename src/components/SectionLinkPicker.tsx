'use client';

import { useState } from 'react';
import type { Section } from '@/types/sections';

interface SectionLinkPickerProps {
  sections: Section[];
  currentLink: string;
  onSelect: (link: string) => void;
  label?: string;
}

export function SectionLinkPicker({ 
  sections, 
  currentLink, 
  onSelect,
  label = 'Button Link'
}: SectionLinkPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customUrl, setCustomUrl] = useState(currentLink.startsWith('http') ? currentLink : '');

  const sectionLinks = sections
    .filter(s => s.enabled)
    .map(s => ({
      id: s.id,
      label: `${s.type.charAt(0).toUpperCase() + s.type.slice(1)} Section`,
      value: `#${s.type}`,
    }));

  const predefinedLinks = [
    { label: '🏠 Top of page', value: '#' },
    ...sectionLinks,
    { label: '🔗 Custom URL', value: 'custom' },
  ];

  const selectedLabel = 
    currentLink === '#' 
      ? '🏠 Top of page'
      : currentLink === 'custom' || currentLink.startsWith('http')
      ? '🔗 Custom URL'
      : predefinedLinks.find(l => l.value === currentLink)?.label || currentLink;

  return (
    <div className="relative">
      <label className="block text-sm font-medium mb-1">{label}</label>
      
      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 border rounded-lg text-left flex items-center justify-between hover:bg-gray-50 transition"
      >
        <span className="text-sm">{selectedLabel}</span>
        <span className="text-gray-400">{isOpen ? '▲' : '▼'}</span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute top-full mt-1 left-0 w-full bg-white border rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
            {predefinedLinks.map((link) => (
              <button
                key={link.value}
                type="button"
                onClick={() => {
                  if (link.value === 'custom') {
                    // Show custom URL input
                    onSelect('custom');
                  } else {
                    onSelect(link.value);
                  }
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 transition ${
                  currentLink === link.value ? 'bg-blue-50 text-blue-700 font-medium' : ''
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Custom URL Input */}
      {(currentLink === 'custom' || currentLink.startsWith('http')) && (
        <div className="mt-2">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            onBlur={(e) => {
              if (e.target.value) {
                onSelect(e.target.value);
              }
            }}
            placeholder="https://example.com"
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>
      )}
    </div>
  );
}


