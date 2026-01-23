# Database Migrations

This folder contains database migrations for the FlightMatch application.

## Structure

```
supabase/
├── config.toml          # Supabase project configuration
├── migrations/          # SQL migration files
│   └── 001_initial_schema.sql
└── README.md
```

## Applying Migrations

### Option 1: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref zlydskyqkzhrzdghtewr

# Apply migrations
supabase db push
```

### Option 2: Manual Application

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of each migration file in order
3. Run the SQL

## Creating New Migrations

```bash
# Create a new migration file
touch supabase/migrations/002_add_messages_table.sql
```

Migration files should be numbered sequentially and named descriptively.

## Migration Guidelines

1. Always use `IF NOT EXISTS` for CREATE statements
2. Always use `IF EXISTS` for DROP statements
3. Include rollback comments where applicable
4. Test migrations on a development database first
