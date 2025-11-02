import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET all products for a shop
export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get('shopId');

  if (!shopId) {
    return NextResponse.json({ error: 'shopId required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('Product')
    .select('*')
    .eq('shopId', shopId)
    .order('createdAt', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data });
}

// POST create new product
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopId, title, description, priceCents, imageUrl } = body;

    if (!shopId || !title || priceCents === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate slug from title
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Generate a unique ID using cuid pattern
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    const productId = `prod_${timestamp}${random}`;

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('Product')
      .insert({
        id: productId,
        shopId,
        title,
        description: description || '',
        priceCents,
        currency: 'USD',
        slug,
        status: 'active',
        imageUrl: imageUrl || null,
        createdAt: now,
        updatedAt: now,
      })
      .select()
      .single();

    if (error) {
      console.error('Create product error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ product: data });
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

