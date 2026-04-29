'use client'

import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMemo } from 'react'
import { TaskCard } from './task-card'
import { BoardColumn as ColumnType, Task } from '@/types/task-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface Props {
  column: ColumnType
  tasks: Task[]
  onTaskClick: (task: Task) => void
  onAddTask: () => void
}

export function BoardColumn({ column, tasks, onTaskClick, onAddTask }: Props) {
  const tasksIds = useMemo(() => {
    return tasks.map((task) => task.id)
  }, [tasks])

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  })

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  }

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[500px] w-[350px] rounded-xl border-2 border-primary/50 bg-secondary/10 opacity-40"
      />
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="h-[500px] w-[350px] min-w-[350px]"
    >
      <Card className="h-full flex flex-col bg-secondary/5 border-none shadow-none">
        <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0 pb-2">
          <div 
            {...attributes} 
            {...listeners}
            className="flex items-center gap-2 cursor-grab w-full font-semibold"
          >
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: column.color || '#e2e8f0' }} />
            {column.name}
            <Badge variant="secondary" className="ml-auto rounded-full px-2 py-0 text-xs">
              {tasks.length}
            </Badge>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="flex-1 p-2 flex flex-col gap-2 overflow-y-auto">
          <SortableContext items={tasksIds} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={onTaskClick} />
            ))}
          </SortableContext>
        </CardContent>
        
        <div className="p-3 pt-0">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl font-medium"
            onClick={onAddTask}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </Card>
    </div>
  )
}
