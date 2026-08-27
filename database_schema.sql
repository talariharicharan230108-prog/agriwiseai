-- DATABASE SCHEMA MIGRATION: AGRIWISE AI
-- Run this script in the Supabase SQL Editor.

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
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone_number, region, preferred_language)
  VALUES (
    NEW.id,
    NEW.id::text, -- fallback or placeholder if metadata doesn't exist
    '',
    'Default Region',
    'en'
  );
  -- Wait, let's parse raw_user_meta_data safely:
  BEGIN
    IF NEW.raw_user_meta_data IS NOT NULL THEN
      UPDATE public.profiles
      SET
        full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', full_name),
        phone_number = COALESCE(NEW.raw_user_meta_data->>'phone_number', phone_number),
        region = COALESCE(NEW.raw_user_meta_data->>'region', region),
        preferred_language = COALESCE(NEW.raw_user_meta_data->>'preferred_language', preferred_language)
      WHERE id = NEW.id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- Ignore meta data parsing errors to ensure signup succeeds
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Let's define it simpler to handle both initial insert and potential metadata checking in a robust way
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone_number, region, preferred_language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New Farmer'),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'region', 'Default Region'),
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'en')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
