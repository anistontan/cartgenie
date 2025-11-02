import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { SectionRenderer } from '@/components/SectionRenderer';
import type { Section } from '@/types/sections';

export default async function ThankYouPage({
  params,
  searchParams,
}: {
  params: { handle: string };
  searchParams: { session_id?: string };
}) {
  const { data: shop } = await supabase
    .from('Shop')
    .select('*')
    .eq('handle', params.handle)
    .single();

  if (!shop || shop.status !== 'active') return notFound();

  // Get the main page to find thank you section
  const { data: mainPage } = await supabase
    .from('Page')
    .select('*')
    .eq('shopId', shop.id)
    .eq('type', 'main')
    .single();

  // Find thank you section
  const sections: Section[] = mainPage?.sectionsJson || [];
  const thankYouSection = sections.find(s => s.type === 'thankyou' && s.enabled);

  // Default thank you page if no section configured
  if (!thankYouSection) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold mb-4">Order Confirmed!</h1>
          <p className="text-lg text-gray-700 mb-2">
            Thank you for your order! We appreciate your business.
          </p>
          <p className="text-gray-600 mb-8">
            You'll receive an email confirmation shortly with your order details.
          </p>

          {searchParams.session_id && (
            <div className="bg-gray-50 rounded-lg p-4 mb-8 text-sm text-gray-600">
              <p>
                Order reference: <span className="font-mono">{searchParams.session_id.slice(-8)}</span>
              </p>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <a
              href={`/${shop.handle}`}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition"
            >
              Continue Shopping
            </a>
          </div>
        </div>
      </main>
    );
  }

  // Render custom thank you section
  return (
    <main>
      <SectionRenderer
        sections={[thankYouSection]}
        shopHandle={shop.handle}
      />
    </main>
  );
}
