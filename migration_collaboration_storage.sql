-- COLLABORATION & STORAGE MIGRATION
-- 1. AUTOMATED ACTIVITY LOGGING
-- This trigger automatically records history when a task is updated.

CREATE OR REPLACE FUNCTION public.log_task_update_activity()
RETURNS TRIGGER AS $$
DECLARE
    v_content TEXT;
    v_type TEXT := 'update';
BEGIN
    -- 1. Detect Status Change (Move)
    IF OLD.column_id <> NEW.column_id THEN
        SELECT 'Moved from ' || c1.name || ' to ' || c2.name 
        INTO v_content
        FROM board_columns c1, board_columns c2
        WHERE c1.id = OLD.column_id AND c2.id = NEW.column_id;
        
        v_type := 'move';
    
    -- 2. Detect Priority Change
    ELSIF OLD.priority <> NEW.priority THEN
        v_content := 'Changed priority from ' || OLD.priority || ' to ' || NEW.priority;
    
    -- 3. Detect Title Change
    ELSIF OLD.title <> NEW.title THEN
        v_content := 'Renamed task from "' || OLD.title || '" to "' || NEW.title || '"';

    -- 4. Detect Assignment Changes
    ELSIF OLD.assigned_to <> NEW.assigned_to THEN
        v_content := 'Updated task assignees';
    
    END IF;

    -- If we detected a significant change, log it
    IF v_content IS NOT NULL THEN
        INSERT INTO public.task_activities (task_id, user_id, type, content)
        VALUES (NEW.id, auth.uid(), v_type, v_content);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_log_task_updates ON public.tasks;
CREATE TRIGGER tr_log_task_updates
    AFTER UPDATE ON public.tasks
    FOR EACH ROW
    WHEN (OLD.* IS DISTINCT FROM NEW.*)
    EXECUTE PROCEDURE public.log_task_update_activity();

-- 2. ATTACHMENTS TABLE
CREATE TABLE IF NOT EXISTS public.task_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL, -- Path in Supabase Storage
    filename TEXT NOT NULL,
    file_type TEXT,
    size INTEGER,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.task_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Attachments viewable by staff"
ON public.task_attachments FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Staff can upload attachments"
ON public.task_attachments FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role IN ('admin', 'manager')
    )
);

CREATE POLICY "Owners or Admins can delete attachments"
ON public.task_attachments FOR DELETE
TO authenticated
USING (
    auth.uid() = created_by OR 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 3. STORAGE BUCKET RLS (Manual setup needed in UI, but policies can be defined)
-- Assuming a bucket named 'task-attachments'
INSERT INTO storage.buckets (id, name, public) 
VALUES ('task-attachments', 'task-attachments', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can read attachments"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'task-attachments');

CREATE POLICY "Staff can upload to task-attachments"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'task-attachments' AND
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
);
