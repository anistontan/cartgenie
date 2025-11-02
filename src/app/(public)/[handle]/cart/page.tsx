import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { SectionRenderer } from '@/components/SectionRenderer';
import { CartDisplay } from '@/components/CartDisplay';
import { ShopThemeWrapper } from '@/components/ShopThemeWrapper';

export const revalidate = 0; // Always fetch fresh cart data

export default async function CartPage({ params }: { params: { handle: string } }) {
  const { data: shop } = await supabase
    .from('Shop')
    .select('*')
    .eq('handle', params.handle)
    .single();
  
  if (!shop || shop.status !== 'active') return notFound();
  
  // Fetch cart page from Page table
  const { data: cartPage } = await supabase
    .from('Page')
    .select('*')
    .eq('shopId', shop.id)
    .eq('type', 'cart')
    .single();

  // Get page title from cart page metadata (where ShoppingCartBuilder saves it)
  const pageTitle = cartPage?.metadataJson?.cartHeading || cartPage?.title || 'Shopping Cart';
  const checkoutButtonText = cartPage?.metadataJson?.checkoutButtonText || 'Proceed to Checkout';

  console.log('[CartPage] Cart page data:', {
    title: cartPage?.title,
    metadataJson: cartPage?.metadataJson,
    pageTitle,
    sectionsCount: cartPage?.sectionsJson?.length || 0,
  });

  // Get sections from page - these will be rendered BELOW the cart display
  const sections = cartPage?.sectionsJson || [];
  const theme = (shop.themeJson as any) || {};

  // Check if there's a header section in the sections
  const hasHeaderSection = sections.some((s: any) => s.type === 'header' && s.enabled);

  return (
    <ShopThemeWrapper theme={theme}>
      {/* Header section if exists */}
      {hasHeaderSection && (
        <SectionRenderer 
          sections={sections.filter((s: any) => s.type === 'header')} 
          shopHandle={shop.handle}
          products={[]}
        />
      )}

      {/* FIXED CART DISPLAY - Shows actual cart items (always at top) */}
      <CartDisplay 
        shopHandle={shop.handle} 
        pageTitle={pageTitle}
        checkoutButtonText={checkoutButtonText}
      />

      {/* Custom sections BELOW cart (from Page builder) */}
      {sections.filter((s: any) => s.type !== 'header').length > 0 && (
        <SectionRenderer 
          sections={sections.filter((s: any) => s.type !== 'header')} 
          shopHandle={shop.handle}
          products={[]}
        />
      )}
    </ShopThemeWrapper>
  );
}
