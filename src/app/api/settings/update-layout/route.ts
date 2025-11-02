import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { shopId, sections, publish } = await req.json();

    if (!shopId || !sections) {
      return NextResponse.json({ error: 'Shop ID and sections required' }, { status: 400 });
    }

    // Get current theme
    const { data: shop } = await supabase.from('Shop').select('themeJson').eq('id', shopId).single();

    const currentTheme = (shop?.themeJson as any) || {};

    // Update layout
    const updatedTheme = {
      ...currentTheme,
      layout: {
        sections,
        publishedAt: publish ? new Date().toISOString() : currentTheme.layout?.publishedAt,
      },
    };

    // Save to database
    const { error } = await supabase.from('Shop').update({ themeJson: updatedTheme }).eq('id', shopId);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating layout:', error);
    return NextResponse.json({ error: 'Failed to update layout' }, { status: 500 });
  }
}


