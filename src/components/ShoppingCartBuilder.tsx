'use client';

import { useState, useEffect, useRef } from 'react';
import { BuilderLayout } from './BuilderLayout';
import { EditableSectionRenderer } from './EditableSectionRenderer';
import type { Section, SectionType } from '@/types/sections';
import { DEFAULT_SECTIONS } from '@/types/sections';

interface ShoppingCartBuilderProps {
  shopId: string;
  shopHandle: string;
  pageId: string;
  initialSections: Section[];
  setHasUnsavedChanges: (hasChanges: boolean) => void;
}

export function ShoppingCartBuilder({
  shopId,
  shopHandle,
  pageId,
  initialSections,
  setHasUnsavedChanges,
}: ShoppingCartBuilderProps) {
  const [localSections, setLocalSections] = useState<Section[]>(initialSections || []);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [hasChanges, setHasChanges] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cart heading (editable)
  const [cartHeading, setCartHeading] = useState('Shopping Cart');

  // Update localSections when initialSections changes (e.g., on page refresh)
  useEffect(() => {
    if (initialSections !== undefined && initialSections !== null) {
      console.log('[ShoppingCartBuilder] Updating sections from initialSections:', initialSections);
      setLocalSections(initialSections);
    }
  }, [initialSections]);

  // Auto-save with debounce when sections change
  useEffect(() => {
    if (!hasChanges) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch(`/api/pages/${pageId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            sectionsJson: localSections,
            metadataJson: { cartHeading } // Store heading in metadata
          }),
        });
        setHasChanges(false);
        setHasUnsavedChanges(false);
        console.log('✅ Auto-saved');
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [localSections, cartHeading, hasChanges, pageId, setHasUnsavedChanges]);

  // Sections allowed in cart page (NO form submission sections)
  const cartAllowedSectionTypes: SectionType[] = [
    'hero',
    'about',
    'testimonials',
    'gallery',
    'cta',
    'image',
  ];

  const addSection = (type: SectionType) => {
    if (localSections.length >= 10) {
      alert('Maximum 10 sections allowed');
      return;
    }

    // Don't allow form submission sections
    const disallowedTypes: SectionType[] = ['form', 'fileupload', 'stripe', 'header', 'products', 'thankyou'];
    if (disallowedTypes.includes(type)) {
      alert('This section type is not available for the shopping cart page');
      return;
    }

    const newId = `section-${type}-${Date.now()}`;
    const defaultConfig = DEFAULT_SECTIONS[type];

    if (!defaultConfig) {
      alert('Section type not supported yet');
      return;
    }

    const newSection: Section = {
      ...defaultConfig,
      id: newId,
      order: localSections.length,
    } as Section;

    setLocalSections((prev) => [...prev, newSection]);
    setSelectedSectionId(newId);
    setHasChanges(true);
    setHasUnsavedChanges(true);

    setTimeout(() => {
      const element = document.getElementById(`section-${newId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const updateSection = (updatedSection: Section) => {
    setLocalSections((prev) => prev.map((s) => (s.id === updatedSection.id ? updatedSection : s)));
    setHasChanges(true);
    setHasUnsavedChanges(true);
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = localSections.findIndex((s) => s.id === id);
    if (index === -1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= localSections.length) return;

    setLocalSections((prev) => {
      const item = prev[index];
      const newPrev = [...prev];
      newPrev.splice(index, 1);
      newPrev.splice(newIndex, 0, item);
      return newPrev.map((s, idx) => ({ ...s, order: idx }));
    });
    setHasChanges(true);
    setHasUnsavedChanges(true);
  };

  const deleteSection = (id: string) => {
    if (!confirm('Are you sure you want to delete this section?')) return;
    setLocalSections((prev) => prev.filter((s) => s.id !== id));
    setSelectedSectionId(null);
    setHasChanges(true);
    setHasUnsavedChanges(true);
  };

  const toggleSection = (sectionId: string) => {
    setLocalSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, enabled: !s.enabled } : s))
    );
    setHasChanges(true);
    setHasUnsavedChanges(true);
  };

  const saveDraft = async () => {
    try {
      await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sectionsJson: localSections,
          metadataJson: { cartHeading }
        }),
      });
      setHasChanges(false);
      setHasUnsavedChanges(false);
      alert('Draft saved!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save draft');
    }
  };

  const publish = async () => {
    try {
      await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sectionsJson: localSections, 
          isPublished: true,
          metadataJson: { cartHeading }
        }),
      });
      setIsPublished(true);
      setHasChanges(false);
      setHasUnsavedChanges(false);
      alert('Page published!');
    } catch (error) {
      console.error('Publish failed:', error);
      alert('Failed to publish page');
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Top Toolbar */}
      <div className="bg-white border-b px-6 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex gap-2">
          <button
            onClick={() => setPreviewMode('desktop')}
            className={`px-3 py-1.5 rounded text-sm ${
              previewMode === 'desktop'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            🖥️ Desktop
          </button>
          <button
            onClick={() => setPreviewMode('mobile')}
            className={`px-3 py-1.5 rounded text-sm ${
              previewMode === 'mobile'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            📱 Mobile
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={saveDraft}
            disabled={!hasChanges}
            className="px-4 py-1.5 bg-gray-600 text-white rounded text-sm font-semibold hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            title="Save your changes as a draft"
          >
            {hasChanges ? '💾 Save Draft' : '✓ Saved'}
          </button>
          <button
            onClick={publish}
            className="px-4 py-1.5 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700 transition"
            title="Publish changes to make them live"
          >
            {isPublished ? '✓ Published' : '🚀 Publish Changes'}
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div
          className={`mx-auto bg-white shadow-lg ${
            previewMode === 'mobile' ? 'w-[375px] h-full' : 'w-full max-w-screen-lg'
          } transition-all duration-300`}
        >
          {/* Fixed Cart Display (always at top) */}
          <section className="py-12 px-6 bg-gray-50 border-b-2">
            <div className="max-w-6xl mx-auto">
              {/* Editable Cart Heading */}
              <h1
                className="text-4xl font-bold mb-8 text-center outline-none"
                contentEditable={true}
                suppressContentEditableWarning
                onBlur={(e) => {
                  const newHeading = e.currentTarget.textContent || 'Shopping Cart';
                  setCartHeading(newHeading);
                  setHasChanges(true);
                  setHasUnsavedChanges(true);
                }}
              >
                {cartHeading}
              </h1>

              {/* Mock Cart Items (fixed layout - not editable) */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="space-y-4">
                  {/* Mock Cart Item 1 */}
                  <div className="flex items-center gap-4 pb-4 border-b">
                    <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center text-gray-400 flex-shrink-0">
                      📦
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">Product Name</h3>
                      <p className="text-sm text-gray-600">Variant: Default</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border rounded">
                        <button className="px-3 py-1 hover:bg-gray-100">−</button>
                        <span className="px-4 py-1 border-x">1</span>
                        <button className="px-3 py-1 hover:bg-gray-100">+</button>
                      </div>
                      <div className="text-right min-w-[100px]">
                        <p className="font-bold text-lg">$99.99</p>
                      </div>
                      <button className="text-red-500 hover:text-red-700 p-2" title="Remove">
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Mock Cart Item 2 */}
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center text-gray-400 flex-shrink-0">
                      📦
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">Another Product</h3>
                      <p className="text-sm text-gray-600">Variant: Blue</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border rounded">
                        <button className="px-3 py-1 hover:bg-gray-100">−</button>
                        <span className="px-4 py-1 border-x">2</span>
                        <button className="px-3 py-1 hover:bg-gray-100">+</button>
                      </div>
                      <div className="text-right min-w-[100px]">
                        <p className="font-bold text-lg">$149.98</p>
                      </div>
                      <button className="text-red-500 hover:text-red-700 p-2" title="Remove">
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>

                {/* Total Card */}
                <div className="mt-6 pt-6 border-t">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg text-gray-600">Subtotal:</span>
                    <span className="text-2xl font-bold">$249.97</span>
                  </div>
                  <button className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 transition">
                    Proceed to Checkout →
                  </button>
                </div>
              </div>

              <p className="text-sm text-gray-500 text-center">
                💡 <em>This cart display is a preview. The actual cart will show real products added by customers.</em>
              </p>
            </div>
          </section>

          {/* Editable Sections Below Cart */}
          <EditableSectionRenderer
            sections={localSections}
            shopHandle={shopHandle}
            onUpdateSection={updateSection}
            onSelectSection={setSelectedSectionId}
            onDeleteSection={deleteSection}
            onMoveSection={moveSection}
            onToggleSection={toggleSection}
            selectedSectionId={selectedSectionId}
          />

          {localSections.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <p className="text-xl mb-4">Add sections below the cart</p>
              <p className="text-sm">Use the left panel to add informational sections (About, Gallery, CTA, etc.)</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

