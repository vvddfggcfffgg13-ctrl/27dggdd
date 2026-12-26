-- MOMENTS — Supabase Private Storage Setup
-- Run this in Supabase SQL Editor (Project: egykmrvbsobzrvsztyno)
--
-- IMPORTANT SECURITY ARCHITECTURE:
-- 1. Keep bucket `moments-media` PRIVATE (public = false).
-- 2. Never grant direct anon INSERT/SELECT/DELETE policies to `moments-media`.
--    Because this platform authenticates users via Firebase Auth (not Supabase Auth),
--    Firebase UIDs do NOT match Supabase auth.uid().
-- 3. All uploads, signed reads, and deletions go through Netlify Functions
--    (/.netlify/functions/upload-url, /media-url, /delete-media), which verify
--    the caller's Firebase ID token against Google's public JWKS and use
--    SUPABASE_SERVICE_ROLE_KEY stored strictly in Netlify Environment Variables.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'moments-media',
  'moments-media',
  false,
  12582912, -- 12 MB max per file
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/ogg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ===== REQUIRED NETLIFY ENVIRONMENT VARIABLES =====
-- Add these in: Netlify Site Configuration -> Environment Variables
--
--   SUPABASE_URL                   = https://egykmrvbsobzrvsztyno.supabase.co
--   SUPABASE_SERVICE_ROLE_KEY      = <your-service-role-key from Supabase API Settings>
--   SUPABASE_STORAGE_BUCKET        = moments-media
--   FIREBASE_PROJECT_ID            = gen-lang-client-0796577041
--   FIREBASE_FIRESTORE_DATABASE_ID = ai-studio-anewyearforyou-b11035aa-26cf-4cac-8fff-37e7b22e2543
--
-- Optional public browser vars (already safe in client bundle):
--   VITE_SUPABASE_URL              = https://egykmrvbsobzrvsztyno.supabase.co
--   VITE_SUPABASE_BUCKET           = moments-media
