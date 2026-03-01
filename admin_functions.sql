-- ============================================
-- Admin Panel RPC Functions for Lọ Phim
-- Run this in: Supabase Dashboard > SQL Editor
-- https://supabase.com/dashboard/project/uphssoioamcovanchjjz/sql/new
-- ============================================

-- 1. List all auth users (email, created_at, last_sign_in_at)
CREATE OR REPLACE FUNCTION public.get_admin_users()
RETURNS TABLE (
  id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  email_confirmed_at timestamptz,
  raw_user_meta_data jsonb
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    id, 
    email::text, 
    created_at, 
    last_sign_in_at, 
    email_confirmed_at,
    raw_user_meta_data
  FROM auth.users
  ORDER BY created_at DESC;
$$;

-- 2. Read ALL user_saves rows (bypasses RLS for admin panel)
CREATE OR REPLACE FUNCTION public.get_admin_user_saves()
RETURNS TABLE (
  user_id uuid,
  data jsonb,
  updated_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT user_id, data, updated_at
  FROM public.user_saves
  ORDER BY updated_at DESC;
$$;

-- 3. Announcements table for broadcast messages
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Add image_url column in case table already exists
ALTER TABLE public.announcements ADD COLUMN IF NOT EXISTS image_url text;

-- RLS for announcements
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Drop policy if exists so we can rerun this file safely
DROP POLICY IF EXISTS "Anyone can read announcements" ON public.announcements;

-- Anyone can read announcements
CREATE POLICY "Anyone can read announcements" ON public.announcements
  FOR SELECT USING (true);

-- 4. RPC to create announcements (bypasses RLS)
CREATE OR REPLACE FUNCTION public.create_announcement(p_message text, p_image_url text DEFAULT NULL)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO public.announcements (message, image_url)
  VALUES (p_message, p_image_url);
$$;

-- 5. RPC to update announcements (bypasses RLS)
CREATE OR REPLACE FUNCTION public.update_announcement(p_id uuid, p_message text, p_image_url text DEFAULT NULL)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.announcements
  SET message = p_message,
      image_url = p_image_url
  WHERE id = p_id;
$$;

-- 6. RPC to delete announcements (bypasses RLS)
CREATE OR REPLACE FUNCTION public.delete_announcement(p_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.announcements
  WHERE id = p_id;
$$;
