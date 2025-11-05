-- ============================================
-- Migration: Add image_type column to document_images
-- ============================================

-- 1. image_type 컬럼 추가 (이미 있으면 무시)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'document_images'
    AND column_name = 'image_type'
  ) THEN
    ALTER TABLE document_images
    ADD COLUMN image_type VARCHAR(50) DEFAULT 'evidence';

    ALTER TABLE document_images
    ADD CONSTRAINT check_image_type CHECK (image_type IN ('evidence', 'dashboard'));
  END IF;
END $$;

-- 2. 인덱스 생성 (이미 있으면 무시)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'idx_document_images_image_type'
  ) THEN
    CREATE INDEX idx_document_images_image_type ON document_images(image_type);
  END IF;
END $$;

-- 3. 기존 데이터 업데이트 (image_type이 NULL인 경우 'evidence'로 설정)
UPDATE document_images
SET image_type = 'evidence'
WHERE image_type IS NULL;

-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE 'Migration completed successfully!';
END $$;
