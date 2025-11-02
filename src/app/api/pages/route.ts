import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { shopId, title, slug, type } = await req.json();

    if (!shopId || !title || !slug) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate unique ID
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    const pageId = `page_${timestamp}${random}`;

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('Page')
      .insert({
        id: pageId,
        shopId,
        type: type || 'custom',
        title,
        slug,
        sectionsJson: [],
        isPublished: false,
        createdAt: now,
        updatedAt: now,
      })
      .select()
      .single();

    if (error) {
      console.error('Create page error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ page: data });
  } catch (error: any) {
    console.error('Create page error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create page' }, { status: 500 });
  }
}


