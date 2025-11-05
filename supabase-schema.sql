-- ============================================
-- 물김 구매 내역 관리 시스템 - Database Schema
-- ============================================

-- UUID 확장 활성화
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. 구매 내역 테이블 (메인 테이블)
-- ============================================
CREATE TABLE purchase_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),

  -- 기본 정보
  purchase_date DATE NOT NULL,
  buyer VARCHAR(100) NOT NULL,
  broker VARCHAR(100),
  purchase_location VARCHAR(200) NOT NULL,
  seaweed_types TEXT[] NOT NULL DEFAULT '{}', -- ["돌김", "재래김", "파래김", "매생이"]

  -- 매입 정보
  purchase_methods TEXT[] NOT NULL DEFAULT '{}', -- ["직접구매", "위탁구매", "경매", "계약재배"]
  producer VARCHAR(100) NOT NULL,
  has_documentation BOOLEAN DEFAULT false,

  -- 물량/가격 정보
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  weight_per_net DECIMAL(10,2) CHECK (weight_per_net > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price > 0),
  total_amount INTEGER NOT NULL CHECK (total_amount > 0),

  -- 품질평가 정보
  color_rating VARCHAR(10) CHECK (color_rating IN ('상', '중', '하')),
  viscosity_rating VARCHAR(10) CHECK (viscosity_rating IN ('상', '중', '하')),
  holes_rating VARCHAR(10) CHECK (holes_rating IN ('상', '중', '하')),
  quality_notes TEXT,

  -- 환경 정보
  weather VARCHAR(50) CHECK (weather IN ('맑음', '흐림', '비', '눈')),
  max_temp INTEGER,
  transport_start_time TIME,
  transport_end_time TIME,

  -- 비고
  notes TEXT,

  -- 사용자 정보
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- 인덱스를 위한 컬럼
  CONSTRAINT valid_transport_times CHECK (
    (transport_start_time IS NULL AND transport_end_time IS NULL) OR
    (transport_start_time IS NOT NULL AND transport_end_time IS NOT NULL)
  )
);

-- 인덱스 생성
CREATE INDEX idx_purchase_records_user_id ON purchase_records(user_id);
CREATE INDEX idx_purchase_records_purchase_date ON purchase_records(purchase_date DESC);
CREATE INDEX idx_purchase_records_created_at ON purchase_records(created_at DESC);

-- 자동 updated_at 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_purchase_records_updated_at
  BEFORE UPDATE ON purchase_records
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 2. 납품처 테이블
-- ============================================
CREATE TABLE delivery_destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  purchase_record_id UUID REFERENCES purchase_records(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(100) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 인덱스 생성
CREATE INDEX idx_delivery_destinations_purchase_record_id
  ON delivery_destinations(purchase_record_id);

-- ============================================
-- 3. 증빙문서 이미지 테이블
-- ============================================
CREATE TABLE document_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  purchase_record_id UUID REFERENCES purchase_records(id) ON DELETE CASCADE NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  content_type VARCHAR(100),
  image_type VARCHAR(50) DEFAULT 'evidence' CHECK (image_type IN ('evidence', 'dashboard')),
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 인덱스 생성
CREATE INDEX idx_document_images_purchase_record_id
  ON document_images(purchase_record_id);
CREATE INDEX idx_document_images_image_type
  ON document_images(image_type);

-- ============================================
-- 4. Row Level Security (RLS) 설정
-- ============================================

-- RLS 활성화
ALTER TABLE purchase_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_images ENABLE ROW LEVEL SECURITY;

-- purchase_records 정책
CREATE POLICY "Users can view their own purchase records"
  ON purchase_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own purchase records"
  ON purchase_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own purchase records"
  ON purchase_records FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own purchase records"
  ON purchase_records FOR DELETE
  USING (auth.uid() = user_id);

-- delivery_destinations 정책
CREATE POLICY "Users can view delivery destinations of their purchase records"
  ON delivery_destinations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = delivery_destinations.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert delivery destinations for their purchase records"
  ON delivery_destinations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = delivery_destinations.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update delivery destinations of their purchase records"
  ON delivery_destinations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = delivery_destinations.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete delivery destinations of their purchase records"
  ON delivery_destinations FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = delivery_destinations.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

-- document_images 정책
CREATE POLICY "Users can view images of their purchase records"
  ON document_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = document_images.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert images for their purchase records"
  ON document_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = document_images.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete images of their purchase records"
  ON document_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM purchase_records
      WHERE purchase_records.id = document_images.purchase_record_id
      AND purchase_records.user_id = auth.uid()
    )
  );

-- ============================================
-- 5. 유용한 뷰 생성
-- ============================================

-- 구매 내역 상세 뷰 (납품처 포함)
CREATE OR REPLACE VIEW purchase_records_with_details AS
SELECT
  pr.*,
  COALESCE(
    json_agg(
      json_build_object(
        'id', dd.id,
        'name', dd.name,
        'quantity', dd.quantity
      ) ORDER BY dd.created_at
    ) FILTER (WHERE dd.id IS NOT NULL),
    '[]'::json
  ) as delivery_destinations,
  COALESCE(
    json_agg(
      json_build_object(
        'id', di.id,
        'file_name', di.file_name,
        'file_path', di.file_path,
        'file_size', di.file_size,
        'content_type', di.content_type,
        'uploaded_at', di.uploaded_at
      ) ORDER BY di.uploaded_at
    ) FILTER (WHERE di.id IS NOT NULL),
    '[]'::json
  ) as document_images
FROM purchase_records pr
LEFT JOIN delivery_destinations dd ON pr.id = dd.purchase_record_id
LEFT JOIN document_images di ON pr.id = di.purchase_record_id
GROUP BY pr.id;

-- ============================================
-- 6. 통계를 위한 함수들
-- ============================================

-- 월별 구매 통계
CREATE OR REPLACE FUNCTION get_monthly_purchase_stats(user_uuid UUID)
RETURNS TABLE (
  month DATE,
  total_records INTEGER,
  total_quantity INTEGER,
  total_amount BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    DATE_TRUNC('month', purchase_date)::DATE as month,
    COUNT(*)::INTEGER as total_records,
    SUM(quantity)::INTEGER as total_quantity,
    SUM(total_amount)::BIGINT as total_amount
  FROM purchase_records
  WHERE user_id = user_uuid
  GROUP BY DATE_TRUNC('month', purchase_date)
  ORDER BY month DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 생산자별 통계
CREATE OR REPLACE FUNCTION get_producer_stats(user_uuid UUID)
RETURNS TABLE (
  producer VARCHAR(100),
  total_records INTEGER,
  total_quantity INTEGER,
  total_amount BIGINT,
  avg_unit_price NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    pr.producer,
    COUNT(*)::INTEGER as total_records,
    SUM(quantity)::INTEGER as total_quantity,
    SUM(total_amount)::BIGINT as total_amount,
    AVG(unit_price)::NUMERIC as avg_unit_price
  FROM purchase_records pr
  WHERE user_id = user_uuid
  GROUP BY pr.producer
  ORDER BY total_amount DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
