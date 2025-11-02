'use client';

import { useState, useEffect, useRef } from 'react';
import { BuilderLayout } from './BuilderLayout';
import { EditableSectionRenderer } from './EditableSectionRenderer';
import type { Section, SectionType } from '@/types/sections';
import { DEFAULT_SECTIONS } from '@/types/sections';

interface CheckoutPageBuilderProps {
  shopId: string;
  shopHandle: string;
  pageId: string;
  initialSections: Section[];
  initialSubmitButtonText?: string;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
}

export function CheckoutPageBuilder({
  shopId,
  shopHandle,
  pageId,
  initialSections,
  initialSubmitButtonText = 'Submit Order',
  setHasUnsavedChanges,
}: CheckoutPageBuilderProps) {
  const [localSections, setLocalSections] = useState<Section[]>(initialSections || []);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [submitButtonText, setSubmitButtonText] = useState(initialSubmitButtonText);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update localSections when initialSections changes (e.g., on page refresh)
  useEffect(() => {
    if (initialSections !== undefined && initialSections !== null) {
      console.log('[CheckoutPageBuilder] Updating sections from initialSections:', initialSections);
      setLocalSections(initialSections);
    }
  }, [initialSections]);

  // Update submitButtonText when initialSubmitButtonText changes
  useEffect(() => {
    if (initialSubmitButtonText) {
      setSubmitButtonText(initialSubmitButtonText);
    }
  }, [initialSubmitButtonText]);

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
            metadataJson: { submitButtonText },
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
  }, [localSections, submitButtonText, hasChanges, pageId, setHasUnsavedChanges]);

  // Checkout-specific section types (all except header)
  const allSectionTypes: SectionType[] = Object.keys(DEFAULT_SECTIONS) as SectionType[];
  const checkoutSectionTypes: SectionType[] = allSectionTypes.filter((type) => type !== 'header');

  const addSection = (type: SectionType) => {
    if (localSections.length >= 10) {
      alert('Maximum 10 sections allowed');
      return;
    }

    // Don't allow header section in checkout
    if (type === 'header') {
      alert('Header section is not available for checkout pages');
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
    setLocalSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, enabled: !s.enabled } : s)));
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
          metadataJson: { submitButtonText },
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
          metadataJson: { submitButtonText },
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
    <BuilderLayout
      sections={localSections}
      selectedSectionId={selectedSectionId}
      onSelectSection={setSelectedSectionId}
      onAddSection={addSection}
      onUpdateSection={updateSection}
      onMoveSection={moveSection}
      onDeleteSection={deleteSection}
      onToggleSection={toggleSection}
      shopHandle={shopHandle}
      onSave={saveDraft}
      onPublish={publish}
      hasChanges={hasChanges}
      isPublished={isPublished}
      previewMode={previewMode}
      onPreviewModeChange={setPreviewMode}
      allowedSectionTypes={checkoutSectionTypes}
    >
      {/* Render all sections */}
      {localSections.length === 0 ? (
        <div className="p-12 text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">💳</div>
            <h2 className="text-2xl font-bold mb-2">Checkout Page</h2>
            <p className="text-gray-600 mb-4">Add sections to collect customer information</p>
          </div>
          <div className="max-w-md mx-auto bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> Add Form sections to collect customer info, File Upload for payment proof,
              and Stripe section for payment integration.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Render all sections using EditableSectionRenderer */}
          <EditableSectionRenderer
            sections={localSections}
            shopHandle={shopHandle}
            onUpdateSection={updateSection}
            onSelectSection={setSelectedSectionId}
            onDeleteSection={deleteSection}
            onMoveSection={moveSection}
            onToggleSection={toggleSection}
            selectedSectionId={selectedSectionId}
            hasExternalMasterButton={true}
          />

          {/* Single Submit Button at Bottom */}
          <section className="py-8 px-6 bg-gray-50 border-t-2">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-lg shadow-md p-6">
                <p className="text-sm text-gray-600 mb-4 text-center">
                  <strong>Submit Button (appears after all sections)</strong>
                </p>
                <button
                  type="button"
                  className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-bold text-xl hover:bg-green-700 transition shadow-lg"
                  disabled={true}
                >
                  <span
                    contentEditable={true}
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newText = e.currentTarget.textContent || 'Submit Order';
                      setSubmitButtonText(newText);
                      setHasChanges(true);
                      setHasUnsavedChanges(true);
                    }}
                  >
                    {submitButtonText}
                  </span>
                </button>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  💡 Click the button text to customize it. This button will collect all form data and file uploads.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </BuilderLayout>
  );
}
