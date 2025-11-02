import { supabase } from './supabase';

const BUCKET_NAME = 'shop-assets';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

export async function uploadShopImage(
  file: File,
  shopId: string,
  folder: 'logos' | 'banners' | 'products'
): Promise<{ url: string; path: string } | { error: string }> {
  try {
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return { error: 'File size must be less than 2MB' };
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { error: 'Only image files (JPG, PNG, WebP, GIF) are allowed' };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const ext = file.name.split('.').pop();
    const filename = `${folder}/${shopId}/${timestamp}-${randomStr}.${ext}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(filename, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      console.error('Upload error:', error);
      return { error: 'Failed to upload file' };
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

    return { url: publicUrl, path: data.path };
  } catch (error) {
    console.error('Upload error:', error);
    return { error: 'Failed to upload file' };
  }
}

export async function deleteShopImage(path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);
    if (error) {
      console.error('Delete error:', error);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

export async function getShopStorageUsage(shopId: string): Promise<number> {
  try {
    // List all files for this shop
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list('', {
      limit: 1000,
      search: shopId,
    });

    if (error || !data) return 0;

    // Calculate total size
    const totalBytes = data.reduce((sum, file) => sum + (file.metadata?.size || 0), 0);
    return totalBytes;
  } catch (error) {
    console.error('Storage usage error:', error);
    return 0;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Simplified upload function for general use
export async function uploadImage(
  file: File,
  folder: string,
  options?: { maxWidth?: number; quality?: number }
): Promise<string> {
  try {
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size must be less than 2MB');
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Only image files (JPG, PNG, WebP, GIF) are allowed');
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const ext = file.name.split('.').pop();
    const filename = `${folder}/${timestamp}-${randomStr}.${ext}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(filename, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      console.error('Upload error:', error);
      throw new Error('Failed to upload file');
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

    return publicUrl;
  } catch (error: any) {
    console.error('Upload error:', error);
    throw new Error(error.message || 'Failed to upload file');
  }
}

