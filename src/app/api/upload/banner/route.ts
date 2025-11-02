import { NextRequest, NextResponse } from 'next/server';
import { uploadShopImage, getShopStorageUsage } from '@/lib/storage';

export const runtime = 'nodejs';

const STORAGE_QUOTA = 250 * 1024 * 1024; // 250MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const shopId = formData.get('shopId') as string;

    if (!file || !shopId) {
      return NextResponse.json({ error: 'File and shop ID required' }, { status: 400 });
    }

    // Check storage quota
    const currentUsage = await getShopStorageUsage(shopId);
    if (currentUsage + file.size > STORAGE_QUOTA) {
      return NextResponse.json(
        { error: 'Storage quota exceeded. Maximum 250MB per shop.' },
        { status: 400 }
      );
    }

    // Upload file
    const result = await uploadShopImage(file, shopId, 'banners');

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ url: result.url, path: result.path });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

