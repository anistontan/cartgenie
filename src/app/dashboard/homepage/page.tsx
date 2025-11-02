import { supabase } from '@/lib/supabase';
import { HomepageBuilder } from '@/components/HomepageBuilder';

export default async function HomepagePage() {
  // In production, get shop from authenticated user
  const { data: shop } = await supabase.from('Shop').select('*').eq('handle', 'demo').single();

  if (!shop) {
    return <div>Shop not found</div>;
  }

  const theme = (shop.themeJson as any) || {};
  const layout = theme.layout || { sections: [], publishedAt: null };

  return <HomepageBuilder shop={shop} initialLayout={layout} />;
}

