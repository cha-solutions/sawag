'use client'

import { useState, useEffect, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Task, TaskPriority, BoardColumn, Profile, TaskActivity } from '@/types/task-management'
import {
  Paperclip,
  Download,
  Trash2,
  FileText,
  FileIcon,
  X,
  Plus
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { Calendar as CalendarIcon, User as UserIcon, Tag, AlignLeft, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { Editor } from './editor'
import { usePermissions } from '@/hooks/use-permissions'

interface Props {
  taskId: string | null
  boardId: string | null
  defaultColumnId?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskUpdated: () => void
  onTaskCreated?: (task: Task) => void
}

export function TaskDetailSheet({ 
  taskId, 
  boardId,
  defaultColumnId,
  open, 
  onOpenChange, 
  onTaskUpdated,
  onTaskCreated
}: Props) {
  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(false)
  const [columns, setColumns] = useState<BoardColumn[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [activities, setActivities] = useState<TaskActivity[]>([])
  const [attachments, setAttachments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [uploading, setUploading] = useState(false)
  const debounceTimer = useRef<NodeJS.Timeout | null>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('tasks:edit')
  const canAssign = hasPermission('tasks:assign')

  async function fetchTaskDetails() {
    if (!taskId) return
    setLoading(true)
    
    // Fetch Task
    const { data: taskData } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single()
      
    if (taskData) setTask(taskData)

    // Fetch Activities
    const { data: activityData } = await supabase
      .from('task_activities')
      .select('*, user:user_id(*)') // Join profile
      .eq('task_id', taskId)
      .order('created_at', { ascending: false })
      
    if (activityData) setActivities(activityData as any)

    // Fetch Attachments
    const { data: attachData } = await supabase
      .from('task_attachments')
      .select('*, user:created_by(*)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false })

    if (attachData) setAttachments(attachData)
    
    setLoading(false)
  }

  async function handleOpenChange(open: boolean) {
    if (!open) {
      setTask(null)
      setNewComment('')
      setAttachments([])
    }
    onOpenChange(open)
  }

  async function updateTask(updates: Partial<Task>) {
    if (!taskId) return
    
    const { error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)

    if (!error) {
      setTask(prev => prev ? { ...prev, ...updates } : null)
      onTaskUpdated()
    }
  }

  async function createTask(title: string) {
    if (!boardId || !title.trim()) return

    const { data: { user } } = await supabase.auth.getUser()
    
    const newTask = {
      board_id: boardId,
      column_id: defaultColumnId || (columns[0]?.id),
      title: title,
      description: '',
      priority: 'medium',
      assigned_to: [],
      position: 0,
      created_by: user?.id
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert(newTask)
      .select()
      .single()

    if (!error && data) {
      onTaskCreated?.(data)
      onOpenChange(false) // Close sheet after creation, or keep open? 
      // User might prefer it staying open to edit more details.
      // Let's keep it open by updating the selection in parent.
    }
  }

  async function addComment() {
    if (!taskId || !newComment.trim()) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('task_activities')
      .insert({
        task_id: taskId,
        user_id: user.id,
        type: 'comment',
        content: newComment
      })

    if (!error) {
      setNewComment('')
      fetchTaskDetails() // Refresh activities
    }
  }

  async function handleUpload(file: File) {
    if (!taskId) return
    setUploading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const fileExt = file.name.split('.').pop()
      const fileName = `${taskId}/${Math.random()}.${fileExt}`
      const storagePath = fileName

      const { error: uploadError } = await supabase.storage
        .from('task-attachments')
        .upload(storagePath, file)

      if (uploadError) throw uploadError

      const { error: dbError } = await supabase
        .from('task_attachments')
        .insert({
          task_id: taskId,
          storage_path: storagePath,
          filename: file.name,
          file_type: file.type,
          size: file.size,
          created_by: user.id
        })

      if (dbError) throw dbError

      fetchTaskDetails()
    } catch (error: any) {
      console.error('Upload failed:', error.message)
    } finally {
      setUploading(false)
    }
  }

  async function deleteAttachment(attachment: any) {
    try {
      await supabase.storage
        .from('task-attachments')
        .remove([attachment.storage_path])

      await supabase
        .from('task_attachments')
        .delete()
        .eq('id', attachment.id)

      fetchTaskDetails()
    } catch (error) {
      console.error('Delete failed:', error)
    }
  }

  async function fetchDependencies() {
    const { data: cols } = await supabase.from('board_columns').select('*').order('position')
    if (cols) setColumns(cols)

    const { data: profs } = await supabase.from('profiles').select('*')
    if (profs) setProfiles(profs)
  }

  useEffect(() => {
    if (taskId && open) {
      fetchTaskDetails()
    }
    if (open) {
      fetchDependencies()
    }
  }, [taskId, open])

  if (!open) return null

  const [createTitle, setCreateTitle] = useState('')

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="space-y-4">
          <div className="flex items-center gap-2">
             <Badge variant="outline" className="text-muted-foreground">
                {columns.find(c => c.id === task?.column_id)?.name || 'Unknown Column'}
             </Badge>
             <span className="text-xs text-muted-foreground">
                Updated {task?.updated_at && format(new Date(task.updated_at), 'MMM d, h:mm a')}
             </span>
          </div>
          
          <Input 
            key={taskId || 'new'}
            defaultValue={task?.title || ''} 
            onChange={(e) => !taskId && setCreateTitle(e.target.value)}
            onBlur={(e) => {
              if (taskId && canEdit && e.target.value !== task?.title) {
                updateTask({ title: e.target.value })
              }
            }}
            readOnly={taskId ? !canEdit : false}
            className="text-xl font-bold border-none shadow-none px-0 h-auto focus-visible:ring-0"
            placeholder="Task Title..."
          />
        </SheetHeader>

        <div className="grid grid-cols-4 gap-8 py-6">
          {/* Main Content */}
          <div className="col-span-3 space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <AlignLeft className="w-4 h-4" /> Description
              </h3>
              <Editor 
                value={task?.description || ''}
                onChange={(val) => {
                  if (!canEdit) return
                  if (debounceTimer.current) clearTimeout(debounceTimer.current)
                  debounceTimer.current = setTimeout(() => {
                    updateTask({ description: val })
                  }, 1000)
                }}
                placeholder={canEdit ? "Add a more detailed description..." : "No description provided."}
              />
            </div>

            <div className="space-y-4">
               <h3 className="text-sm font-medium">Activity</h3>
               <div className="flex gap-2">
                 <Avatar className="w-8 h-8">
                    <AvatarFallback>ME</AvatarFallback>
                 </Avatar>
                 <div className="flex-1 space-y-2">
                    <Textarea 
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Write a comment..." 
                      className="min-h-[80px]"
                    />
                    <Button size="sm" onClick={addComment} disabled={!newComment.trim()}>
                      Save
                    </Button>
                 </div>
               </div>
               
                <div className="space-y-6 pt-4">
                  {activities.map(activity => {
                    const isSystem = activity.type !== 'comment'
                    
                    if (isSystem) {
                      return (
                        <div key={activity.id} className="flex items-center gap-3 pl-11 text-[10px] text-muted-foreground/60 uppercase tracking-wider font-bold">
                          <span>{activity.content}</span>
                          <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                          <span>{format(new Date(activity.created_at), 'MMM d, p')}</span>
                        </div>
                      )
                    }

                    return (
                      <div key={activity.id} className="flex gap-3 group animate-in fade-in slide-in-from-top-1">
                        <Avatar className="w-9 h-9 ring-2 ring-background shadow-sm">
                          <AvatarImage src={activity.user?.avatar_url || ''} />
                          <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">
                            {activity.user?.full_name?.substring(0, 2).toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1 bg-muted/30 p-3 rounded-2xl rounded-tl-none">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs">{activity.user?.full_name || 'Anonymous'}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">
                              {format(new Date(activity.created_at), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{activity.content}</p>
                        </div>
                      </div>
                    )
                  })}
               </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-1 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground">Status</span>
              <Select 
                value={task?.column_id} 
                onValueChange={(val) => canEdit && updateTask({ column_id: val })}
                disabled={!canEdit}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map(col => (
                    <SelectItem key={col.id} value={col.id}>{col.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground">Priority</span>
              <Select 
                value={task?.priority} 
                onValueChange={(val) => canEdit && updateTask({ priority: val as any })}
                disabled={!canEdit}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                   <SelectItem value="low">Low</SelectItem>
                   <SelectItem value="medium">Medium</SelectItem>
                   <SelectItem value="high">High</SelectItem>
                   <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground">Assignees</span>
              <div className="flex flex-wrap gap-1">
                 {task?.assigned_to?.map(userId => {
                   const profile = profiles.find(p => p.id === userId)
                   return (
                     <Avatar key={userId} className="w-6 h-6 border-2 border-background">
                        <AvatarImage src={profile?.avatar_url || ''} />
                        <AvatarFallback>{profile?.full_name?.substring(0, 1) || 'U'}</AvatarFallback>
                     </Avatar>
                   )
                 })}
                 <Button variant="outline" size="icon" className="w-6 h-6 rounded-full" disabled={!canAssign}>
                    <UserIcon className="w-3 h-3" />
                 </Button>
              </div>
            </div>

            <div className="space-y-2">
               <span className="text-xs font-medium text-muted-foreground">Due Date</span>
               <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-9 px-2 text-xs",
                        !task?.due_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-3 w-3" />
                      {task?.due_date ? format(new Date(task.due_date), "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={task?.due_date ? new Date(task.due_date) : undefined}
                      onSelect={(date) => canEdit && updateTask({ due_date: date?.toISOString() })}
                      disabled={!canEdit}
                      initialFocus
                    />
                  </PopoverContent>
                 </Popover>
            </div>

            <div className="pt-6 border-t space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <Paperclip className="w-4 h-4" /> Attachments
                </span>
                <Button variant="ghost" size="icon" className="w-6 h-6 rounded-full" onClick={() => document.getElementById('file-upload')?.click()}>
                  <Plus className="w-4 h-4" />
                </Button>
                <input 
                  type="file" 
                  id="file-upload" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleUpload(file)
                  }}
                />
              </div>

              <div className="space-y-2">
                 {attachments.map(file => (
                   <div key={file.id} className="group flex items-center justify-between p-2 rounded-lg border bg-secondary/10 hover:bg-secondary/20 transition-colors">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <FileIcon className="w-4 h-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{file.filename}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {(file.size / 1024).toFixed(1)} KB • {format(new Date(file.created_at), 'MMM d')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button variant="ghost" size="icon" className="w-7 h-7" asChild>
                            <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/authenticated/task-attachments/${file.storage_path}`} target="_blank" download={file.filename}>
                               <Download className="w-3 h-3" />
                            </a>
                         </Button>
                         <Button variant="ghost" size="icon" className="w-7 h-7 text-destructive" onClick={() => deleteAttachment(file)}>
                            <Trash2 className="w-3 h-3" />
                         </Button>
                      </div>
                   </div>
                 ))}
                 {attachments.length === 0 && (
                   <div className="text-center py-4 border-2 border-dashed rounded-lg opacity-50">
                      <p className="text-[10px] text-muted-foreground">No attachments yet</p>
                   </div>
                 )}
              </div>
            </div>
          </div>
        </div>

        {!taskId && (
          <SheetFooter className="mt-8 pt-6 border-t">
            <Button 
              className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20"
              onClick={() => createTask(createTitle)}
              disabled={!createTitle.trim()}
            >
              Create Task
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
