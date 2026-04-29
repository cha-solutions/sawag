-- NOTIFICATION SYSTEM MIGRATION

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'task', 'order', 'mention')),
    link TEXT, -- Optional link to the resource (e.g., /admin/tasks?id=...)
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications (mark as read)"
ON public.notifications FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- System can insert notifications (via service role or triggers)
-- For now, let's create a trigger to notify when a task is assigned to someone.

CREATE OR REPLACE FUNCTION public.notify_on_task_assignment()
RETURNS TRIGGER AS $$
DECLARE
    v_assignee_id UUID;
BEGIN
    -- Only notify on NEW assignees (using simple logic for array difference or just on insert/update)
    -- For simplicity, let's just notify if the assigned_to array CHANGED and is not empty.
    
    IF (OLD.assigned_to IS NULL OR OLD.assigned_to <> NEW.assigned_to) AND NEW.assigned_to IS NOT NULL THEN
        -- We loop through the new assignees
        FOREACH v_assignee_id IN ARRAY NEW.assigned_to LOOP
            -- Don't notify the person who made the change
            IF v_assignee_id <> auth.uid() THEN
                INSERT INTO public.notifications (user_id, title, message, type, link)
                VALUES (
                    v_assignee_id,
                    'New Task Assigned',
                    'You have been assigned to: ' || NEW.title,
                    'task',
                    '/admin/tasks?id=' || NEW.id
                );
            END IF;
        END LOOP;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_notify_task_assignment ON public.tasks;
CREATE TRIGGER tr_notify_task_assignment
    AFTER INSERT OR UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE PROCEDURE public.notify_on_task_assignment();

-- Index for performance
CREATE INDEX idx_notifications_user_read ON public.notifications(user_id, is_read);
