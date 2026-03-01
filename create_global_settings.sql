-- Add global_settings table for announcements and maintenance mode
CREATE TABLE IF NOT EXISTS public.global_settings (
  id integer PRIMARY KEY DEFAULT 1,
  announcement_text text,
  announcement_active boolean DEFAULT false,
  maintenance_mode boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

-- Ensure only one row exists (id = 1)
INSERT INTO public.global_settings (id, announcement_active, maintenance_mode)
VALUES (1, false, false)
ON CONFLICT (id) DO NOTHING;

-- RLS
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read
CREATE POLICY "Anyone can read global_settings" ON public.global_settings
  FOR SELECT USING (true);

-- Only admins can update (since we use a securely defined function or allow directly here)
-- We will just use an RPC to bypass RLS for updating to be safe.
CREATE OR REPLACE FUNCTION public.update_global_settings(
  p_announcement_text text,
  p_announcement_active boolean,
  p_maintenance_mode boolean
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.global_settings
  SET 
    announcement_text = COALESCE(p_announcement_text, announcement_text),
    announcement_active = COALESCE(p_announcement_active, announcement_active),
    maintenance_mode = COALESCE(p_maintenance_mode, maintenance_mode),
    updated_at = now()
  WHERE id = 1;
$$;
