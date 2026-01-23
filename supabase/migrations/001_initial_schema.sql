-- Migration: Initial Schema
-- Description: Create core tables for FlightMatch application

-- Profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flights table
CREATE TABLE IF NOT EXISTS flights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  flight_number TEXT NOT NULL,
  departure_date DATE NOT NULL,
  departure_city TEXT,
  arrival_city TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT flights_flight_number_date_unique UNIQUE (flight_number, departure_date)
);

-- User-Flight relationship
CREATE TABLE IF NOT EXISTS user_flights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  flight_id UUID REFERENCES flights ON DELETE CASCADE NOT NULL,
  purpose TEXT,
  looking_for TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT user_flights_user_flight_unique UNIQUE (user_id, flight_id)
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_flights ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Flights policies
CREATE POLICY "Flights are viewable by everyone"
  ON flights FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert flights"
  ON flights FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- User flights policies
CREATE POLICY "User flights are viewable by everyone"
  ON user_flights FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own user_flights"
  ON user_flights FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own user_flights"
  ON user_flights FOR DELETE
  USING (auth.uid() = user_id);

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call function on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_flights_number_date ON flights (flight_number, departure_date);
CREATE INDEX IF NOT EXISTS idx_user_flights_user_id ON user_flights (user_id);
CREATE INDEX IF NOT EXISTS idx_user_flights_flight_id ON user_flights (flight_id);
