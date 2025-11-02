-- Migration Step 1: Add enum values and column
-- Run this FIRST in Supabase SQL Editor

-- Add new enum values to PageType
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'cart';
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'thankyou';

-- Add metadataJson column to Page table
ALTER TABLE "Page" ADD COLUMN IF NOT EXISTS "metadataJson" JSONB DEFAULT '{}'::jsonb;


