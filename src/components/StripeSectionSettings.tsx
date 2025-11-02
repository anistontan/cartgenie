'use client';

import type { Section } from '@/types/sections';

interface StripeSectionSettingsProps {
  section: Extract<Section, { type: 'stripe' }>;
  onUpdate: (section: Section) => void;
}

export function StripeSectionSettings({ section, onUpdate }: StripeSectionSettingsProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input
          type="text"
          value={section.config.title}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, title: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          placeholder="Stripe Payment Integration"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={section.config.description}
          onChange={(e) => onUpdate({ ...section, config: { ...section.config, description: e.target.value } })}
          className="w-full px-3 py-2 border rounded text-sm"
          rows={2}
          placeholder="Configure your Stripe account..."
        />
      </div>

      <div className="border-t pt-4">
        <h4 className="text-sm font-semibold mb-3">Stripe API Keys</h4>
        
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Publishable Key
            </label>
            <input
              type="text"
              value={section.config.publishableKey}
              onChange={(e) => onUpdate({ ...section, config: { ...section.config, publishableKey: e.target.value } })}
              className="w-full px-3 py-2 border rounded text-sm font-mono"
              placeholder="pk_test_..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Secret Key
            </label>
            <input
              type="password"
              value={section.config.secretKey}
              onChange={(e) => onUpdate({ ...section, config: { ...section.config, secretKey: e.target.value } })}
              className="w-full px-3 py-2 border rounded text-sm font-mono"
              placeholder="sk_test_..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">
              Webhook Secret
            </label>
            <input
              type="password"
              value={section.config.webhookSecret}
              onChange={(e) => onUpdate({ ...section, config: { ...section.config, webhookSecret: e.target.value } })}
              className="w-full px-3 py-2 border rounded text-sm font-mono"
              placeholder="whsec_..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Set webhook URL to: <code className="bg-gray-100 px-1 rounded">/api/webhooks/stripe</code>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={section.config.testMode}
            onChange={(e) => onUpdate({ ...section, config: { ...section.config, testMode: e.target.checked } })}
            className="rounded"
          />
          <span className="font-medium">Test Mode</span>
        </label>
        <p className="text-xs text-gray-500 mt-1">
          {section.config.testMode 
            ? 'Using test API keys (pk_test_... / sk_test_...)' 
            : 'Using live API keys (pk_live_... / sk_live_...)'}
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          <strong>💡 Tip:</strong> Get your API keys from the{' '}
          <a 
            href="https://dashboard.stripe.com/apikeys" 
            target="_blank" 
            rel="noopener noreferrer"
            className="underline hover:text-blue-900"
          >
            Stripe Dashboard
          </a>
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p className="text-xs text-yellow-800">
          <strong>⚠️ Security:</strong> API keys are stored in your database. Never share them publicly.
        </p>
      </div>
    </div>
  );
}


