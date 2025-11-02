'use client';

import { useState } from 'react';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { HomepageBuilder } from './HomepageBuilder';
import { CheckoutPageBuilder } from './CheckoutPageBuilder';
import { ShoppingCartBuilder } from './ShoppingCartBuilder';
import { ThankYouPageBuilder } from './ThankYouPageBuilder';
import { CustomPageBuilder } from './CustomPageBuilder';

interface Page {
  id: string;
  shopId: string;
  type: 'main' | 'cart' | 'checkout' | 'thankyou' | 'custom';
  title: string;
  slug: string;
  sectionsJson: any;
  metadataJson?: any;
  isPublished: boolean;
}

interface WebsiteBuilderTabsProps {
  shopId: string;
  shopHandle: string;
  pages: Page[];
}

interface SortableTabProps {
  page: Page;
  isActive: boolean;
  onClick: () => void;
  onDelete?: () => void;
  isDeletable: boolean;
  isLocked: boolean;
}

function SortableTab({ page, isActive, onClick, onDelete, isDeletable, isLocked }: SortableTabProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: page.id,
    disabled: isLocked, // Disable dragging for locked tabs
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getTabIcon = () => {
    if (page.type === 'main') return '📄';
    if (page.type === 'cart') return '🛒';
    if (page.type === 'checkout') return '💳';
    if (page.type === 'thankyou') return '✅';
    return '📝';
  };

  const getTabLabel = () => {
    if (page.type === 'main') return 'Main';
    if (page.type === 'cart') return 'Shopping Cart';
    if (page.type === 'checkout') return 'Checkout';
    if (page.type === 'thankyou') return 'Thank You';
    return page.title;
  };

  return (
    <div className="relative inline-block">
      <button
        ref={setNodeRef}
        style={style}
        {...(isLocked ? {} : { ...attributes, ...listeners })}
        onClick={onClick}
        className={`px-4 py-2 rounded-t-lg font-medium transition ${
          isLocked ? 'cursor-pointer' : 'cursor-move'
        } ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} ${
          isDragging ? 'shadow-lg z-10' : ''
        }`}
      >
        {getTabIcon()} {getTabLabel()}
        {isLocked && <span className="ml-1 text-xs">🔒</span>}
      </button>
      {isDeletable && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onDelete && confirm(`Delete "${getTabLabel()}" page?`)) {
              onDelete();
            }
          }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition flex items-center justify-center"
          title="Delete page"
        >
          ×
        </button>
      )}
    </div>
  );
}

