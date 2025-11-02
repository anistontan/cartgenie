-- Drop existing table if it has wrong schema
DROP TABLE IF EXISTS "FormSubmission";

-- Create FormSubmission table to store all form submissions
CREATE TABLE "FormSubmission" (
  id TEXT PRIMARY KEY DEFAULT ('submission_' || gen_random_uuid()::text),
  "shopId" TEXT NOT NULL REFERENCES "Shop"(id) ON DELETE CASCADE,
  "pageType" TEXT NOT NULL, -- 'checkout', 'contact', 'custom'
  "formData" JSONB NOT NULL, -- All form field data
  "orderId" TEXT REFERENCES "Order"(id) ON DELETE SET NULL, -- Link to order
  "submittedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX "FormSubmission_shopId_idx" ON "FormSubmission"("shopId");
CREATE INDEX "FormSubmission_orderId_idx" ON "FormSubmission"("orderId");
CREATE INDEX "FormSubmission_submittedAt_idx" ON "FormSubmission"("submittedAt" DESC);

-- Verify table was created
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'FormSubmission'
ORDER BY ordinal_position;

