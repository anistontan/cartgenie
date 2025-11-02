'use client';

import type { Section } from '@/types/sections';

interface EditableStripeSectionProps {
  section: Extract<Section, { type: 'stripe' }>;
  isEditable: boolean;
  onUpdate: (section: Section) => void;
}

export function EditableStripeSection({ section, isEditable, onUpdate }: EditableStripeSectionProps) {
  const { title, description, publishableKey, secretKey, webhookSecret, testMode } = section.config;

  const hasKeys = publishableKey && secretKey && webhookSecret;

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="text-4xl">💳</div>
            <div>
              <h2
                className="text-2xl font-bold"
                contentEditable={isEditable}
                suppressContentEditableWarning
                onBlur={(e) => {
                  onUpdate({ ...section, config: { ...section.config, title: e.currentTarget.textContent || title } });
                }}
              >
                {title}
              </h2>
              <p
                className="text-gray-600 text-sm"
                contentEditable={isEditable}
                suppressContentEditableWarning
                onBlur={(e) => {
                  onUpdate({ ...section, config: { ...section.config, description: e.currentTarget.textContent || description } });
                }}
              >
                {description}
              </p>
            </div>
          </div>

          {!isEditable ? (
            // Preview mode - Show status
            <div className="space-y-3">
              {hasKeys ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-800 mb-2">
                    <span className="text-xl">✅</span>
                    <span className="font-semibold">Stripe Connected</span>
                  </div>
                  <p className="text-sm text-green-700">
                    {testMode ? 'Test mode active' : 'Live mode active'}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Publishable Key: {publishableKey.substring(0, 20)}...
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-800 mb-2">
                    <span className="text-xl">⚠️</span>
                    <span className="font-semibold">Stripe Not Configured</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Please configure your Stripe API keys to accept payments.
                  </p>
                </div>
              )}
            </div>
          ) : (
            // Edit mode - Show hint
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>💡 Editing:</strong> Use the settings panel on the left to configure your Stripe API keys.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


