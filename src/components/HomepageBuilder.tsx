'use client';

import { useState, useEffect, useRef } from 'react';
import { BuilderLayout } from './BuilderLayout';
import { EditableSectionRenderer } from './EditableSectionRenderer';
import type { Section, SectionType } from '@/types/sections';
import { DEFAULT_SECTIONS } from '@/types/sections';

interface HomepageBuilderProps {
  shopId: string;
  shopHandle: string;
  pageId: string;
  initialSections: Section[];
}

function createStarterTemplate(): Section[] {
  return [
    { ...DEFAULT_SECTIONS.header, id: 'section-header-default', order: 0 } as Section,
    { ...DEFAULT_SECTIONS.hero, id: 'section-hero-default', order: 1 } as Section,
    { ...DEFAULT_SECTIONS.products, id: 'section-products-default', order: 2 } as Section,
  ];
}

export function HomepageBuilder({ shopId, shopHandle, pageId, initialSections }: HomepageBuilderProps) {
  // Use initialSections as-is, even if empty. Only create starter template if undefined/null
  const sections = initialSections !== undefined && initialSections !== null 
    ? initialSections 
    : createStarterTemplate();
  const [localSections, setLocalSections] = useState<Section[]>(sections);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [hasChanges, setHasChanges] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update localSections when initialSections changes (e.g., on page refresh)
  useEffect(() => {
    if (initialSections !== undefined && initialSections !== null) {
      setLocalSections(initialSections);
    }
  }, [initialSections]);

  // Auto-save with debounce when sections change
  useEffect(() => {
    if (!hasChanges) return;

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set new timeout for auto-save (2 seconds after last change)
    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch(`/api/pages/${pageId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sectionsJson: localSections }),
        });
        setHasChanges(false);
        console.log('✅ Auto-saved');
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, 2000);

    // Cleanup
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [localSections, hasChanges, pageId]);

  const addSection = (type: SectionType) => {
    if (localSections.length >= 10) {
      alert('Maximum 10 sections allowed');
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

    // Scroll to new section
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
  };

  const deleteSection = (sectionId: string) => {
    setLocalSections((prev) => prev.filter((s) => s.id !== sectionId).map((s, idx) => ({ ...s, order: idx })));
    setSelectedSectionId(null);
    setHasChanges(true);
  };

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    setLocalSections((prev) => {
      const index = prev.findIndex((s) => s.id === sectionId);
      if (index === -1) return prev;

      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === prev.length - 1) return prev;

      const newIndex = direction === 'up' ? index - 1 : index + 1;
      const item = prev[index];
      const newPrev = [...prev];
      newPrev.splice(index, 1);
      newPrev.splice(newIndex, 0, item);
      return newPrev.map((s, idx) => ({ ...s, order: idx }));
    });
    setHasChanges(true);
  };

  const toggleSection = (sectionId: string) => {
    setLocalSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, enabled: !s.enabled } : s))
    );
    setHasChanges(true);
  };

  const saveDraft = async () => {
    try {
      console.log('💾 Saving draft...', { pageId, sectionCount: localSections.length });
      const response = await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionsJson: localSections }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Save failed');
      }
      
      const result = await response.json();
      console.log('✅ Draft saved successfully!', result);
      
      setHasChanges(false);
      setHasUnsavedChanges(false);
      alert('Draft saved!');
    } catch (error) {
      console.error('❌ Save failed:', error);
      alert('Failed to save draft: ' + error.message);
    }
  };

  const publish = async () => {
    try {
      await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionsJson: localSections, isPublished: true }),
      });
      setIsPublished(true);
      setHasChanges(false);
      alert('Published!');
    } catch (error) {
      console.error('Publish failed:', error);
      alert('Failed to publish');
    }
  };

  return (
    <BuilderLayout
      sections={localSections}
      selectedSectionId={selectedSectionId}
      onSelectSection={setSelectedSectionId}
      onAddSection={addSection}
      onDeleteSection={deleteSection}
      onMoveSection={moveSection}
      onToggleSection={toggleSection}
      onUpdateSection={updateSection}
      onSave={saveDraft}
      onPublish={publish}
      hasChanges={hasChanges}
      isPublished={isPublished}
      previewMode={previewMode}
      onPreviewModeChange={setPreviewMode}
      shopHandle={shopHandle}
    >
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
    </BuilderLayout>
  );
}
