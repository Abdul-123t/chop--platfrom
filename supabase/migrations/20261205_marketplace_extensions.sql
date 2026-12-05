-- ====================================================================
-- CHOP Marketplace — Additive Non-Breaking Schema Extensions
-- Date: 2026-12-05
-- Preserves all existing tables, data, waitlist records, and policies.
-- ====================================================================

-- 1. Extend vendor_applications with reference tracking, business photo & fulfillment terms
ALTER TABLE IF EXISTS vendor_applications
  ADD COLUMN IF NOT EXISTS reference_number TEXT,
  ADD COLUMN IF NOT EXISTS vendor_type TEXT,
  ADD COLUMN IF NOT EXISTS photo_url TEXT,
  ADD COLUMN IF NOT EXISTS fulfillment_terms TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_vendor_applications_reference_number
  ON vendor_applications (reference_number)
  WHERE reference_number IS NOT NULL;

-- 2. Extend vendors with activation gate, vendor-managed delivery, pickup instructions & bank details
ALTER TABLE IF EXISTS vendors
  ADD COLUMN IF NOT EXISTS reference_number TEXT,
  ADD COLUMN IF NOT EXISTS vendor_type TEXT,
  ADD COLUMN IF NOT EXISTS is_activated BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS delivery_areas location_area[] NOT NULL DEFAULT ARRAY['ijebu-ode']::location_area[],
  ADD COLUMN IF NOT EXISTS vendor_delivery_fee INTEGER,
  ADD COLUMN IF NOT EXISTS delivery_conditions TEXT,
  ADD COLUMN IF NOT EXISTS pickup_instructions TEXT,
  ADD COLUMN IF NOT EXISTS food_categories TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS bank_details JSONB,
  ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(4, 2) NOT NULL DEFAULT 0.10;

-- 3. Extend food_categories with rich taxonomy metadata
ALTER TABLE IF EXISTS food_categories
  ADD COLUMN IF NOT EXISTS popular_items TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS image_alt TEXT,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

-- 4. Extend menu_items with dish classification, search tags, sharing collections & image alt text
ALTER TABLE IF EXISTS menu_items
  ADD COLUMN IF NOT EXISTS food_type TEXT,
  ADD COLUMN IF NOT EXISTS secondary_tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS collection_slugs TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS serving_info TEXT,
  ADD COLUMN IF NOT EXISTS image_alt TEXT;

-- 5. Add complaints table (idempotent)
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
  vendor_name TEXT NOT NULL,
  issue_type TEXT NOT NULL CHECK (issue_type IN ('missing_item', 'late_delivery', 'quality_issue', 'other')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Add refund_records table (idempotent)
CREATE TABLE IF NOT EXISTS refund_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
  vendor_name TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processed' CHECK (status IN ('requested', 'approved', 'processed', 'rejected')),
  processed_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  processed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable RLS cleanly on new tables
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE refund_records ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'complaints' AND policyname = 'Public insert complaints'
  ) THEN
    CREATE POLICY "Public insert complaints" ON complaints FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'complaints' AND policyname = 'Admins manage complaints'
  ) THEN
    CREATE POLICY "Admins manage complaints" ON complaints FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'refund_records' AND policyname = 'Admins manage refunds'
  ) THEN
    CREATE POLICY "Admins manage refunds" ON refund_records FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
  END IF;
END $$;
