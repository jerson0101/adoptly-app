-- 1. TABLA: user_pets (Para "Mi Mascota")
-- Corrección: Usar 'needs' en lugar de 'special_needs' para coincidir con tipos existentes
DROP TABLE IF EXISTS public.user_pets; 

CREATE TABLE IF NOT EXISTS public.user_pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  species TEXT,
  breed TEXT,
  color TEXT,
  age NUMERIC,
  weight NUMERIC,
  behavior TEXT,
  needs TEXT,
  habits TEXT,
  images TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.user_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own pets" ON public.user_pets
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can view their own pets" ON public.user_pets
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can update their own pets" ON public.user_pets
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own pets" ON public.user_pets
  FOR DELETE USING (auth.uid() = owner_id);


-- 2. TABLA: shelters (Configuración de Refugio)
CREATE TABLE IF NOT EXISTS public.shelters (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  description TEXT,
  location TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.shelters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Shelters insert own" ON public.shelters FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Shelters update own" ON public.shelters FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Public view shelters" ON public.shelters FOR SELECT USING (true);


-- 3. ACTUALIZACIÓN: adoption_applications
ALTER TABLE public.adoption_applications ADD COLUMN IF NOT EXISTS applicant_name TEXT;
ALTER TABLE public.adoption_applications ADD COLUMN IF NOT EXISTS applicant_dni TEXT;
ALTER TABLE public.adoption_applications ADD COLUMN IF NOT EXISTS applicant_phone TEXT;
ALTER TABLE public.adoption_applications ADD COLUMN IF NOT EXISTS applicant_address TEXT;
ALTER TABLE public.adoption_applications ADD COLUMN IF NOT EXISTS home_type TEXT;

-- Si la tabla no existe:
CREATE TABLE IF NOT EXISTS public.adoption_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pet_id UUID REFERENCES public.pets(id),
  applicant_id UUID REFERENCES public.profiles(id),
  message TEXT,
  status TEXT DEFAULT 'pending',
  applicant_name TEXT,
  applicant_dni TEXT,
  applicant_phone TEXT,
  applicant_address TEXT,
  home_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. TABLA: lost_pets (Para reportar mascotas perdidas)
CREATE TABLE IF NOT EXISTS public.lost_pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  breed TEXT,
  lat NUMERIC NOT NULL,
  lng NUMERIC NOT NULL,
  image TEXT,
  description TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  time_lost TEXT,
  user_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.lost_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public insert lost pets" ON public.lost_pets FOR INSERT WITH CHECK (true);
CREATE POLICY "Public view lost pets" ON public.lost_pets FOR SELECT USING (true);