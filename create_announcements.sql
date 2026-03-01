-- Create announcements table for broadcast messages
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Anyone can read
CREATE POLICY "Anyone can read announcements" ON public.announcements
  FOR SELECT USING (true);

-- Only admins can insert (via RPC)
CREATE OR REPLACE FUNCTION public.create_announcement(p_message text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO public.announcements (message)
  VALUES (p_message);
$$;
