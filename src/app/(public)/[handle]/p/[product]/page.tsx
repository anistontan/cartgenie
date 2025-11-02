import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/AddToCartButton';
import { ShopHeader } from '@/components/ShopHeader';

export const revalidate = 60;

export default async function ProductPage({ params }: { params: { handle: string; product: string } }) {
  const { data: shop } = await supabase
    .from('Shop')
    .select('*')
    .eq('handle', params.handle)
    .single();
  
  if (!shop || shop.status !== 'active') return notFound();
  
  const { data: product } = await supabase
    .from('Product')
    .select('*, ProductMedia(*), Variant(*)')
    .eq('shopId', shop.id)
    .eq('slug', params.product)
    .eq('status', 'active')
    .single();
  
  if (!product) return notFound();

  return (
    <>
      <ShopHeader shopName={shop.name} shopHandle={shop.handle} shopId={shop.id} />
      <main className="mx-auto max-w-4xl p-6">
        <a href={`/${shop.handle}`} className="text-sm text-gray-600 hover:underline">
          ← Back to shop
        </a>
      <h1 className="text-3xl font-bold mt-2">{product.title}</h1>
      <p className="mt-4 text-gray-700 whitespace-pre-wrap">{product.description}</p>
      <div className="mt-6 text-2xl font-bold">
        ${(product.priceCents / 100).toFixed(2)} {product.currency}
      </div>
      
      <AddToCartButton 
        product={{
          id: product.id,
          title: product.title,
          priceCents: product.priceCents,
          currency: product.currency,
          slug: product.slug,
          imageUrl: product.imageUrl, // Use imageUrl from Product table
        }}
        shopId={shop.id}
        shopHandle={shop.handle}
      />
      </main>
    </>
  );
}

