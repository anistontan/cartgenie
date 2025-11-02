-- Run this in Supabase SQL Editor to allow uploads to shop-assets bucket

-- Policy 1: Allow anyone to read files (SELECT)
CREATE POLICY "Allow public read access"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'shop-assets');

-- Policy 2: Allow anyone to upload files (INSERT)
CREATE POLICY "Allow public uploads"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'shop-assets');

-- Policy 3: Allow anyone to update files (UPDATE)
CREATE POLICY "Allow public updates"
ON storage.objects
FOR UPDATE
TO public
USING (bucket_id = 'shop-assets')
WITH CHECK (bucket_id = 'shop-assets');

-- Policy 4: Allow anyone to delete files (DELETE)
CREATE POLICY "Allow public deletes"
ON storage.objects
FOR DELETE
TO public
USING (bucket_id = 'shop-assets');

