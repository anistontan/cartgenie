'use client';

import { useState, useEffect, useRef } from 'react';
import { BuilderLayout } from './BuilderLayout';
import { EditableSectionRenderer } from './EditableSectionRenderer';
import type { Section, SectionType } from '@/types/sections';
import { DEFAULT_SECTIONS } from '@/types/sections';

interface Page {
  id: string;
  shopId: string;
  type: 'main' | 'checkout' | 'custom';
  title: string;
  slug: string;
  sectionsJson: any;
  isPublished: boolean;
}

interface CustomPageBuilderProps {
  shopId: string;
  shopHandle: string;
  page: Page;
}

export function CustomPageBuilder({ shopId, shopHandle, page }: CustomPageBuilderProps) {
  const [localSections, setLocalSections] = useState<Section[]>(page.sectionsJson || []);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isPublished, setIsPublished] = useState<boolean>(page.isPublished);
  const [hasChanges, setHasChanges] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save with debounce when sections change
  useEffect(() => {
    if (!hasChanges) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch(`/api/pages/${page.id}`, {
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

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [localSections, hasChanges, page.id]);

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
      await fetch(`/api/pages/${page.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionsJson: localSections }),
      });
      setHasChanges(false);
      alert('Draft saved!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save draft');
    }
  };

  const publish = async () => {
    try {
      await fetch(`/api/pages/${page.id}`, {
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
