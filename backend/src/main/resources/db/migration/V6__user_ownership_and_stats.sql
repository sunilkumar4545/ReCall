-- =============================================================================
-- Flyway Migration V6: User Resource Ownership & Attribution
-- Database: Neon Serverless PostgreSQL / Local PostgreSQL
-- =============================================================================

-- 1. Add created_by column to categories table for attribution and ownership
ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_by VARCHAR(100) DEFAULT 'Recall4224';

-- 2. Add created_by column to recall_entries table for attribution and ownership
ALTER TABLE recall_entries ADD COLUMN IF NOT EXISTS created_by VARCHAR(100) DEFAULT 'Recall4224';

-- 3. Backfill existing records with primary admin username
UPDATE categories SET created_by = 'Recall4224' WHERE created_by IS NULL;
UPDATE recall_entries SET created_by = 'Recall4224' WHERE created_by IS NULL;

-- 4. Create indexes for high-speed ownership lookups and per-user statistics
CREATE INDEX IF NOT EXISTS idx_categories_created_by ON categories (created_by);
CREATE INDEX IF NOT EXISTS idx_entries_created_by ON recall_entries (created_by);
