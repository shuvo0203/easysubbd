-- 1. Create app_versions table
CREATE TABLE IF NOT EXISTS public.app_versions (
    id SERIAL PRIMARY KEY,
    version TEXT NOT NULL,
    released_at TIMESTAMPTZ DEFAULT now(),
    changelog TEXT
);

-- 2. Create device_sessions table
CREATE TABLE IF NOT EXISTS public.device_sessions (
    id UUID PRIMARY KEY,
    version TEXT,
    last_seen TIMESTAMPTZ DEFAULT now(),
    device_type TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable RLS
ALTER TABLE public.app_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_sessions ENABLE ROW LEVEL SECURITY;

-- 4. Policies for app_versions
CREATE POLICY "Enable read access for all users" ON public.app_versions FOR SELECT USING (true);
CREATE POLICY "Enable insert for authenticated users only" ON public.app_versions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 5. Policies for device_sessions
CREATE POLICY "Enable read/write for all users" ON public.device_sessions FOR ALL USING (true) WITH CHECK (true);

-- 6. Insert initial version
INSERT INTO public.app_versions (version, changelog) VALUES ('1.0', 'Initial release');
