import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string || 'auto';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // For now, use demo shop ID - in production, get from session
    const shopId = 'demo_shop_123';
    
    const url = await uploadImage(file, `shops/${shopId}/images`, {
      maxWidth: type === 'landscape' ? 1920 : type === 'square' ? 800 : 1200,
      quality: 85,
    });

    return NextResponse.json({ url });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Upload failed' },
      { status: 500 }
    );
  }
}

