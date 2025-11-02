# 🚀 Quick Start: Shopping Cart & Checkout

## Step 1: Run Database Migration

**📋 Copy and paste this SQL into your Supabase SQL Editor:**

```sql
-- Migration: Add cart and thankyou page types
-- Run this in Supabase SQL Editor

-- Step 1: Add new enum values to PageType
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'cart';
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'thankyou';

-- Step 1.5: Add metadataJson column to Page table
ALTER TABLE "Page" ADD COLUMN IF NOT EXISTS "metadataJson" JSONB DEFAULT '{}'::jsonb;

-- Step 2: Create cart and thankyou pages for existing shops
DO $$
DECLARE
  shop_record RECORD;
BEGIN
  FOR shop_record IN SELECT id, handle FROM "Shop"
  LOOP
    -- Create cart page
    INSERT INTO "Page" (id, "shopId", type, title, slug, "sectionsJson", "isPublished", "createdAt", "updatedAt")
    VALUES (
      'cart-' || shop_record.id,
      shop_record.id,
      'cart'::"PageType",
      'Shopping Cart',
      'cart',
      '[]'::jsonb,
      false,
      NOW(),
      NOW()
    )
    ON CONFLICT ("shopId", slug) DO NOTHING;

    -- Create thankyou page
    INSERT INTO "Page" (id, "shopId", type, title, slug, "sectionsJson", "isPublished", "createdAt", "updatedAt")
    VALUES (
      'thankyou-' || shop_record.id,
      shop_record.id,
      'thankyou'::"PageType",
      'Thank You',
      'thank-you',
      '[{
        "id": "thankyou-default",
        "type": "thankyou",
        "order": 0,
        "enabled": true,
        "config": {
          "title": "Thank You for Your Order!",
          "message": "We''ve received your order and will process it shortly. You''ll receive a confirmation email soon.",
          "showOrderSummary": true
        }
      }]'::jsonb,
      false,
      NOW(),
      NOW()
    )
    ON CONFLICT ("shopId", slug) DO NOTHING;
  END LOOP;
END $$;

-- Step 3: Verify
SELECT 
  s.handle as shop_handle,
  p.type as page_type,
  p.title,
  p.slug,
  p."isPublished"
FROM "Page" p
JOIN "Shop" s ON p."shopId" = s.id
ORDER BY s.handle, 
  CASE p.type
    WHEN 'main' THEN 1
    WHEN 'custom' THEN 2
    WHEN 'cart' THEN 3
    WHEN 'checkout' THEN 4
    WHEN 'thankyou' THEN 5
  END;
```

---

## Step 2: Test Locally

### Navigate to Website Builder
1. Go to `http://localhost:3000/dashboard/website`
2. You should see tabs: **Main 🔒 | Shopping Cart 🔒 | Checkout 🔒 | Thank You ❌**

### Test Page Order Enforcement
- ✅ Try adding a custom page (click **+**)
  - It should insert between **Main** and **Shopping Cart**
- ✅ Try dragging **Main**, **Shopping Cart**, or **Checkout** tabs
  - They should NOT move (locked 🔒)
- ✅ Try deleting **Thank You** page (click **×** on tab)
  - It should be deletable ❌
- ✅ Try deleting **Shopping Cart**
  - It should be blocked 🔒

### Test Shopping Cart Page
1. Click **Shopping Cart** tab
2. ✅ Click on "Shopping Cart" heading and edit it
3. ✅ The cart display (products, quantities, total) should be visible but NOT editable
4. ✅ Try adding sections from left panel (only About, Gallery, CTA, Image, Testimonials should appear)
5. ✅ Forms, File Upload, and Stripe sections should NOT be available

### Test Checkout Page
1. Click **Checkout** tab
2. ✅ Add a **Form** section (e.g., customer info: name, email, phone)
3. ✅ Add a **File Upload** section (e.g., payment proof)
4. ✅ Scroll to bottom → you should see a **single submit button**
5. ✅ Click on the button text and edit it (e.g., "Complete Order", "Submit")
6. ✅ Changes should auto-save every 2 seconds

### Test Thank You Page
1. Click **Thank You** tab
2. ✅ Click on title and edit it
3. ✅ Click on message and edit it
4. ✅ The order summary section should NOT be editable (fixed)

---

## Step 3: Test Form Submissions

### Navigate to Form Submissions Dashboard
1. Go to `http://localhost:3000/dashboard/forms`
2. You should see an empty state (no submissions yet)

### Create a Test Submission (Manual)
Run this SQL in Supabase to create a test submission:

```sql
INSERT INTO "FormSubmission" (id, "shopId", "pageId", "dataJson", "createdAt")
VALUES (
  'test-submission-1',
  (SELECT id FROM "Shop" LIMIT 1), -- Replace with your shop ID
  (SELECT id FROM "Page" WHERE type = 'checkout' LIMIT 1),
  '{
    "formData": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1 555-0100",
      "message": "Test order"
    },
    "fileUploads": [
      {"name": "receipt.jpg", "url": "https://example.com/receipt.jpg"}
    ],
    "cartItems": [
      {
        "title": "Product A",
        "variant": "Blue",
        "qty": 2,
        "unitPriceCents": 9999,
        "imageUrl": "https://via.placeholder.com/150"
      }
    ],
    "orderId": "test-order-123",
    "submittedAt": "2025-01-15T10:30:00Z"
  }'::jsonb,
  NOW()
);
```

### Test CSV Export
1. Refresh `/dashboard/forms`
2. Click **📥 Export CSV** button
3. A file should download: `form-submissions-{shopId}-{timestamp}.csv`
4. Open in Excel/Google Sheets
5. ✅ Check columns: Submission ID, Date, Order ID, Total, Name, Email, Phone, Message, File Uploads, Cart Items

---

## Step 4: Deploy to Production

```bash
git add .
git commit -m "feat: Add shopping cart, checkout, and form submissions"
git push
```

Vercel will automatically deploy.

---

## 🎉 You're Done!

### What You Built
- ✅ Shopping Cart page with fixed cart display + optional sections
- ✅ Checkout page with single submit button (collects all forms + files)
- ✅ Thank You page with editable success message
- ✅ Page order enforcement (Main → Custom → Cart → Checkout → Thank You)
- ✅ Form submissions dashboard with CSV export

### Next Steps
1. **Add real cart functionality** (add to cart button, actual products)
2. **Integrate Stripe payments** (real payment processing)
3. **Send email notifications** (order confirmations via Resend)
4. **Build customer-facing pages** (public storefront at `/{shopHandle}`)

---

**Need Help?**
- See `IMPLEMENTATION_SUMMARY.md` for detailed technical documentation
- See `CHECKOUT_FLOW_DIAGRAM.md` for visual flow diagrams
- Check `migrations/add-cart-thankyou-pages.sql` for the full migration script

🚀 **Happy Building!**


