-- supabase/migrations/001_initial_schema.sql
-- Create schemas, tables, triggers, and seed demo datasets

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table extending Supabase auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    region TEXT NOT NULL,
    preferred_language TEXT DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fields / Plots Table
CREATE TABLE IF NOT EXISTS public.fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    size_acres NUMERIC(8,2) NOT NULL,
    soil_type TEXT NOT NULL,
    ph_level NUMERIC(3,1),
    nitrogen_ppm NUMERIC(6,2),
    phosphorus_ppm NUMERIC(6,2),
    potassium_ppm NUMERIC(6,2),
    irrigation_type TEXT NOT NULL,
    latitude NUMERIC(10,8),
    longitude NUMERIC(11,8),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Advisories Table
CREATE TABLE IF NOT EXISTS public.advisories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_id UUID NOT NULL REFERENCES public.fields(id) ON DELETE CASCADE,
    crop_name TEXT NOT NULL,
    growth_stage TEXT NOT NULL,
    user_notes TEXT,
    raw_ai_response JSONB NOT NULL,
    risk_level TEXT CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disease Diagnostics Table
CREATE TABLE IF NOT EXISTS public.disease_diagnostics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
    image_url TEXT NOT NULL,
    detected_disease TEXT NOT NULL,
    confidence_score NUMERIC(5,2) NOT NULL,
    pathogen_type TEXT,
    treatment_plan JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger function to automatically create a profile record when a new user signs up in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone_number, region, preferred_language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New Farmer'),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'region', 'Default Region'),
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en')
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone_number = EXCLUDED.phone_number,
    region = EXCLUDED.region,
    preferred_language = EXCLUDED.preferred_language,
    updated_at = NOW();
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'handle_new_user error: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advisories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disease_diagnostics ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);


-- Fields Policies
DROP POLICY IF EXISTS "Users can access own fields" ON public.fields;
CREATE POLICY "Users can access own fields" ON public.fields FOR ALL USING (auth.uid() = user_id);

-- Advisories Policies
DROP POLICY IF EXISTS "Users can access own advisories" ON public.advisories;
CREATE POLICY "Users can access own advisories" ON public.advisories FOR ALL USING (auth.uid() = user_id);

-- Disease Diagnostics Policies
DROP POLICY IF EXISTS "Users can access own diagnostics" ON public.disease_diagnostics;
CREATE POLICY "Users can access own diagnostics" ON public.disease_diagnostics FOR ALL USING (auth.uid() = user_id);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_fields_user_id ON public.fields(user_id);
CREATE INDEX IF NOT EXISTS idx_advisories_user_id ON public.advisories(user_id);
CREATE INDEX IF NOT EXISTS idx_advisories_field_id ON public.advisories(field_id);
CREATE INDEX IF NOT EXISTS idx_disease_diagnostics_user_id ON public.disease_diagnostics(user_id);
CREATE INDEX IF NOT EXISTS idx_disease_diagnostics_field_id ON public.disease_diagnostics(field_id);

