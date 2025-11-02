'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { SectionControls } from './SectionControls';
import { ImageUploader } from './ImageUploader';
import { EditableFormSection } from './EditableFormSection';
import { EditableStripeSection } from './EditableStripeSection';
import { EditableFileUploadSection } from './EditableFileUploadSection';
import { EditableImageSection } from './EditableImageSection';
import type { Section } from '@/types/sections';

interface EditableSectionRendererProps {
  sections: Section[];
  shopHandle: string;
  onUpdateSection: (section: Section) => void;
  onSelectSection: (sectionId: string | null) => void;
  onDeleteSection: (sectionId: string) => void;
  onMoveSection: (sectionId: string, direction: 'up' | 'down') => void;
  onToggleSection: (sectionId: string) => void;
  selectedSectionId: string | null;
  hasExternalMasterButton?: boolean; // If true, don't show the auto-generated master button
}

export function EditableSectionRenderer({
  sections,
  shopHandle,
  onUpdateSection,
  onSelectSection,
  onDeleteSection,
  onMoveSection,
  onToggleSection,
  selectedSectionId,
  hasExternalMasterButton = false,
}: EditableSectionRendererProps) {
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  // Smart Button System: Count form-type sections
  const formSectionCount = sortedSections.filter(
    (s) => (s.type === 'form' || s.type === 'fileupload') && s.enabled
  ).length;
  // Hide individual buttons if: multiple forms exist OR if there's an external master button (like checkout page)
  const shouldHideIndividualButtons = formSectionCount > 1 || hasExternalMasterButton;

  return (
    <div className="w-full">
      {sortedSections.map((section, index) => {
        // Determine if this specific section should hide its submit button
        const hideSubmitButton =
          (section.type === 'form' || section.type === 'fileupload') &&
          shouldHideIndividualButtons;

        return (
          <EditableSectionWrapper
            key={section.id}
            section={section}
            shopHandle={shopHandle}
            isSelected={section.id === selectedSectionId}
            onSelect={() => onSelectSection(section.id)}
            onUpdate={onUpdateSection}
            onDelete={() => onDeleteSection(section.id)}
            onMoveUp={() => onMoveSection(section.id, 'up')}
            onMoveDown={() => onMoveSection(section.id, 'down')}
            onToggleVisibility={() => onToggleSection(section.id)}
            canMoveUp={index > 0}
            canMoveDown={index < sortedSections.length - 1}
            hideSubmitButton={hideSubmitButton}
          />
        );
      })}

      {/* Master Submit Button - shown when multiple form sections exist AND no external button */}
      {shouldHideIndividualButtons && !hasExternalMasterButton && (
        <section className="py-8 px-6 bg-gray-50 border-t-2">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="text-sm text-gray-600 mb-4 text-center">
                <strong>📝 Submit All Forms</strong>
              </p>
              <button
                type="button"
                className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-bold text-xl hover:bg-blue-700 transition shadow-lg"
              >
                Submit
              </button>
              <p className="text-xs text-gray-500 mt-3 text-center">
                💡 This button collects data from all form and file upload sections on this page.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

interface EditableSectionWrapperProps {
  section: Section;
  shopHandle: string;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (section: Section) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleVisibility: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  hideSubmitButton?: boolean; // Smart button system
}

function EditableSectionWrapper({
  section,
  shopHandle,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onToggleVisibility,
  canMoveUp,
  canMoveDown,
  hideSubmitButton = false,
}: EditableSectionWrapperProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative ${isSelected ? 'ring-4 ring-blue-500' : ''} ${
        isHovered ? 'ring-2 ring-blue-300' : ''
      } ${!section.enabled ? 'opacity-50' : ''} transition-all`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
        {/* Section Label Overlay */}
        {(isHovered || isSelected) && (
          <div className="absolute top-2 left-2 z-10 bg-blue-600 text-white text-xs px-2 py-1 rounded shadow">
            {section.type.toUpperCase()}
            {!section.enabled && <span className="ml-1">(Hidden)</span>}
            {isSelected && <span className="ml-1">← Edit in left panel</span>}
          </div>
        )}

      {/* Render Section */}
      <SectionComponent
        section={section}
        shopHandle={shopHandle}
        isEditable={isSelected}
        onUpdate={onUpdate}
        hideSubmitButton={hideSubmitButton}
      />
    </div>
  );
}

interface SectionComponentProps {
  section: Section;
  shopHandle: string;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
  hideSubmitButton?: boolean; // Smart button system
}

function SectionComponent({ section, shopHandle, isEditable, onUpdate, hideSubmitButton = false }: SectionComponentProps) {
  switch (section.type) {
    case 'header':
      return (
        <EditableHeaderSection
          section={section as Extract<Section, { type: 'header' }>}
          shopHandle={shopHandle}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'hero':
      return (
        <EditableHeroSection
          section={section as Extract<Section, { type: 'hero' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'products':
      return (
        <EditableProductsSection
          section={section as Extract<Section, { type: 'products' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'about':
      return (
        <EditableAboutSection
          section={section as Extract<Section, { type: 'about' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'cta':
      return (
        <EditableCTASection
          section={section as Extract<Section, { type: 'cta' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'testimonials':
      return (
        <EditableTestimonialsSection
          section={section as Extract<Section, { type: 'testimonials' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'gallery':
      return (
        <EditableGallerySection
          section={section as Extract<Section, { type: 'gallery' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'thankyou':
      return (
        <EditableThankYouSection
          section={section as Extract<Section, { type: 'thankyou' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'form':
      return (
        <EditableFormSection
          section={section as Extract<Section, { type: 'form' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
          hideSubmitButton={hideSubmitButton}
        />
      );
    case 'stripe':
      return (
        <EditableStripeSection
          section={section as Extract<Section, { type: 'stripe' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    case 'fileupload':
      return (
        <EditableFileUploadSection
          section={section as Extract<Section, { type: 'fileupload' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
          hideSubmitButton={hideSubmitButton}
        />
      );
    case 'image':
      return (
        <EditableImageSection
          section={section as Extract<Section, { type: 'image' }>}
          isEditable={isEditable}
          onUpdate={onUpdate}
        />
      );
    default:
      return <div className="p-4 bg-gray-100 text-center">Section type not implemented yet</div>;
  }
}

// Header Section (Editable)
function EditableHeaderSection({
  section,
  shopHandle,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'header' }>;
  shopHandle: string;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { shopName, logoUrl, backgroundColor, textColor, showCart, navigation } = section.config;

  return (
    <header className="sticky top-0 z-50 border-b shadow-sm" style={{ backgroundColor, color: textColor }}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo & Shop Name */}
        <div className="flex items-center gap-3">
          {isEditable && !logoUrl ? (
            <button
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = async (e: any) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  
                  // Simple upload (you can enhance this with your upload API)
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const url = event.target?.result as string;
                    onUpdate({ ...section, config: { ...section.config, logoUrl: url } });
                  };
                  reader.readAsDataURL(file);
                };
                input.click();
              }}
              className="w-10 h-10 border-2 border-dashed border-gray-300 rounded flex items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition text-gray-400 hover:text-blue-500 text-xl font-light flex-shrink-0"
              title="Upload logo"
            >
              +
            </button>
          ) : logoUrl ? (
            <div className="relative group">
              <img src={logoUrl} alt={shopName} className="h-10 w-10 object-contain" />
              {isEditable && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate({ ...section, config: { ...section.config, logoUrl: undefined } });
                  }}
                  className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs opacity-0 group-hover:opacity-100 transition"
                >
                  ×
                </button>
              )}
            </div>
          ) : null}
          <span
            className="text-xl font-bold"
            contentEditable={isEditable}
            suppressContentEditableWarning
            onBlur={(e) => {
              onUpdate({
                ...section,
                config: { ...section.config, shopName: e.currentTarget.textContent || shopName },
              });
            }}
          >
            {shopName}
          </span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navigation.map((nav) => (
            <span
              key={nav.id}
              className="hover:opacity-75 cursor-pointer"
              style={{ color: textColor }}
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                const updatedNav = navigation.map((n) =>
                  n.id === nav.id ? { ...n, label: e.currentTarget.textContent || n.label } : n
                );
                onUpdate({ ...section, config: { ...section.config, navigation: updatedNav } });
              }}
            >
              {nav.label}
            </span>
          ))}
        </nav>

        {/* Cart Icon */}
        {showCart && (
          <div className="relative">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </div>
        )}
      </div>
    </header>
  );
}

// Hero Section (Editable)
function EditableHeroSection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'hero' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, subtitle, buttonText, buttonLink, backgroundImage, backgroundColor, textColor } = section.config;
  const [showLinkEditor, setShowLinkEditor] = useState(false);

  return (
    <section
      className="relative py-20 px-6 text-center"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: backgroundColor || 'transparent',
        color: textColor || 'inherit',
      }}
    >
      {backgroundImage && <div className="absolute inset-0 bg-black opacity-40"></div>}
      <div className="relative z-10 max-w-4xl mx-auto">
        <h1
          className="text-5xl font-bold mb-4"
          style={{ color: backgroundImage ? '#ffffff' : 'inherit' }}
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="text-xl mb-8"
            style={{ color: backgroundImage ? '#ffffff' : 'inherit' }}
            contentEditable={isEditable}
            suppressContentEditableWarning
            onBlur={(e) => {
              onUpdate({
                ...section,
                config: { ...section.config, subtitle: e.currentTarget.textContent || subtitle },
              });
            }}
          >
            {subtitle}
          </p>
        )}
        {buttonText && buttonLink && (
          <div className="relative inline-block">
            <span
              className="inline-block px-8 py-3 rounded-lg font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--color-primary, #111827)' }}
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({
                  ...section,
                  config: { ...section.config, buttonText: e.currentTarget.textContent || buttonText },
                });
              }}
              onClick={(e) => {
                if (isEditable) {
                  e.preventDefault();
                  setShowLinkEditor(true);
                }
              }}
            >
              {buttonText}
            </span>
            
            {/* Link Editor Tooltip */}
            {isEditable && showLinkEditor && (
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white border shadow-lg rounded-lg p-4 z-50 w-64">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold">Button Link</span>
                  <button
                    onClick={() => setShowLinkEditor(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <input
                  type="text"
                  value={buttonLink}
                  onChange={(e) =>
                    onUpdate({ ...section, config: { ...section.config, buttonLink: e.target.value } })
                  }
                  placeholder="#products or https://..."
                  className="w-full px-3 py-2 border rounded text-sm"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-2">
                  Use #products, #about, etc. or a full URL
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// About Section (Editable)
function EditableAboutSection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'about' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, content, imageUrl, imagePosition, backgroundColor, textColor } = section.config;

  return (
    <section 
      className="py-16 px-6 relative"
      style={{ backgroundColor: backgroundColor || '#f9fafb', color: textColor || 'inherit' }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2
              className="text-3xl font-bold mb-4"
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
              }}
            >
              {title}
            </h2>
            <p
              className="text-gray-700 whitespace-pre-wrap"
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({
                  ...section,
                  config: { ...section.config, content: e.currentTarget.textContent || content },
                });
              }}
            >
              {content}
            </p>
          </div>
          {imageUrl && (
            <div>
              <img src={imageUrl} alt={title} className="w-full rounded-lg shadow-lg" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// CTA Section (Editable)
function EditableCTASection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'cta' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, description, buttonText, buttonLink } = section.config;
  const [showLinkEditor, setShowLinkEditor] = useState(false);

  return (
    <section className="py-16 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2
          className="text-3xl font-bold mb-4"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="text-lg text-gray-700 mb-8"
            contentEditable={isEditable}
            suppressContentEditableWarning
            onBlur={(e) => {
              onUpdate({
                ...section,
                config: { ...section.config, description: e.currentTarget.textContent || description },
              });
            }}
          >
            {description}
          </p>
        )}
        {buttonText && buttonLink && (
          <div className="relative inline-block">
            <span
              className="inline-block px-8 py-3 rounded-lg font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--color-primary, #111827)' }}
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({
                  ...section,
                  config: { ...section.config, buttonText: e.currentTarget.textContent || buttonText },
                });
              }}
              onClick={(e) => {
                if (isEditable) {
                  e.preventDefault();
                  setShowLinkEditor(true);
                }
              }}
            >
              {buttonText}
            </span>
            
            {/* Link Editor Tooltip */}
            {isEditable && showLinkEditor && (
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white border shadow-lg rounded-lg p-4 z-50 w-64">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold">Button Link</span>
                  <button
                    onClick={() => setShowLinkEditor(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <input
                  type="text"
                  value={buttonLink}
                  onChange={(e) =>
                    onUpdate({ ...section, config: { ...section.config, buttonLink: e.target.value } })
                  }
                  placeholder="#products or https://..."
                  className="w-full px-3 py-2 border rounded text-sm"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-2">
                  Use #products, #about, etc. or a full URL
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// Products Section (Inline Editable)
interface Product {
  id: string;
  title: string;
  priceCents: number;
  description?: string;
  imageUrl?: string;
  shopId: string;
}

function EditableProductsSection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'products' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title } = section.config;
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load real products on mount
  useEffect(() => {
    if (isEditable) {
      loadProducts();
    }
  }, [isEditable]);

  const loadProducts = async () => {
    try {
      // For now use demo shop - in production get from session
      const response = await fetch('/api/products?shopId=demo_shop_123');
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (productId: string, updates: Partial<Product>) => {
    // Update local state immediately
    setProducts(products.map((p) => (p.id === productId ? { ...p, ...updates } : p)));

    // Save to database
    try {
      await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: updates.title,
          description: updates.description,
          priceCents: updates.priceCents,
          imageUrl: updates.imageUrl,
        }),
      });
    } catch (error) {
      console.error('Failed to update product:', error);
      alert('Failed to save product');
      loadProducts(); // Reload on error
    }
  };

  const addProduct = async () => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: 'demo_shop_123',
          title: 'New Product',
          description: '',
          priceCents: 0,
        }),
      });

      const data = await response.json();
      if (data.product) {
        setProducts([...products, data.product]);
        setEditingProductId(data.product.id);
      }
    } catch (error) {
      console.error('Failed to create product:', error);
      alert('Failed to create product');
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;

    try {
      await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      setProducts(products.filter((p) => p.id !== productId));
    } catch (error) {
      console.error('Failed to delete product:', error);
      alert('Failed to delete product');
    }
  };

  if (loading && isEditable) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600">Loading products...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h2
          className="text-3xl font-bold mb-8 text-center"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((product) => {
            const isEditingThis = isEditable && editingProductId === product.id;

            return (
              <div
                key={product.id}
                className={`border rounded-lg overflow-hidden hover:shadow-lg transition ${
                  isEditingThis ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => isEditable && setEditingProductId(product.id)}
              >
                {/* Product Image */}
                {product.imageUrl ? (
                  <div className="relative group">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
                    {isEditingThis && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateProduct(product.id, { imageUrl: undefined });
                        }}
                        className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-lg text-sm shadow-lg opacity-90 hover:opacity-100 transition"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                ) : isEditable ? (
                  <div className="h-48 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                    <ImageUploader
                      currentImage={product.imageUrl}
                      onUploadComplete={(url) => updateProduct(product.id, { imageUrl: url })}
                      label="Upload Product Image"
                      aspectRatio="landscape"
                      maxSizeMB={3}
                    />
                  </div>
                ) : null}

                {/* Product Info */}
                <div className="p-4">
                  <h3
                    className="text-lg font-semibold mb-2"
                    contentEditable={isEditingThis}
                    suppressContentEditableWarning
                    onBlur={(e) => updateProduct(product.id, { title: e.currentTarget.textContent || product.title })}
                  >
                    {product.title}
                  </h3>

                  {(product.description || isEditingThis) && (
                    <p
                      className="text-sm text-gray-600 mb-3"
                      contentEditable={isEditingThis}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        updateProduct(product.id, { description: e.currentTarget.textContent || undefined })
                      }
                    >
                      {product.description || 'Add description...'}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <span
                      className="text-xl font-bold"
                      contentEditable={isEditingThis}
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        const val = parseFloat(e.currentTarget.textContent?.replace('$', '') || '0');
                        updateProduct(product.id, { priceCents: Math.round(val * 100) });
                      }}
                    >
                      ${(product.priceCents / 100).toFixed(2)}
                    </span>

                    {isEditingThis && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProduct(product.id);
                        }}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add Product Card */}
          {isEditable && (
            <button
              onClick={addProduct}
              className="border-2 border-dashed rounded-lg h-full min-h-[300px] flex items-center justify-center hover:bg-gray-50 transition"
            >
              <div className="text-center">
                <div className="text-4xl mb-2">➕</div>
                <div className="text-sm text-gray-600">Add Product</div>
              </div>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

// Testimonials Section (Editable)
function EditableTestimonialsSection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'testimonials' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, testimonials } = section.config;

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h2
          className="text-3xl font-bold mb-12 text-center"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="bg-white rounded-lg p-6 shadow-sm">
              <p
                className="text-gray-700 mb-4 italic"
                contentEditable={isEditable}
                suppressContentEditableWarning
                onBlur={(e) => {
                  const newTestimonials = [...testimonials];
                  newTestimonials[idx] = { ...testimonial, quote: e.currentTarget.textContent || '' };
                  onUpdate({ ...section, config: { ...section.config, testimonials: newTestimonials } });
                }}
              >
                "{testimonial.quote}"
              </p>
              <div className="flex items-center gap-3">
                {testimonial.avatarUrl && (
                  <img src={testimonial.avatarUrl} alt={testimonial.author} className="w-12 h-12 rounded-full" />
                )}
                <div>
                  <p
                    className="font-semibold"
                    contentEditable={isEditable}
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newTestimonials = [...testimonials];
                      newTestimonials[idx] = { ...testimonial, author: e.currentTarget.textContent || '' };
                      onUpdate({ ...section, config: { ...section.config, testimonials: newTestimonials } });
                    }}
                  >
                    {testimonial.author}
                  </p>
                  <p
                    className="text-sm text-gray-600"
                    contentEditable={isEditable}
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const newTestimonials = [...testimonials];
                      newTestimonials[idx] = { ...testimonial, role: e.currentTarget.textContent || '' };
                      onUpdate({ ...section, config: { ...section.config, testimonials: newTestimonials } });
                    }}
                  >
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Gallery Section (Editable)
function EditableGallerySection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'gallery' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, images } = section.config;

  return (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h2
          className="text-3xl font-bold mb-12 text-center"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="aspect-square rounded-lg overflow-hidden">
              <img src={img.url} alt={img.caption || `Gallery image ${idx + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Thank You Section (Editable)
function EditableThankYouSection({
  section,
  isEditable,
  onUpdate,
}: {
  section: Extract<Section, { type: 'thankyou' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}) {
  const { title, message, showOrderDetails, ctaText, ctaLink } = section.config;
  const [showLinkEditor, setShowLinkEditor] = useState(false);

  return (
    <section className="py-16 px-6">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-6 text-green-600">
          <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1
          className="text-4xl font-bold mb-4"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
          }}
        >
          {title}
        </h1>
        <p
          className="text-lg text-gray-700 mb-8 whitespace-pre-wrap"
          contentEditable={isEditable}
          suppressContentEditableWarning
          onBlur={(e) => {
            onUpdate({ ...section, config: { ...section.config, message: e.currentTarget.textContent || message } });
          }}
        >
          {message}
        </p>

        {showOrderDetails && (
          <div className="bg-gray-50 border rounded-lg p-6 mb-8 text-left">
            <p className="text-sm text-gray-600">Order details will appear here after checkout.</p>
          </div>
        )}

        {ctaText && ctaLink && (
          <div className="relative inline-block">
            <span
              className="inline-block px-8 py-3 rounded-lg font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--color-primary, #111827)' }}
              contentEditable={isEditable}
              suppressContentEditableWarning
              onBlur={(e) => {
                onUpdate({
                  ...section,
                  config: { ...section.config, ctaText: e.currentTarget.textContent || ctaText },
                });
              }}
              onClick={(e) => {
                if (isEditable) {
                  e.preventDefault();
                  setShowLinkEditor(true);
                }
              }}
            >
              {ctaText}
            </span>
            
            {/* Link Editor Tooltip */}
            {isEditable && showLinkEditor && (
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white border shadow-lg rounded-lg p-4 z-50 w-64">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold">Button Link</span>
                  <button
                    onClick={() => setShowLinkEditor(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <input
                  type="text"
                  value={ctaLink}
                  onChange={(e) =>
                    onUpdate({ ...section, config: { ...section.config, ctaLink: e.target.value } })
                  }
                  placeholder="#products or https://..."
                  className="w-full px-3 py-2 border rounded text-sm"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-2">
                  Use #products, #about, etc. or a full URL
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

