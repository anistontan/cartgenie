import { WebsiteBuilderTabs } from '@/components/WebsiteBuilderTabs';
import { supabase } from '@/lib/supabase';

// Disable caching for this page to always get fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function WebsiteBuilderPage() {
  // In production, get shop from authenticated user
  const { data: shop } = await supabase.from('Shop').select('*').eq('handle', 'demo').single();

  if (!shop) {
    return <div className="p-6">Shop not found</div>;
  }

  if (!shop.handle) {
    console.error('[WebsiteBuilderPage] Shop handle is missing!', shop);
    return <div className="p-6">Shop handle is missing. Please check the database.</div>;
  }

  // Fetch all pages for this shop
  const { data: pages } = await supabase
    .from('Page')
    .select('*')
    .eq('shopId', shop.id)
    .order('createdAt', { ascending: true });

  return (
    <div className="h-full overflow-hidden">
      <WebsiteBuilderTabs shopId={shop.id} shopHandle={shop.handle} pages={pages || []} />
    </div>
  );
}

