import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { ShopHeader } from '@/components/ShopHeader';
import { ShopThemeWrapper } from '@/components/ShopThemeWrapper';
import { SectionRenderer } from '@/components/SectionRenderer';

export const revalidate = 60; // ISR

export default async function ShopHome({ 
  params,
  searchParams 
}: { 
  params: { handle: string };
  searchParams: { preview?: string };
}) {
  const { data: shop } = await supabase
    .from('Shop')
    .select('*')
    .eq('handle', params.handle)
    .single();
  
  if (!shop || shop.status !== 'active') return notFound();
  
  const { data: products } = await supabase
    .from('Product')
    .select('*')
    .eq('shopId', shop.id)
    .eq('status', 'active')
    .order('createdAt', { ascending: false })
    .limit(12);

  // Load main page from new Page table
  const { data: mainPage } = await supabase
    .from('Page')
    .select('*')
    .eq('shopId', shop.id)
    .eq('type', 'main')
    .single();

  // Get sections from page
  const sections = mainPage?.sectionsJson || [];
  
  // Only show published sections (unless preview mode)
  const shouldShowDraft = searchParams.preview === 'draft';
  const visibleSections = shouldShowDraft || mainPage?.isPublished 
    ? sections 
    : [];

  // Check if sections include a header
  const hasHeaderSection = visibleSections.some((s: any) => s.type === 'header' && s.enabled);

  const theme = (shop.themeJson as any) || {};

  return (
    <ShopThemeWrapper theme={theme}>
      {/* Only show old header if no custom header section exists */}
      {!hasHeaderSection && (
        <ShopHeader 
          shopName={shop.name} 
          shopHandle={shop.handle} 
          shopId={shop.id}
          logoUrl={theme.logoUrl}
          theme={theme}
        />
      )}
      
      {/* Render custom sections if available */}
      {visibleSections.length > 0 ? (
        <SectionRenderer 
          sections={visibleSections} 
          shopHandle={shop.handle}
          products={products || []}
        />
      ) : (
        /* Default view if no sections or not published */
        <>
          {!mainPage?.isPublished && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mx-6 my-4">
              <p className="font-bold">Page Not Published</p>
              <p className="text-sm">
                This page hasn't been published yet. Go to the Website Builder and click "Publish" to make it live.
              </p>
            </div>
          )}

          {theme.bannerUrl && (
            <div className="w-full h-64 overflow-hidden">
              <img src={theme.bannerUrl} alt="Shop banner" className="w-full h-full object-cover" />
            </div>
          )}
          
          <main className="mx-auto max-w-5xl p-6">
            <h2 className="text-2xl font-bold mb-6">Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
              {products && products.length > 0 ? (
                products.map((p: any) => (
                  <a key={p.id} href={`/${shop.handle}/p/${p.slug}`} className="border rounded p-4 hover:shadow">
                    <div className="text-lg font-semibold">{p.title}</div>
                    <div className="text-gray-600">{(p.priceCents / 100).toFixed(2)} {p.currency}</div>
                  </a>
                ))
              ) : (
                <p>No products yet.</p>
              )}
            </div>
          </main>
        </>
      )}
    </ShopThemeWrapper>
  );
}