export function WebsiteBuilderTabs({ shopId, shopHandle, pages }: WebsiteBuilderTabsProps) {
  console.log('[WebsiteBuilderTabs] shopHandle:', shopHandle);
  console.log('[WebsiteBuilderTabs] shopId:', shopId);
  
  // Separate pages by type
  const mainPage = pages.find((p) => p.type === 'main');
  const cartPage = pages.find((p) => p.type === 'cart');
  const checkoutPage = pages.find((p) => p.type === 'checkout');
  const thankyouPage = pages.find((p) => p.type === 'thankyou');
  const customPages = pages.filter((p) => p.type === 'custom');

  // Enforce order: Main 🔒 → [Custom...] → Cart 🔒 → Checkout 🔒 → ThankYou ❌
  const getOrderedPages = () => {
    const ordered: Page[] = [];
    if (mainPage) ordered.push(mainPage);
    ordered.push(...customPages);
    if (cartPage) ordered.push(cartPage);
    if (checkoutPage) ordered.push(checkoutPage);
    if (thankyouPage) ordered.push(thankyouPage);
    return ordered;
  };

  const [orderedPages, setOrderedPages] = useState(getOrderedPages());
  const [activeTab, setActiveTab] = useState<string>(orderedPages[0]?.id || '');
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const handleTabClick = (pageId: string) => {
    // Just switch tabs - components stay mounted so no state is lost
    setActiveTab(pageId);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setOrderedPages((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      // Get the pages involved
      const draggedPage = items[oldIndex];
      const targetPage = items[newIndex];

      // Prevent dragging locked pages
      if (
        draggedPage.type === 'main' ||
        draggedPage.type === 'cart' ||
        draggedPage.type === 'checkout' ||
        draggedPage.type === 'thankyou'
      ) {
        return items; // Don't allow reordering
      }

      // Only allow reordering custom pages among themselves
      // Custom pages can only be between Main and Cart
      const mainIndex = items.findIndex((p) => p.type === 'main');
      const cartIndex = items.findIndex((p) => p.type === 'cart');

      if (newIndex <= mainIndex || newIndex >= cartIndex) {
        return items; // Don't allow moving outside custom page zone
      }

      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const handleDeletePage = async (pageId: string) => {
    try {
      const response = await fetch(`/api/pages/${pageId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete page');
      }

      // Remove from state
      setOrderedPages((prev) => prev.filter((p) => p.id !== pageId));

      // Switch to main tab if deleted was active
      if (activeTab === pageId) {
        setActiveTab(orderedPages[0]?.id || '');
      }

      alert('Page deleted successfully');
    } catch (error) {
      console.error('Delete page error:', error);
      alert('Failed to delete page');
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Tab Navigation */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="bg-white border-b px-6 py-2 flex items-center gap-2">
          <SortableContext items={orderedPages.map((p) => p.id)} strategy={horizontalListSortingStrategy}>
            {orderedPages.map((page) => (
              <SortableTab
                key={page.id}
                page={page}
                isActive={activeTab === page.id}
                onClick={() => handleTabClick(page.id)}
                onDelete={() => handleDeletePage(page.id)}
                isDeletable={page.type === 'thankyou' || page.type === 'custom'}
                isLocked={page.type === 'main' || page.type === 'cart' || page.type === 'checkout'}
              />
            ))}
          </SortableContext>

          {/* Add Page Button */}
          <button
            onClick={() => setShowNewPageModal(true)}
            className="ml-2 w-8 h-8 rounded-full bg-green-600 text-white hover:bg-green-700 transition flex items-center justify-center text-xl flex-shrink-0"
            title="Add new page"
          >
            +
          </button>
        </div>
      </DndContext>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {orderedPages.map((page) => {
          // Keep all tabs mounted but hide inactive ones to preserve state
          const isActive = activeTab === page.id;

          if (page.type === 'main') {
            return (
              <div key={page.id} className={isActive ? 'h-full' : 'hidden'}>
                <HomepageBuilder
                  shopId={shopId}
                  shopHandle={shopHandle}
                  pageId={page.id}
                  initialSections={page.sectionsJson}
                  setHasUnsavedChanges={setHasUnsavedChanges}
                />
              </div>
            );
          }

          if (page.type === 'cart') {
            return (
              <div key={page.id} className={isActive ? 'h-full' : 'hidden'}>
                <ShoppingCartBuilder
                  shopId={shopId}
                  shopHandle={shopHandle}
                  pageId={page.id}
                  initialSections={page.sectionsJson}
                  setHasUnsavedChanges={setHasUnsavedChanges}
                />
              </div>
            );
          }

          if (page.type === 'checkout') {
            return (
              <div key={page.id} className={isActive ? 'h-full' : 'hidden'}>
                <CheckoutPageBuilder
                  shopId={shopId}
                  shopHandle={shopHandle}
                  pageId={page.id}
                  initialSections={page.sectionsJson}
                  initialSubmitButtonText={page.metadataJson?.submitButtonText}
                  setHasUnsavedChanges={setHasUnsavedChanges}
                />
              </div>
            );
          }

          if (page.type === 'thankyou') {
            const config = page.sectionsJson?.[0]?.config || {
              title: 'Thank You for Your Order!',
              message: "We've received your order and will process it shortly.",
            };
            return (
              <div key={page.id} className={isActive ? 'h-full' : 'hidden'}>
                <ThankYouPageBuilder
                  shopId={shopId}
                  shopHandle={shopHandle}
                  pageId={page.id}
                  initialConfig={config}
                  setHasUnsavedChanges={setHasUnsavedChanges}
                />
              </div>
            );
          }

          return (
            <div key={page.id} className={isActive ? 'h-full' : 'hidden'}>
              <CustomPageBuilder
                shopId={shopId}
                shopHandle={shopHandle}
                page={page}
                setHasUnsavedChanges={setHasUnsavedChanges}
              />
            </div>
          );
        })}
      </div>

      {/* New Page Modal */}
      {showNewPageModal && (
        <NewPageModal
          shopId={shopId}
          onClose={() => setShowNewPageModal(false)}
          onCreated={(newPage) => {
            // Insert new page in correct position (after main, before cart)
            const mainIndex = orderedPages.findIndex((p) => p.type === 'main');
            const cartIndex = orderedPages.findIndex((p) => p.type === 'cart');
            const insertIndex = cartIndex !== -1 ? cartIndex : orderedPages.length;

            const newOrderedPages = [...orderedPages];
            newOrderedPages.splice(insertIndex, 0, newPage);
            setOrderedPages(newOrderedPages);
            setActiveTab(newPage.id);
            setShowNewPageModal(false);
          }}
        />
      )}
    </div>
  );
}

interface NewPageModalProps {
  shopId: string;
  onClose: () => void;
  onCreated: (page: Page) => void;
}

function NewPageModal({ shopId, onClose, onCreated }: NewPageModalProps) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!title.trim() || !slug.trim()) {
      setError('Title and slug are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          title: title.trim(),
          slug: slug.trim(),
          type: 'custom',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create page');
      }

      const data = await response.json();
      onCreated(data.page);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate slug from title
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!slug) {
      const autoSlug = newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setSlug(autoSlug);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Create New Page</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Page Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="About Us"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="about-us"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Page will be available at: /{slug}</p>
          </div>

          {error && <div className="bg-red-100 text-red-800 px-3 py-2 rounded-lg text-sm">{error}</div>}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !title.trim() || !slug.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating...' : 'Create Page'}
          </button>
        </div>
      </div>
    </div>
  );
}
