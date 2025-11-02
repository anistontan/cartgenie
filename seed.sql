-- Insert demo user
INSERT INTO "User" (id, email, name, "createdAt")
VALUES ('demo_user_123', 'demo@cartgenie.local', 'Demo Seller', NOW())
ON CONFLICT (email) DO NOTHING;

-- Insert demo shop
INSERT INTO "Shop" (id, "ownerId", handle, name, status, currency, locale, "createdAt")
VALUES ('demo_shop_123', 'demo_user_123', 'demo', 'Demo Shop', 'active', 'USD', 'en-US', NOW())
ON CONFLICT (handle) DO NOTHING;

-- Insert 4 demo products
INSERT INTO "Product" (id, "shopId", title, description, "priceCents", currency, status, slug, "createdAt", "updatedAt")
VALUES 
  ('prod_1', 'demo_shop_123', 'Sample Product 1', 'A great product to demonstrate CartGenie.', 1999, 'USD', 'active', 'sample-product-1', NOW(), NOW()),
  ('prod_2', 'demo_shop_123', 'Sample Product 2', 'A great product to demonstrate CartGenie.', 2499, 'USD', 'active', 'sample-product-2', NOW(), NOW()),
  ('prod_3', 'demo_shop_123', 'Sample Product 3', 'A great product to demonstrate CartGenie.', 2999, 'USD', 'active', 'sample-product-3', NOW(), NOW()),
  ('prod_4', 'demo_shop_123', 'Sample Product 4', 'A great product to demonstrate CartGenie.', 3499, 'USD', 'active', 'sample-product-4', NOW(), NOW())
ON CONFLICT ("shopId", slug) DO NOTHING;

