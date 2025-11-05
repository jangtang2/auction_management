-- Users 테이블 생성
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  user_id TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS users_user_id_idx ON users(user_id);

-- RLS (Row Level Security) 활성화
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 users 테이블을 읽을 수 있도록 설정 (로그인용)
CREATE POLICY "Enable read access for all users" ON users
  FOR SELECT
  USING (true);

-- 샘플 사용자 데이터 삽입 (개발용)
-- 비밀번호는 실제로는 해싱되어야 하지만, 개발 환경에서는 평문으로 저장
INSERT INTO users (name, user_id, password) VALUES
  ('홍길동', 'hong', '1234'),
  ('김철수', 'kim', '1234'),
  ('이영희', 'lee', '1234')
ON CONFLICT (user_id) DO NOTHING;

-- 테이블 코멘트
COMMENT ON TABLE users IS '물김 구매 관리 시스템 사용자 테이블';
COMMENT ON COLUMN users.id IS '고유 식별자 (UUID)';
COMMENT ON COLUMN users.name IS '사용자 이름';
COMMENT ON COLUMN users.user_id IS '로그인 ID';
COMMENT ON COLUMN users.password IS '비밀번호 (개발용 - 실제로는 해싱 필요)';
COMMENT ON COLUMN users.created_at IS '계정 생성일시';
