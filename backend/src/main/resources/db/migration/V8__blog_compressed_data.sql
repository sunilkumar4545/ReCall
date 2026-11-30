-- =============================================================================
-- Flyway Migration V8: In-Database Compressed Blog Content (Zero External Loss)
-- Database: Neon Serverless PostgreSQL / Local PostgreSQL
-- =============================================================================

ALTER TABLE blog_documents ADD COLUMN IF NOT EXISTS compressed_data BYTEA;
