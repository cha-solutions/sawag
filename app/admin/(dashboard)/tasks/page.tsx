'use client'

import { useState } from 'react'
import { BoardView } from "@/components/admin/tasks/board-view"
import { TaskListView } from "@/components/admin/tasks/task-list-view"
import { Button } from "@/components/ui/button"
import { 
  Plus, 
  Layout, 
  Settings, 
  Filter, 
  Search, 
  LayoutGrid, 
  List,
  ArrowUpDown
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AdminPageHeader } from "@/components/admin/AdminPageHeader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { KanbanSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskDetailSheet } from "@/components/admin/tasks/task-detail-sheet"
import { createBrowserClient } from '@supabase/ssr'
import { useEffect } from 'react'
import { Task } from '@/types/task-management'

export default function TasksPage() {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban')
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  
  // Task selection & Sheet state
  const [boardId, setBoardId] = useState<string | null>(null)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [defaultColumnId, setDefaultColumnId] = useState<string | null>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    async function fetchBoard() {
      const { data } = await supabase.from('boards').select('id').limit(1).single()
      if (data) setBoardId(data.id)
    }
    fetchBoard()
  }, [])

  const handleTaskClick = (task: Task) => {
    setSelectedTaskId(task.id)
    setDefaultColumnId(task.column_id)
    setIsSheetOpen(true)
  }

  const handleAddTask = (columnId?: string) => {
    setSelectedTaskId(null)
    setDefaultColumnId(columnId || null)
    setIsSheetOpen(true)
  }

  const refreshData = () => {
    // This is a bit of a hack to trigger child refresh. 
    // Usually a shared state or a key-refresh is better.
    // For now, children fetch their own data, but we can pass a refresh trigger.
    setRefreshKey(prev => prev + 1)
  }
  
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <AdminPageHeader 
        title="Task Management"
        description="Track and organize pipeline workflows"
        icon={KanbanSquare}
        actions={
          <div className="flex flex-wrap items-center gap-3">
             <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-muted/20 shadow-sm">
                <Button 
                  variant={viewMode === 'kanban' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setViewMode('kanban')}
                  className={cn(
                    "rounded-xl gap-2 h-10 px-4 font-bold transition-all",
                    viewMode === 'kanban' ? "shadow-lg shadow-primary/20" : "text-muted-foreground"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                  Kanban
                </Button>
                <Button 
                  variant={viewMode === 'list' ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "rounded-xl gap-2 h-10 px-4 font-bold transition-all",
                    viewMode === 'list' ? "shadow-lg shadow-primary/20" : "text-muted-foreground"
                  )}
                >
                  <List className="h-4 w-4" />
                  List View
                </Button>
             </div>
              <Button 
                onClick={() => handleAddTask()}
                className="gap-2 rounded-xl h-12 px-6 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all font-bold"
              >
                <Plus className="w-5 h-5" />
                Add Task
              </Button>
          </div>
        }
      />

      {/* Filters Row */}
      <Card className="p-4 border-none shadow-xl bg-white/80 backdrop-blur-xl rounded-[2rem] flex flex-col md:flex-row gap-4 items-center shrink-0">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search tasks by title or assignee..." 
            className="pl-10 rounded-xl bg-muted/5 border-muted/20 h-11 focus:bg-white transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[140px] h-11 rounded-xl bg-muted/5 border-muted/20 font-bold">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-none shadow-2xl">
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent" className="text-red-600 font-bold">Urgent</SelectItem>
              <SelectItem value="high" className="text-orange-600 font-bold">High</SelectItem>
              <SelectItem value="medium" className="text-blue-600 font-bold">Medium</SelectItem>
              <SelectItem value="low" className="text-slate-600 font-bold">Low</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" className="gap-2 rounded-xl h-11 border-muted/20 hover:bg-muted/5 px-4 font-bold">
             <Settings className="h-4 w-4" />
             <span className="hidden md:inline">Settings</span>
          </Button>
        </div>
      </Card>

      {/* Workspace Display */}
      <Card className="flex-1 rounded-[2rem] border-none shadow-xl bg-muted/10 overflow-hidden relative">
        {viewMode === 'kanban' ? (
          <BoardView 
            key={`kanban-${refreshKey}`}
            searchTerm={searchTerm} 
            priorityFilter={priorityFilter} 
            onTaskClick={handleTaskClick}
            onAddTask={handleAddTask}
          />
        ) : (
          <TaskListView 
            key={`list-${refreshKey}`}
            searchTerm={searchTerm} 
            priorityFilter={priorityFilter} 
            onTaskClick={handleTaskClick}
          />
        )}
      </Card>

      <TaskDetailSheet 
        taskId={selectedTaskId}
        boardId={boardId}
        defaultColumnId={defaultColumnId}
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        onTaskUpdated={refreshData}
        onTaskCreated={(newTask) => {
          refreshData()
          setSelectedTaskId(newTask.id)
        }}
      />
    </div>
  )
}
