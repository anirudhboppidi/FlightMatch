-- Migration: Auto-expire messages after 24 hours
-- Description: Scheduled job to delete messages older than 24 hours

-- Enable pg_cron extension (may already be enabled)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Function to delete expired messages
CREATE OR REPLACE FUNCTION delete_expired_messages()
RETURNS void AS $$
BEGIN
  -- Delete messages older than 24 hours
  DELETE FROM messages
  WHERE created_at < NOW() - INTERVAL '24 hours';

  -- Delete empty conversations (no messages left)
  DELETE FROM conversations
  WHERE id NOT IN (SELECT DISTINCT conversation_id FROM messages);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Schedule the cleanup job to run every hour
SELECT cron.schedule(
  'cleanup-expired-messages',
  '0 * * * *',  -- Every hour at minute 0
  'SELECT delete_expired_messages();'
);
