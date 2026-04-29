'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { BoardColumn } from './board-column'
import { TaskCard } from './task-card'
import { BoardColumn as ColumnType, Task } from '@/types/task-management'
import { createBrowserClient } from '@supabase/ssr'
import { Button } from '@/components/ui/button'
import { KanbanSquare, Plus } from 'lucide-react'
import { usePermissions } from '@/hooks/use-permissions'

interface BoardViewProps {
  searchTerm: string;
  priorityFilter: string;
  onTaskClick: (task: Task) => void;
  onAddTask: (columnId?: string) => void;
}

export function BoardView({ searchTerm, priorityFilter, onTaskClick, onAddTask }: BoardViewProps) {
  const [boardId, setBoardId] = useState<string | null>(null)
  const [columns, setColumns] = useState<ColumnType[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [profiles, setProfiles] = useState<Record<string, any>>({}) // For filtering search by assignee name
  const [activeColumn, setActiveColumn] = useState<ColumnType | null>(null)
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    fetchBoardData()
    fetchProfiles()
  }, [])

  async function fetchProfiles() {
    const { data } = await supabase.from('profiles').select('id, full_name')
    if (data) {
      const profileMap = data.reduce((acc: any, p: any) => {
        acc[p.id] = p.full_name
        return acc
      }, {})
      setProfiles(profileMap)
    }
  }

  async function fetchBoardData() {
    // For now, fetch the first board found
    const { data: boards } = await supabase.from('boards').select('*').limit(1)
    
    if (boards && boards.length > 0) {
      const bId = boards[0].id
      setBoardId(bId)
      
      const { data: cols } = await supabase
        .from('board_columns')
        .select('*')
        .eq('board_id', bId)
        .order('position')
        
      if (cols) setColumns(cols)
      
      const { data: t } = await supabase
        .from('tasks')
        .select('*')
        .eq('board_id', boardId)
        
      if (t) setTasks(t)
    }
  }

  // Client-side filtering
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Priority filter
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter
      
      // Search filter (Title or Assignee Name)
      const matchesSearch = !searchTerm || 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.assigned_to.some(id => profiles[id]?.toLowerCase().includes(searchTerm.toLowerCase()))

      return matchesPriority && matchesSearch
    })
  }, [tasks, searchTerm, priorityFilter, profiles])

  const { hasPermission } = usePermissions()

  function onDragStart(event: DragStartEvent) {
    if (!hasPermission('tasks:edit')) return

    if (event.active.data.current?.type === 'Column') {
      setActiveColumn(event.active.data.current.column)
      return
    }

    if (event.active.data.current?.type === 'Task') {
      setActiveTask(event.active.data.current.task)
      return
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null)
    setActiveTask(null)

    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    const isActiveColumn = active.data.current?.type === 'Column'
    
    if (isActiveColumn) {
      if (activeId === overId) return

      setColumns((columns) => {
        const activeIndex = columns.findIndex((col) => col.id === activeId)
        const overIndex = columns.findIndex((col) => col.id === overId)
        const newColumns = arrayMove(columns, activeIndex, overIndex)
        
        // Persist column order
        newColumns.forEach(async (col, index) => {
           if (col.position !== index) {
             await supabase.from('board_columns').update({ position: index }).eq('id', col.id)
           }
        })
        
        return newColumns
      })
      return
    }
    
    // Handle Task Drop
    const isActiveTask = active.data.current?.type === 'Task'
    if (isActiveTask) {
         // Task reordering logic handled in DragOver for different columns.
         // Here we just handle same-column reorder if needed, AND persist.
         
       setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const overIndex = tasks.findIndex((t) => t.id === overId)
        
        let newTasks = tasks
        if (activeIndex !== overIndex) {
            newTasks = arrayMove(tasks, activeIndex, overIndex)
        }

        // Identify the column of the active task
        const activeTask = newTasks[activeIndex === -1 ? 0 : (activeIndex !== overIndex ? overIndex : activeIndex)] // finding the task in new array
        if (!activeTask) return tasks;
        
        const columnId = activeTask.column_id
        
        // Persist all tasks in the affected columns
        // To be safe, persist both old and new columns' tasks
        const activeItem = tasks.find(t => t.id === activeId)
        const columnsToUpdate = new Set([columnId])
        if (activeItem) columnsToUpdate.add(activeItem.column_id)

        newTasks.forEach(async (t) => {
           if (columnsToUpdate.has(t.column_id)) {
              const columnTasks = newTasks.filter(item => item.column_id === t.column_id)
              const newPos = columnTasks.findIndex(item => item.id === t.id)
              await supabase.from('tasks').update({ 
                position: newPos,
                column_id: t.column_id 
              }).eq('id', t.id)
           }
        })
        
        return newTasks
      })
    }
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const isActiveTask = active.data.current?.type === 'Task'
    const isOverTask = over.data.current?.type === 'Task'

    if (!isActiveTask) return

    // Dropping a Task over another Task
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const overIndex = tasks.findIndex((t) => t.id === overId)

        if (tasks[activeIndex].column_id !== tasks[overIndex].column_id) {
          tasks[activeIndex].column_id = tasks[overIndex].column_id
        }

        return arrayMove(tasks, activeIndex, overIndex)
      })
    }

    const isOverColumn = over.data.current?.type === 'Column'

    // Dropping a Task over a Column
    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        tasks[activeIndex].column_id = overId as string
        return arrayMove(tasks, activeIndex, activeIndex)
      })
    }
  }

  async function handleAddColumn() {
    if (!boardId) return
    const name = prompt('Enter column name:')
    if (!name) return

    const { data, error } = await supabase
      .from('board_columns')
      .insert({
        board_id: boardId,
        name,
        position: columns.length,
        color: '#e2e8f0'
      })
      .select()
      .single()

    if (!error && data) {
      setColumns([...columns, data])
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
    >
      <div className="flex h-full w-full gap-4 overflow-x-auto p-4">
        <SortableContext items={columns.map(col => col.id)} strategy={horizontalListSortingStrategy}>
          {columns.map((col) => (
            <BoardColumn 
              key={col.id} 
              column={col} 
              tasks={filteredTasks.filter((task: Task) => task.column_id === col.id)}
              onTaskClick={onTaskClick}
              onAddTask={() => onAddTask(col.id)}
            />
          ))}
        </SortableContext>
        
        <Button 
          variant="outline" 
          className="h-[500px] w-[350px] min-w-[350px] border-dashed border-2 hover:border-primary/50 hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary rounded-2xl flex flex-col gap-2"
          onClick={handleAddColumn}
        >
          <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
            <Plus className="h-6 w-6" />
          </div>
          <span className="font-bold">Add Column</span>
        </Button>
      </div>

      <DragOverlay>
        {activeColumn && (
          <BoardColumn
            column={activeColumn}
            tasks={filteredTasks.filter((task: Task) => task.column_id === activeColumn.id)}
            onTaskClick={() => {}} 
            onAddTask={() => {}}
          />
        )}
        {activeTask && <TaskCard task={activeTask} onClick={() => {}} />}
      </DragOverlay>

    </DndContext>
  )
}
