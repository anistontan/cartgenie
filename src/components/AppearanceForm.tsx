'use client';

import { useState } from 'react';

interface AppearanceFormProps {
  shop: any;
  theme: any;
}

const THEME_PRESETS = {
  minimal: {
    primaryColor: '#111827',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    fontFamily: 'Inter, sans-serif',
    borderRadius: '0.5rem',
  },
  poster: {
    primaryColor: '#dc2626',
    backgroundColor: '#fef2f2',
    textColor: '#1c1917',
    fontFamily: 'Georgia, serif',
    borderRadius: '0.25rem',
  },
  classic: {
    primaryColor: '#2563eb',
    backgroundColor: '#f8fafc',
    textColor: '#0f172a',
    fontFamily: 'system-ui, sans-serif',
    borderRadius: '0.375rem',
  },
};

const FONT_OPTIONS = [
  { value: 'Inter, sans-serif', label: 'Modern (Inter)' },
  { value: 'Georgia, serif', label: 'Classic (Georgia)' },
  { value: 'system-ui, sans-serif', label: 'System Default' },
  { value: '"Courier New", monospace', label: 'Monospace' },
];

export function AppearanceForm({ shop, theme }: AppearanceFormProps) {
  const [uploading, setUploading] = useState<'logo' | 'banner' | null>(null);
  const [logoUrl, setLogoUrl] = useState(theme.logoUrl || '');
  const [bannerUrl, setBannerUrl] = useState(theme.bannerUrl || '');

  const handleFileUpload = async (file: File, type: 'logo' | 'banner') => {
    setUploading(type);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('shopId', shop.id);

    try {
      const response = await fetch(`/api/upload/${type}`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        if (type === 'logo') setLogoUrl(data.url);
        else setBannerUrl(data.url);
        
        // Auto-submit form to save URL
        setTimeout(() => {
          document.getElementById('appearance-form')?.requestSubmit();
        }, 100);
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed');
    } finally {
      setUploading(null);
    }
  };

  const applyPreset = (presetName: keyof typeof THEME_PRESETS) => {
    const preset = THEME_PRESETS[presetName];
    (document.getElementById('primaryColor') as HTMLInputElement).value = preset.primaryColor;
    (document.getElementById('backgroundColor') as HTMLInputElement).value =
      preset.backgroundColor;
    (document.getElementById('textColor') as HTMLInputElement).value = preset.textColor;
    (document.getElementById('fontFamily') as HTMLSelectElement).value = preset.fontFamily;
    (document.getElementById('borderRadius') as HTMLInputElement).value = preset.borderRadius;
  };

  return (
    <form id="appearance-form" action="/api/settings/update-appearance" method="POST" className="space-y-6">
      <input type="hidden" name="shopId" value={shop.id} />
      <input type="hidden" name="logoUrl" value={logoUrl} />
      <input type="hidden" name="bannerUrl" value={bannerUrl} />

      {/* Shop Name */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Shop Name</h3>
        <input
          type="text"
          name="shopName"
          defaultValue={shop.name}
          className="w-full border rounded px-3 py-2"
          placeholder="My Awesome Shop"
        />
      </section>

      {/* Logo Upload */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Logo</h3>
        {logoUrl && (
          <div className="mb-3">
            <img src={logoUrl} alt="Logo" className="h-16 object-contain" />
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
          disabled={uploading === 'logo'}
          className="text-sm"
        />
        {uploading === 'logo' && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
        <p className="text-xs text-gray-500 mt-1">Max 2MB • JPG, PNG, WebP</p>
      </section>

      {/* Banner Upload */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Header Banner</h3>
        {bannerUrl && (
          <div className="mb-3">
            <img src={bannerUrl} alt="Banner" className="w-full h-32 object-cover rounded" />
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'banner')}
          disabled={uploading === 'banner'}
          className="text-sm"
        />
        {uploading === 'banner' && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
        <p className="text-xs text-gray-500 mt-1">Max 2MB • Recommended: 1200x400px</p>
      </section>

      {/* Theme Presets */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Quick Themes</h3>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => applyPreset('minimal')}
            className="border rounded p-3 hover:border-gray-400 text-sm"
          >
            <div className="w-full h-8 bg-gray-900 rounded mb-2"></div>
            Minimal
          </button>
          <button
            type="button"
            onClick={() => applyPreset('poster')}
            className="border rounded p-3 hover:border-gray-400 text-sm"
          >
            <div className="w-full h-8 bg-red-600 rounded mb-2"></div>
            Poster
          </button>
          <button
            type="button"
            onClick={() => applyPreset('classic')}
            className="border rounded p-3 hover:border-gray-400 text-sm"
          >
            <div className="w-full h-8 bg-blue-600 rounded mb-2"></div>
            Classic
          </button>
        </div>
      </section>

      {/* Colors */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Colors</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Primary Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                id="primaryColor"
                name="primaryColor"
                defaultValue={theme.primaryColor || '#111827'}
                className="w-12 h-10 rounded"
              />
              <input
                type="text"
                value={theme.primaryColor || '#111827'}
                className="flex-1 border rounded px-3 py-2 text-sm font-mono"
                readOnly
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm mb-1">Background Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                id="backgroundColor"
                name="backgroundColor"
                defaultValue={theme.backgroundColor || '#ffffff'}
                className="w-12 h-10 rounded"
              />
              <input
                type="text"
                value={theme.backgroundColor || '#ffffff'}
                className="flex-1 border rounded px-3 py-2 text-sm font-mono"
                readOnly
              />
            </div>
          </div>
        </div>
      </section>

      {/* Typography */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Typography</h3>
        <label className="block text-sm mb-1">Font Family</label>
        <select
          id="fontFamily"
          name="fontFamily"
          defaultValue={theme.fontFamily || 'Inter, sans-serif'}
          className="w-full border rounded px-3 py-2"
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </select>
      </section>

      {/* Border Radius */}
      <section className="border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Corner Style</h3>
        <input
          type="range"
          id="borderRadius"
          name="borderRadius"
          min="0"
          max="1"
          step="0.125"
          defaultValue={parseFloat(theme.borderRadius || '0.5')}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Sharp</span>
          <span>Rounded</span>
        </div>
      </section>

      {/* Save Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
      >
        Save Changes
      </button>
    </form>
  );
}

