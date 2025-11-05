-- 기존 트리거와 함수 삭제
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_user_profile();

-- 새로운 트리거 함수 생성
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  extracted_user_id TEXT;
  extracted_name TEXT;
BEGIN
  -- raw_user_meta_data에서 user_id 추출, 없으면 이메일에서 추출
  extracted_user_id := COALESCE(
    NEW.raw_user_meta_data->>'user_id',
    split_part(NEW.email, '@', 1)
  );

  -- raw_user_meta_data에서 name 추출, 없으면 user_id 사용
  extracted_name := COALESCE(
    NEW.raw_user_meta_data->>'name',
    extracted_user_id
  );

  -- user_profiles 테이블에 레코드 삽입
  INSERT INTO public.user_profiles (
    id,
    user_id,
    email,
    name,
    full_name,
    role,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    extracted_user_id,
    NEW.email,
    extracted_name,
    extracted_name,
    'user',
    NOW(),
    NOW()
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- 오류 로깅 (Supabase 로그에서 확인 가능)
    RAISE WARNING 'Error creating user profile: %', SQLERRM;
    RETURN NEW; -- 오류가 나도 사용자 생성은 계속 진행
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 트리거 생성
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();
