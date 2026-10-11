/*
# RentSmart AI - Complete Database Schema

Creates the full schema for the AI-Based Smart Rental House Finder application.

## Tables Created
1. profiles — extends auth.users with full_name, phone, user_type (tenant/owner/admin)
2. properties — rental property listings with rent, location, BHK, parking, furnishing, amenities, photos, availability, owner contact, verification/suspicious flags, lat/lng
3. favorites — saved properties by users (many-to-many user↔property)
4. rental_requests — tenant requests to rent a property with status (Pending/Accepted/Rejected) and owner reply
5. inquiries — contact messages between tenants and property owners
6. notifications — user notifications for requests, replies, etc.
7. recent_searches — tenant search history stored as JSONB params

## Security (RLS)
- profiles: authenticated can read all profiles; users can insert/update/delete own profile
- properties: anon+authenticated can read (public browsing); owners can insert/update/delete own; admin can manage all
- favorites: users can CRUD own favorites only
- rental_requests: tenants read own requests; owners read requests for their properties; admin reads all; owners update status
- inquiries: tenants and owners can read/insert relevant inquiries; owners can update (reply)
- notifications: users read/update/delete own; any authenticated can insert (for cross-user notifications)
- recent_searches: users can CRUD own searches

## Triggers
- Auto-create profile row when a new auth user registers (reads full_name, phone, user_type from signup metadata)

## Helper Functions
- is_admin() — checks if current user has admin role in profiles
*/

-- ============ PROFILES (must exist before is_admin function) ============
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  user_type text NOT NULL DEFAULT 'tenant' CHECK (user_type IN ('tenant', 'owner', 'admin')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- ============ HELPER FUNCTION (now profiles exists) ============
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND user_type = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============ PROPERTIES ============
CREATE TABLE IF NOT EXISTS public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  monthly_rent numeric NOT NULL,
  location text NOT NULL,
  bhk int NOT NULL DEFAULT 2,
  rooms int NOT NULL DEFAULT 2,
  bathrooms int NOT NULL DEFAULT 2,
  parking text NOT NULL DEFAULT 'No' CHECK (parking IN ('Yes', 'No')),
  furnishing text NOT NULL DEFAULT 'Unfurnished' CHECK (furnishing IN ('Furnished', 'Semi-Furnished', 'Unfurnished')),
  property_type text NOT NULL DEFAULT 'Apartment',
  amenities text[] DEFAULT '{}',
  photos text[] DEFAULT '{}',
  availability text NOT NULL DEFAULT 'Available' CHECK (availability IN ('Available', 'Rented')),
  owner_name text NOT NULL DEFAULT '',
  owner_phone text NOT NULL DEFAULT '',
  owner_email text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  suspicious boolean NOT NULL DEFAULT false,
  suspicious_reasons text[] DEFAULT '{}',
  latitude numeric DEFAULT NULL,
  longitude numeric DEFAULT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "properties_select_public" ON public.properties;
CREATE POLICY "properties_select_public" ON public.properties FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "properties_insert_own" ON public.properties;
CREATE POLICY "properties_insert_own" ON public.properties FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "properties_update_own_or_admin" ON public.properties;
CREATE POLICY "properties_update_own_or_admin" ON public.properties FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id OR public.is_admin())
  WITH CHECK (auth.uid() = owner_id OR public.is_admin());

DROP POLICY IF EXISTS "properties_delete_own_or_admin" ON public.properties;
CREATE POLICY "properties_delete_own_or_admin" ON public.properties FOR DELETE
  TO authenticated USING (auth.uid() = owner_id OR public.is_admin());

-- ============ FAVORITES ============
CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, property_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "favorites_select_own" ON public.favorites;
CREATE POLICY "favorites_select_own" ON public.favorites FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON public.favorites;
CREATE POLICY "favorites_insert_own" ON public.favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON public.favorites;
CREATE POLICY "favorites_delete_own" ON public.favorites FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============ RENTAL REQUESTS ============
CREATE TABLE IF NOT EXISTS public.rental_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'Rejected')),
  owner_reply text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.rental_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "requests_select_related" ON public.rental_requests;
CREATE POLICY "requests_select_related" ON public.rental_requests FOR SELECT
  TO authenticated USING (auth.uid() = tenant_id OR auth.uid() = owner_id OR public.is_admin());

DROP POLICY IF EXISTS "requests_insert_tenant" ON public.rental_requests;
CREATE POLICY "requests_insert_tenant" ON public.rental_requests FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = tenant_id);

DROP POLICY IF EXISTS "requests_update_related" ON public.rental_requests;
CREATE POLICY "requests_update_related" ON public.rental_requests FOR UPDATE
  TO authenticated USING (auth.uid() = tenant_id OR auth.uid() = owner_id OR public.is_admin())
  WITH CHECK (auth.uid() = tenant_id OR auth.uid() = owner_id OR public.is_admin());

DROP POLICY IF EXISTS "requests_delete_tenant_or_admin" ON public.rental_requests;
CREATE POLICY "requests_delete_tenant_or_admin" ON public.rental_requests FOR DELETE
  TO authenticated USING (auth.uid() = tenant_id OR public.is_admin());

-- ============ INQUIRIES ============
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text DEFAULT '',
  owner_reply text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "inquiries_select_related" ON public.inquiries;
CREATE POLICY "inquiries_select_related" ON public.inquiries FOR SELECT
  TO authenticated USING (auth.uid() = tenant_id OR auth.uid() = owner_id OR public.is_admin());

DROP POLICY IF EXISTS "inquiries_insert_tenant" ON public.inquiries;
CREATE POLICY "inquiries_insert_tenant" ON public.inquiries FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = tenant_id);

DROP POLICY IF EXISTS "inquiries_update_owner" ON public.inquiries;
CREATE POLICY "inquiries_update_owner" ON public.inquiries FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id OR auth.uid() = tenant_id OR public.is_admin())
  WITH CHECK (auth.uid() = owner_id OR auth.uid() = tenant_id OR public.is_admin());

-- ============ NOTIFICATIONS ============
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info',
  read boolean NOT NULL DEFAULT false,
  link text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_any" ON public.notifications;
CREATE POLICY "notifications_insert_any" ON public.notifications FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete_own" ON public.notifications;
CREATE POLICY "notifications_delete_own" ON public.notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============ RECENT SEARCHES ============
CREATE TABLE IF NOT EXISTS public.recent_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  search_params jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.recent_searches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "searches_select_own" ON public.recent_searches;
CREATE POLICY "searches_select_own" ON public.recent_searches FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "searches_insert_own" ON public.recent_searches;
CREATE POLICY "searches_insert_own" ON public.recent_searches FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "searches_delete_own" ON public.recent_searches;
CREATE POLICY "searches_delete_own" ON public.recent_searches FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============ TRIGGER: Auto-create profile on signup ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, user_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'user_type', 'tenant')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_properties_location ON public.properties(location);
CREATE INDEX IF NOT EXISTS idx_properties_availability ON public.properties(availability);
CREATE INDEX IF NOT EXISTS idx_properties_owner ON public.properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_requests_tenant ON public.rental_requests(tenant_id);
CREATE INDEX IF NOT EXISTS idx_requests_owner ON public.rental_requests(owner_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
