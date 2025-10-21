-- Migration: 0001_initial_schema.sql
-- Description: Initial database schema for the DNS management system

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    user_group TEXT DEFAULT 'default' NOT NULL,
    points INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active' NOT NULL, -- active, banned
    email_verified INTEGER DEFAULT 0,
    verification_code TEXT,
    reset_password_code TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- DNS Records Table
CREATE TABLE IF NOT EXISTS dns_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    domain_id INTEGER NOT NULL,
    name TEXT NOT NULL,          -- Subdomain prefix
    type TEXT NOT NULL,          -- A, AAAA, CNAME, TXT, etc.
    value TEXT NOT NULL,         -- IP address, hostname, etc.
    ttl INTEGER DEFAULT 300,
    cloudflare_record_id TEXT,   -- Record ID from Cloudflare API
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(domain_id) REFERENCES domains(id)
);

-- Domains Table
CREATE TABLE IF NOT EXISTS domains (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    provider TEXT NOT NULL, -- e.g., 'cloudflare'
    provider_account_id INTEGER NOT NULL,
    cloudflare_zone_id TEXT,
    status TEXT DEFAULT 'active' NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(provider_account_id) REFERENCES provider_accounts(id)
);

-- Provider Accounts Table (e.g., Cloudflare accounts)
CREATE TABLE IF NOT EXISTS provider_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL, -- 'cloudflare', 'dnspod', etc.
    name TEXT NOT NULL,
    api_token TEXT NOT NULL, -- Encrypted
    email TEXT,
    status TEXT DEFAULT 'active' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Logs Table
CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    ip_address TEXT,
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER DEFAULT 1
);

-- User Groups Table
CREATE TABLE IF NOT EXISTS user_groups (
    name TEXT PRIMARY KEY,
    permissions TEXT -- JSON object storing permissions
);

-- Card Keys for recharging points
CREATE TABLE IF NOT EXISTS card_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_key TEXT NOT NULL UNIQUE,
    points INTEGER NOT NULL,
    is_used INTEGER DEFAULT 0,
    used_by_user_id INTEGER,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(used_by_user_id) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_dns_records_user_id ON dns_records(user_id);
CREATE INDEX IF NOT EXISTS idx_dns_records_domain_id ON dns_records(domain_id);