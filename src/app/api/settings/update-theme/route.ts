import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const shopId = formData.get('shopId') as string;
    const thankYouMessage = formData.get('thankYouMessage') as string;
    const thankYouSubtext = formData.get('thankYouSubtext') as string;
    const thankYouExtraInfo = formData.get('thankYouExtraInfo') as string;

    if (!shopId) {
      return NextResponse.json({ error: 'Shop ID required' }, { status: 400 });
    }

    // Get current theme
    const { data: shop } = await supabase
      .from('Shop')
      .select('themeJson')
      .eq('id', shopId)
      .single();

    const currentTheme = (shop?.themeJson as any) || {};

    // Update theme with new thank you page settings
    const updatedTheme = {
      ...currentTheme,
      thankYouMessage: thankYouMessage || undefined,
      thankYouSubtext: thankYouSubtext || undefined,
      thankYouExtraInfo: thankYouExtraInfo || undefined,
    };

    // Save to database
    const { error } = await supabase
      .from('Shop')
      .update({ themeJson: updatedTheme })
      .eq('id', shopId);

    if (error) {
      throw error;
    }

    // Redirect back to settings page
    return NextResponse.redirect(new URL('/dashboard/settings', req.url));
  } catch (error) {
    console.error('Error updating theme:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}

