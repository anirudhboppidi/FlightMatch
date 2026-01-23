# FlightMatch

A web application that connects passengers on the same flight for cab sharing, networking, and travel companionship.

## Live Demo

https://anirudhboppidi.github.io/FlightMatch/

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Backend | Supabase (Auth, Database, Realtime) |
| Deployment | GitHub Pages via GitHub Actions |

## Features

- User authentication (signup/login with email verification)
- Add flights with flight number, date, and travel preferences
- View fellow passengers on your flights
- Real-time chat with other passengers
- Unread message notifications

## Project Structure

```
FlightMatch/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # Main layout with navbar
│   │   └── ProtectedRoute.jsx  # Auth guard for routes
│   ├── context/
│   │   ├── AuthContext.jsx     # Authentication state
│   │   └── ChatContext.jsx     # Chat & real-time subscriptions
│   ├── hooks/
│   │   └── useMessages.js      # Messages hook with real-time updates
│   ├── lib/
│   │   └── supabase.js         # Supabase client configuration
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx       # Main flights dashboard
│   │   ├── AddFlight.jsx       # Add new flight
│   │   ├── FlightPassengers.jsx # View passengers on flight
│   │   ├── Messages.jsx        # Conversation list
│   │   └── Chat.jsx            # Individual chat
│   ├── App.jsx                 # Routes configuration
│   └── main.jsx                # Entry point
├── supabase/
│   ├── migrations/             # Database schema
│   │   ├── 001_initial_schema.sql
│   │   └── 002_add_messages_table.sql
│   └── config.toml
└── .github/workflows/
    └── deploy.yml              # GitHub Actions deployment
```

## Setup Instructions

### 1. Clone and Install

```bash
git clone https://github.com/anirudhboppidi/FlightMatch.git
cd FlightMatch
npm install
```

### 2. Configure Supabase

1. Create a project at https://supabase.com
2. Update `src/lib/supabase.js` with your project URL and anon key
3. Apply database migrations:
   - Go to Supabase Dashboard → SQL Editor
   - Run `supabase/migrations/001_initial_schema.sql`
   - Run `supabase/migrations/002_add_messages_table.sql`

### 3. Configure Auth Redirect

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://yourusername.github.io/FlightMatch/`
- Redirect URLs: `https://yourusername.github.io/FlightMatch/**`

### 4. Run Development Server

```bash
npm run dev
```

## Deployment

Push to `main` branch triggers automatic deployment via GitHub Actions.

```bash
git add .
git commit -m "Your changes"
git push
```

## Architecture Decisions

### Why Supabase Realtime for Chat?

1. **Native Integration** - No additional WebSocket setup required
2. **RLS Security** - Database-level security for messages
3. **Auto-scaling** - Supabase handles connection management
4. **Simplicity** - Single subscription handles all real-time updates

### Why React Context for State?

1. **Consistency** - Same pattern for auth and chat
2. **Simplicity** - No external state library needed
3. **Performance** - Only re-renders subscribed components

### Why Version-Controlled Migrations?

1. **Reproducibility** - Anyone can set up identical database
2. **Code Review** - Schema changes go through PR review
3. **History** - Full audit trail of database changes

## Troubleshooting

### Issue: Login redirects to wrong URL

**Cause:** Supabase redirect URL not configured correctly.

**Fix:**
1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Set Site URL to: `https://yourusername.github.io/FlightMatch/`
3. Add Redirect URL: `https://yourusername.github.io/FlightMatch/**`

### Issue: Cannot see other passengers

**Cause:** Database tables not created or RLS policies missing.

**Fix:**
1. Run migrations in Supabase SQL Editor
2. Verify tables exist: `profiles`, `flights`, `user_flights`
3. Check RLS is enabled and policies exist

### Issue: Messages not appearing in real-time

**Cause:** Supabase Realtime not enabled for messages table.

**Fix:**
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

### Issue: Chat shows "User" instead of name

**Cause:** Profiles table not populated for users.

**Fix:** Run the trigger creation SQL from `001_initial_schema.sql`:
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

For existing users:
```sql
INSERT INTO profiles (id, full_name)
SELECT id, raw_user_meta_data->>'full_name'
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles);
```

### Issue: "Flight already added" error for different dates

**Cause:** Wrong unique constraint on flights table.

**Fix:**
```sql
ALTER TABLE flights DROP CONSTRAINT IF EXISTS flights_flight_number_key;
ALTER TABLE flights ADD CONSTRAINT flights_flight_number_date_unique
  UNIQUE (flight_number, departure_date);
```

### Issue: Chat/Messages page not loading properly

**Cause:** Conversations table has foreign keys to auth.users instead of profiles.

**Fix:** Run this SQL to link conversations to profiles:
```sql
INSERT INTO profiles (id, full_name)
SELECT DISTINCT u.id, u.raw_user_meta_data->>'full_name'
FROM auth.users u
WHERE u.id IN (
  SELECT participant_1_id FROM conversations
  UNION
  SELECT participant_2_id FROM conversations
)
AND u.id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE conversations
  DROP CONSTRAINT IF EXISTS conversations_participant_1_id_fkey;

ALTER TABLE conversations
  DROP CONSTRAINT IF EXISTS conversations_participant_2_id_fkey;

ALTER TABLE conversations
  ADD CONSTRAINT conversations_participant_1_id_fkey
  FOREIGN KEY (participant_1_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE conversations
  ADD CONSTRAINT conversations_participant_2_id_fkey
  FOREIGN KEY (participant_2_id) REFERENCES profiles(id) ON DELETE CASCADE;
```

### Issue: Build fails on GitHub Actions

**Cause:** Usually dependency or syntax issues.

**Fix:**
1. Run `npm run build` locally to see errors
2. Check GitHub Actions logs at repo → Actions tab
3. Fix errors and push again

## Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `profiles` | User profile data (extends auth.users) |
| `flights` | Flight information (number, date, cities) |
| `user_flights` | Which users are on which flights |
| `conversations` | Chat conversations between users |
| `messages` | Individual chat messages |

### Row Level Security

All tables have RLS enabled. Users can only:
- Read their own profile
- Read/create flights
- Add themselves to flights
- View/send messages in their conversations

## NPM Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Apply Supabase migrations (requires CLI) |

## Contributing

1. Create a feature branch
2. Make changes
3. Run `npm run lint` and `npm run build`
4. Submit PR

## License

MIT
