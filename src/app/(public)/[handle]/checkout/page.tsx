import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { ShopThemeWrapper } from '@/components/ShopThemeWrapper';
import { CheckoutForm } from '@/components/CheckoutForm';

export const revalidate = 0; // Always fetch fresh data

export default async function CheckoutPage({ params }: { params: { handle: string } }) {
  const { data: shop } = await supabase
    .from('Shop')
    .select('*')
    .eq('handle', params.handle)
    .single();
  
  if (!shop || shop.status !== 'active') return notFound();

  // Note: Cart validation happens client-side in the checkout form
  
  // Fetch checkout page from Page table
  const { data: checkoutPage } = await supabase
    .from('Page')
    .select('*')
    .eq('shopId', shop.id)
    .eq('type', 'checkout')
    .single();

  // Get sections from page - always show sections (even if not published)
  const sections = checkoutPage?.sectionsJson || [];
  const theme = (shop.themeJson as any) || {};

  console.log('[CheckoutPage] Checkout page data:', {
    pageId: checkoutPage?.id,
    sectionsCount: sections.length,
    isPublished: checkoutPage?.isPublished,
    metadataJson: checkoutPage?.metadataJson,
  });

  // Check if there's a header section
  const hasHeaderSection = sections.some((s: any) => s.type === 'header' && s.enabled);

  // Get submit button text from metadata
  const submitButtonText = checkoutPage?.metadataJson?.submitButtonText || 'Submit Order';

  return (
    <ShopThemeWrapper theme={theme}>
      {sections.length > 0 ? (
        <CheckoutForm
          sections={sections}
          shopHandle={shop.handle}
          shopId={shop.id}
          submitButtonText={submitButtonText}
        />
      ) : (
        <div className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-3xl font-bold mb-4">Checkout</h1>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <p className="text-yellow-800">
              The checkout page hasn't been configured yet. Go to the Website Builder to add form sections and set up your checkout flow.
            </p>
          </div>
        </div>
      )}
    </ShopThemeWrapper>
  );
}
