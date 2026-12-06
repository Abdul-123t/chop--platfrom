-- ====================================================================
-- CHOP — Customer Identity, Unique Usernames & Auth Linking Migration
-- Date: 2026-12-06
-- Strictly additive & idempotent. Preserves existing waitlist, vendor,
-- admin, and order data.
-- ====================================================================

-- 1. Extend profiles with public CHOP identity, preferences & auth tracking
ALTER TABLE IF EXISTS profiles
  ADD COLUMN IF NOT EXISTS display_name TEXT,
  ADD COLUMN IF NOT EXISTS username TEXT,
  ADD COLUMN IF NOT EXISTS food_preferences TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS auth_providers TEXT[] NOT NULL DEFAULT ARRAY['email']::TEXT[],
  ADD COLUMN IF NOT EXISTS preferred_location location_area NOT NULL DEFAULT 'ijebu-ode',
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT false;

-- Enforce case-insensitive unique usernames while allowing NULL during pre-onboarding
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower_unique
  ON profiles (lower(username))
  WHERE username IS NOT NULL;

-- Format check on username (3-20 lowercase alphanumeric + underscore)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_username_format_check'
  ) THEN
    ALTER TABLE profiles
      ADD CONSTRAINT profiles_username_format_check
      CHECK (
        username IS NULL OR
        username ~ '^[a-z0-9_]{3,20}$'
      );
  END IF;
END $$;

-- 2. Private RLS on profiles (keep email addresses private!)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profiles' AND policyname = 'Users read own profile'
  ) THEN
    CREATE POLICY "Users read own profile"
      ON profiles FOR SELECT
      USING (auth.uid() = id OR auth.jwt() ->> 'role' = 'admin');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profiles' AND policyname = 'Users insert own profile'
  ) THEN
    CREATE POLICY "Users insert own profile"
      ON profiles FOR INSERT
      WITH CHECK (auth.uid() = id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'profiles' AND policyname = 'Users update own profile'
  ) THEN
    CREATE POLICY "Users update own profile"
      ON profiles FOR UPDATE
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- 3. Server-side username availability check RPC (never leaks emails or PII)
CREATE OR REPLACE FUNCTION public.check_username_available(p_username TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cleaned TEXT;
BEGIN
  cleaned := lower(trim(regexp_replace(coalesce(p_username, ''), '^@+', '')));
  IF cleaned !~ '^[a-z0-9_]{3,20}$' THEN
    RETURN false;
  END IF;
  RETURN NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE lower(username) = cleaned
  );
END;
$$;

REVOKE ALL ON FUNCTION public.check_username_available(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_username_available(TEXT) TO anon, authenticated;

-- 4. Secure verified-email guest order claiming RPC
-- Only links prior guest orders (customer_id IS NULL) to auth.uid() when the caller's JWT email is verified.
CREATE OR REPLACE FUNCTION public.claim_verified_guest_orders()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_email TEXT;
  v_confirmed_at TIMESTAMPTZ;
  v_updated INTEGER := 0;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN 0;
  END IF;

  SELECT email, email_confirmed_at
    INTO v_email, v_confirmed_at
    FROM auth.users
   WHERE id = v_uid;

  IF v_email IS NULL OR v_confirmed_at IS NULL THEN
    RETURN 0;
  END IF;

  UPDATE public.orders
     SET customer_id = v_uid
   WHERE customer_id IS NULL
     AND lower(customer_email) = lower(v_email);

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_verified_guest_orders() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_verified_guest_orders() TO authenticated;

-- 5. Private RLS on customer_addresses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'customer_addresses' AND policyname = 'Customers manage own addresses'
  ) THEN
    CREATE POLICY "Customers manage own addresses"
      ON customer_addresses FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;
