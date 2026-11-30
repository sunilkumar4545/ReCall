-- =============================================================================
-- Flyway Migration V7: Notion-Style Blog Documents & Claim-Check Storage
-- Database: Neon Serverless PostgreSQL / Local PostgreSQL
-- =============================================================================

CREATE TABLE IF NOT EXISTS blog_documents (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL DEFAULT 'Untitled',
    slug VARCHAR(255) NOT NULL,
    summary TEXT,
    author VARCHAR(100) NOT NULL DEFAULT 'Recall4224',
    cover_image_url VARCHAR(1000),
    icon VARCHAR(50) DEFAULT '📝',
    theme VARCHAR(50) DEFAULT 'dark',
    category VARCHAR(100) DEFAULT 'General',
    tags VARCHAR(500) DEFAULT '',
    is_favorite BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    word_count INT DEFAULT 0,
    read_time VARCHAR(50) DEFAULT '1 min read',
    content_key VARCHAR(500),
    content_url VARCHAR(1000),
    compression_type VARCHAR(50) DEFAULT 'GZIP',
    content_size_bytes BIGINT DEFAULT 0,
    compressed_size_bytes BIGINT DEFAULT 0,
    revision INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_blog_documents_slug ON blog_documents(slug);
CREATE INDEX IF NOT EXISTS idx_blog_documents_author ON blog_documents(author);
CREATE INDEX IF NOT EXISTS idx_blog_documents_created_at ON blog_documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_documents_favorite ON blog_documents(is_favorite);
CREATE INDEX IF NOT EXISTS idx_blog_documents_content_key ON blog_documents(content_key);
