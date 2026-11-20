-- Archive raw ChurchCRM dump away from the app schema.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'lama')
     AND NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'arsip') THEN
    EXECUTE 'ALTER SCHEMA lama RENAME TO arsip';
  END IF;
END $$;

-- Membership query indexes.
CREATE INDEX IF NOT EXISTS "Anggota_keluargaId_idx" ON "Anggota"("keluargaId");
CREATE INDEX IF NOT EXISTS "Anggota_klasifikasi_idx" ON "Anggota"("klasifikasi");
CREATE INDEX IF NOT EXISTS "Keluarga_wilayah_idx" ON "Keluarga"("wilayah");
CREATE INDEX IF NOT EXISTS "Keluarga_status_idx" ON "Keluarga"("status");
