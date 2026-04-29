-- Create Super Admins
-- Note: Password for all is 'password123'
-- using pgcrypto for password hashing if available, or just a placeholder if auth usually handles it.
-- Supabase auth uses bcrypt. Here we will just insert into auth.users and let them recover or set password, 
-- OR better, just insert into public.profiles for display if they already exist in auth.
-- But user wants data. 
-- Best approach for local dev: Insert into auth.users with a known hashed password.
-- The hash for 'password123' is commonly '$2a$10$BitDataHere...' but hard to generate in pure SQL without extension.
-- We will simulate by inserting into profiles and assuming auth.users exists or we just fail gracefully on FK.

-- Actually, we can't easily insert into auth.users from here without knowing the hashing algo details or using an extension.
-- BUT, we can just insert into `profiles` if we assume the user just wants to see them in the "Users" list.
-- However, `profiles.id` references `auth.users.id`.
-- So we MUST insert into `auth.users` first.

-- Enable pgcrypto if not already
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_user_id UUID;
  v_role TEXT;
  v_email TEXT;
  v_name TEXT;
  v_password_hash TEXT := crypt('password123', gen_salt('bf'));
  i INT;
BEGIN

  -- 1. Create Super Admins
  FOREACH v_name IN ARRAY ARRAY['nj-djamel-eddine', 'nj-salim', 'nj-bahaa']
  LOOP
    v_email := v_name || '@n-junior.com';
    
    -- Check if user exists
    SELECT id INTO v_user_id FROM auth.users WHERE email = v_email LIMIT 1;
    
    IF v_user_id IS NULL THEN
        v_user_id := gen_random_uuid();
        
        -- Insert into auth.users
        INSERT INTO auth.users (
          instance_id,
          id,
          aud,
          role,
          email,
          encrypted_password,
          email_confirmed_at,
          recovery_sent_at,
          last_sign_in_at,
          raw_app_meta_data,
          raw_user_meta_data,
          created_at,
          updated_at,
          confirmation_token,
          email_change,
          email_change_token_new,
          recovery_token
        ) VALUES (
          '00000000-0000-0000-0000-000000000000',
          v_user_id,
          'authenticated',
          'authenticated',
          v_email,
          v_password_hash,
          now(),
          now(),
          now(),
          '{"provider": "email", "providers": ["email"]}',
          json_build_object('full_name', v_name),
          now(),
          now(),
          '',
          '',
          '',
          ''
        );
        
        v_role := 'admin';
        
        -- Assign Dicebear Identicons for the 3 main admins (as per user screenshot)
        IF v_name = 'nj-djamel-eddine' THEN
          INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
          VALUES (v_user_id, v_name, v_email, 'admin', 'https://api.dicebear.com/7.x/identicon/svg?seed=djamel');
        ELSIF v_name = 'nj-salim' THEN
          INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
          VALUES (v_user_id, v_name, v_email, 'admin', 'https://api.dicebear.com/7.x/identicon/svg?seed=salim');
        ELSIF v_name = 'nj-bahaa' THEN
          INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
          VALUES (v_user_id, v_name, v_email, 'admin', 'https://api.dicebear.com/7.x/identicon/svg?seed=bahaa');
        ELSE
          INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
          VALUES (v_user_id, v_name, v_email, 'admin', 'https://api.dicebear.com/7.x/identicon/svg?seed=' || v_name);
        END IF;
    END IF;
  END LOOP;

  -- 2. Create 10 Fake Users with different roles
  FOR i IN 1..10 LOOP
    v_name := 'User ' || i;
    v_email := 'user' || i || '@test.com';
    
    -- Assign random role
    IF i % 3 = 0 THEN
      v_role := 'manager';
    ELSIF i % 3 = 1 THEN
      v_role := 'admin';
    ELSE
      v_role := 'member';
    END IF;

    -- Check if user exists
    SELECT id INTO v_user_id FROM auth.users WHERE email = v_email LIMIT 1;
    
    IF v_user_id IS NULL THEN
        v_user_id := gen_random_uuid();
        
        INSERT INTO auth.users (
          instance_id,
          id,
          aud,
          role,
          email,
          encrypted_password,
          email_confirmed_at,
          raw_app_meta_data,
          raw_user_meta_data,
          created_at,
          updated_at
        ) VALUES (
          '00000000-0000-0000-0000-000000000000',
          v_user_id,
          'authenticated',
          'authenticated',
          v_email,
          v_password_hash,
          now(),
          '{"provider": "email", "providers": ["email"]}',
          json_build_object('full_name', v_name),
          now(),
          now()
        );
        
        INSERT INTO public.profiles (id, full_name, email, role, phone, gender, address, avatar_url)
        VALUES (
          v_user_id, 
          v_name, 
          v_email, 
          v_role,
          '0550' || floor(random() * 900000 + 100000)::text,
          (ARRAY['male', 'female'])[floor(random() * 2 + 1)],
          'Street ' || i || ', Algiers, Algeria',
          'https://api.dicebear.com/7.x/identicon/svg?seed=' || i
        );
    END IF;
  END LOOP;

END $$;
