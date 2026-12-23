-- ============================================================
-- Migration 126: Public catalog (/vitrine)
-- - Adds the on/off switch for the public, price-free catalog
-- - Starts disabled. RLS is unchanged: anonymous users still cannot
--   read products directly; the server returns a price-free payload.
-- ============================================================

ALTER TABLE public.system_settings
    ADD COLUMN IF NOT EXISTS public_catalog_enabled BOOLEAN NOT NULL DEFAULT false;
