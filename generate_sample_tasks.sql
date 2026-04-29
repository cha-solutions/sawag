-- N'Junior Sample Tasks & Kanban Seeding
-- This script creates a default board, columns, and sample tasks.

DO $$
DECLARE
    v_admin_id UUID;
    v_manager_id UUID;
    v_member_id UUID;
    v_board_id UUID;
    v_todo_id UUID;
    v_inprogress_id UUID;
    v_review_id UUID;
    v_done_id UUID;
BEGIN
    -- 1. Get some user IDs for assignment
    SELECT id INTO v_admin_id FROM profiles WHERE role = 'admin' LIMIT 1;
    SELECT id INTO v_manager_id FROM profiles WHERE role = 'manager' LIMIT 1;
    SELECT id INTO v_member_id FROM profiles WHERE role = 'member' LIMIT 1;

    -- If no users found, we use a placeholder or skip (assuming generate_fake_users ran first)
    IF v_admin_id IS NULL THEN
        RAISE NOTICE 'No users found. Please run generate_fake_users.sql first.';
        RETURN;
    END IF;

    -- 2. Create Default Board
    INSERT INTO boards (title, description, owner_id)
    VALUES ('Core Development', 'Primary board for tracking N''Junior platform features and bugs.', v_admin_id)
    RETURNING id INTO v_board_id;

    -- 3. Create Columns one by one to safely get IDs
    INSERT INTO board_columns (board_id, name, position, color)
    VALUES (v_board_id, 'To Do', 1, '#f1f5f9') RETURNING id INTO v_todo_id;
    
    INSERT INTO board_columns (board_id, name, position, color)
    VALUES (v_board_id, 'In Progress', 2, '#eff6ff') RETURNING id INTO v_inprogress_id;
    
    INSERT INTO board_columns (board_id, name, position, color)
    VALUES (v_board_id, 'In Review', 3, '#fefce8') RETURNING id INTO v_review_id;
    
    INSERT INTO board_columns (board_id, name, position, color)
    VALUES (v_board_id, 'Done', 4, '#f0fdf4') RETURNING id INTO v_done_id;

    -- 4. Create Sample Tasks
    
    -- TO DO
    INSERT INTO tasks (board_id, column_id, title, description, priority, assigned_to, position, labels, created_by)
    VALUES 
    (v_board_id, v_todo_id, 'Implement OAuth (Google/Facebook)', 'Add social login providers to the authentication flow.', 'high', ARRAY[v_admin_id], 1, ARRAY['auth', 'feature'], v_admin_id),
    (v_board_id, v_todo_id, 'Mobile App Response Polish', 'Check product grid on iPhone 13/14 screens.', 'medium', ARRAY[v_member_id], 2, ARRAY['ui', 'bug'], v_manager_id),
    (v_board_id, v_todo_id, 'PDF Invoice Generation', 'Automate invoice creation after order confirmation.', 'low', ARRAY[v_member_id], 3, ARRAY['orders', 'feature'], v_admin_id);

    -- IN PROGRESS
    INSERT INTO tasks (board_id, column_id, title, description, priority, assigned_to, position, labels, created_by)
    VALUES 
    (v_board_id, v_inprogress_id, 'Refactor Admin Dashboard UI', 'Standardizing all pages to use the new premium Card layout.', 'urgent', ARRAY[v_admin_id, v_manager_id], 1, ARRAY['ui', 'standardization'], v_admin_id),
    (v_board_id, v_inprogress_id, 'API Connection Timeout Fix', 'Investigate why Supabase auth calls are hanging.', 'urgent', ARRAY[v_admin_id], 2, ARRAY['setup', 'bug'], v_admin_id);

    -- IN REVIEW
    INSERT INTO tasks (board_id, column_id, title, description, priority, assigned_to, position, labels, created_by)
    VALUES 
    (v_board_id, v_review_id, 'Product Variants Feature', 'Allow multiple sizes/colors for single products.', 'high', ARRAY[v_manager_id], 1, ARRAY['products'], v_manager_id);

    -- DONE
    INSERT INTO tasks (board_id, column_id, title, description, priority, assigned_to, position, labels, created_by)
    VALUES 
    (v_board_id, v_done_id, 'Schema Setup', 'Initial PostgreSQL schema for products and orders.', 'medium', ARRAY[v_admin_id], 1, ARRAY['setup'], v_admin_id),
    (v_board_id, v_done_id, 'Project Architecture', 'Identify Next.js 16 + Tailwind 4 stack.', 'high', ARRAY[v_admin_id], 2, ARRAY['architecture'], v_admin_id);

    RAISE NOTICE 'Kanban board and sample tasks created successfully!';
END $$;
