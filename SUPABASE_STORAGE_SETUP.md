# Supabase Storage Setup

## Create Storage Bucket

1. Go to your Supabase Dashboard
2. Click **Storage** in the left sidebar
3. Click **"New bucket"**
4. Create a bucket with these settings:
   - **Name:** `shop-assets`
   - **Public:** ✅ Yes (check this box)
   - Click **"Create bucket"**

## Set Up Storage Policies (RLS)

After creating the bucket, set up policies to allow uploads:

1. Click on the `shop-assets` bucket
2. Go to **Policies** tab
3. Click **"New Policy"**

### Policy 1: Allow Public Read
```sql
CREATE POLICY "Public Access"
ON storage.objects 
FOR SELECT
TO public
USING ( bucket_id = 'shop-assets' );
```

### Policy 2: Allow Authenticated Upload
```sql
CREATE POLICY "Allow uploads"
ON storage.objects 
FOR INSERT
TO public
WITH CHECK ( bucket_id = 'shop-assets' );
```

### Policy 3: Allow Authenticated Delete
```sql
CREATE POLICY "Allow deletes"
ON storage.objects 
FOR DELETE
TO public
USING ( bucket_id = 'shop-assets' );
```

---

## OR Use the UI (Easier!)

Instead of SQL, use Supabase's Policy Templates:

1. Click on `shop-assets` bucket
2. Go to **Policies** tab  
3. Click **"New Policy"**
4. Choose **"For full customization"** or templates:
   - **SELECT**: Check "Enable read access for all users"
   - **INSERT**: Check "Enable insert for all users"  
   - **DELETE**: Check "Enable delete for all users"
5. Click **"Review"** then **"Save policy"**

## Test Upload

After setup, you can test by:
1. Go to `/dashboard/appearance`
2. Try uploading a logo
3. Should see it appear immediately!

## Storage Quota

- Each shop is limited to **250MB**
- Enforced in the upload API routes
- Shown in the appearance editor

---

**That's it!** Your Supabase Storage is ready for CartGenie! 🎉

