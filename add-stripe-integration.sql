-- Add a mock Stripe Connect integration for the demo shop
-- Replace 'acct_test_12345' with a real Stripe account ID if you have one

INSERT INTO "Integration" (id, "shopId", type, "externalAccountId", "onboardingStatus")
VALUES (
  'integration_demo_stripe',
  'demo_shop_123',
  'stripe',
  'acct_test_12345',  -- Replace with your actual Stripe Connect account ID
  'complete'
)
ON CONFLICT (type, "shopId") 
DO UPDATE SET 
  "externalAccountId" = EXCLUDED."externalAccountId",
  "onboardingStatus" = 'complete';

