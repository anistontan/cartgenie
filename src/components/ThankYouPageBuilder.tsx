'use client';

import { useState, useEffect, useRef } from 'react';

interface ThankYouPageBuilderProps {
  shopId: string;
  shopHandle: string;
  pageId: string;
  initialConfig: {
    title: string;
    message: string;
  };
  setHasUnsavedChanges: (hasChanges: boolean) => void;
}

export function ThankYouPageBuilder({
  shopId,
  shopHandle,
  pageId,
  initialConfig,
  setHasUnsavedChanges,
}: ThankYouPageBuilderProps) {
  const [title, setTitle] = useState(initialConfig.title || 'Thank You for Your Order!');
  const [message, setMessage] = useState(
    initialConfig.message || "We've received your order and will process it shortly. You'll receive a confirmation email soon."
  );
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [hasChanges, setHasChanges] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save with debounce
  useEffect(() => {
    if (!hasChanges) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      if (!pageId) {
        console.error('[ThankYouPageBuilder] No pageId provided, cannot save');
        return;
      }
      
      try {
        console.log('[ThankYouPageBuilder] Auto-saving to pageId:', pageId);
        await fetch(`/api/pages/${pageId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sectionsJson: [
              {
                id: 'thankyou-default',
                type: 'thankyou',
                order: 0,
                enabled: true,
                config: {
                  title,
                  message,
                  showOrderSummary: true,
                },
              },
            ],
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
  }, [title, message, hasChanges, pageId, setHasUnsavedChanges]);

  const saveDraft = async () => {
    if (!pageId) {
      console.error('[ThankYouPageBuilder] No pageId for saveDraft');
      alert('Error: Page ID is missing. Please refresh the page.');
      return;
    }
    
    try {
      await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionsJson: [
            {
              id: 'thankyou-default',
              type: 'thankyou',
              order: 0,
              enabled: true,
              config: {
                title,
                message,
                showOrderSummary: true,
              },
            },
          ],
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
    if (!pageId) {
      console.error('[ThankYouPageBuilder] No pageId for publish');
      alert('Error: Page ID is missing. Please refresh the page.');
      return;
    }
    
    try {
      await fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionsJson: [
            {
              id: 'thankyou-default',
              type: 'thankyou',
              order: 0,
              enabled: true,
              config: {
                title,
                message,
                showOrderSummary: true,
              },
            },
          ],
          isPublished: true,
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
        <div className="text-sm text-gray-600">
          <span className="font-semibold">Thank You Page</span>
          <span className="ml-2 text-xs">Simple template with editable text</span>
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
      <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-12">
          {/* Success Icon */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <span className="text-5xl">✅</span>
            </div>
          </div>

          {/* Editable Title */}
          <h1
            className="text-4xl font-bold text-center mb-6 text-gray-800 outline-none"
            contentEditable={true}
            suppressContentEditableWarning
            onBlur={(e) => {
              const newTitle = e.currentTarget.textContent || 'Thank You for Your Order!';
              setTitle(newTitle);
              setHasChanges(true);
              setHasUnsavedChanges(true);
            }}
            onFocus={(e) => {
              // Select all text on focus for easier editing
              const range = document.createRange();
              range.selectNodeContents(e.currentTarget);
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
            }}
          >
            {title}
          </h1>

          {/* Editable Message */}
          <p
            className="text-lg text-gray-600 text-center mb-8 whitespace-pre-wrap outline-none leading-relaxed"
            contentEditable={true}
            suppressContentEditableWarning
            onBlur={(e) => {
              const newMessage =
                e.currentTarget.textContent ||
                "We've received your order and will process it shortly. You'll receive a confirmation email soon.";
              setMessage(newMessage);
              setHasChanges(true);
              setHasUnsavedChanges(true);
            }}
            onFocus={(e) => {
              const range = document.createRange();
              range.selectNodeContents(e.currentTarget);
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
            }}
          >
            {message}
          </p>

          {/* Mock Order Summary (fixed, not editable) */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8 border">
            <h3 className="font-semibold text-lg mb-4 text-gray-800">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order Number:</span>
                <span className="font-mono font-semibold">#ORD-12345</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-semibold">Jan 15, 2025</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold text-lg">$249.97</span>
              </div>
            </div>
          </div>

          {/* Back to Shop Button (fixed) */}
          <div className="text-center">
            <button className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
              Continue Shopping
            </button>
          </div>

          {/* Instructions */}
          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-xs text-gray-500">
              💡 <em>Click on the title or message above to edit the text. Changes auto-save.</em>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

