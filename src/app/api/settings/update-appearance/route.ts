import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const shopId = formData.get('shopId') as string;
    const shopName = formData.get('shopName') as string;
    const logoUrl = formData.get('logoUrl') as string;
    const bannerUrl = formData.get('bannerUrl') as string;
    const primaryColor = formData.get('primaryColor') as string;
    const backgroundColor = formData.get('backgroundColor') as string;
    const fontFamily = formData.get('fontFamily') as string;
    const borderRadius = formData.get('borderRadius') as string;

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

    // Update theme
    const updatedTheme = {
      ...currentTheme,
      logoUrl: logoUrl || undefined,
      bannerUrl: bannerUrl || undefined,
      primaryColor: primaryColor || undefined,
      backgroundColor: backgroundColor || undefined,
      fontFamily: fontFamily || undefined,
      borderRadius: borderRadius || undefined,
    };

    // Update shop name and theme
    const { error } = await supabase
      .from('Shop')
      .update({
        name: shopName || shop?.name,
        themeJson: updatedTheme,
      })
      .eq('id', shopId);

    if (error) {
      throw error;
    }

    // Redirect back to appearance page
    return NextResponse.redirect(new URL('/dashboard/appearance', req.url));
  } catch (error) {
    console.error('Error updating appearance:', error);
    return NextResponse.json({ error: 'Failed to update appearance' }, { status: 500 });
  }
}

