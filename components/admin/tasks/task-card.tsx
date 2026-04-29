'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Task } from '@/types/task-management'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  task: Task
  onClick: (task: Task) => void
}

export function TaskCard({ task, onClick }: Props) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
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
        className="opacity-30 h-[100px] w-full rounded-xl border-2 border-dashed border-primary/30 shrink-0"
      />
    )
  }

  const priorityColor = {
    low: 'bg-slate-500',
    medium: 'bg-blue-500',
    high: 'bg-orange-500',
    urgent: 'bg-red-500',
  }[task.priority]

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card 
        className={cn(
          "cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-primary/40 transition-all border-none shadow-sm hover:shadow-md bg-white rounded-xl overflow-hidden group",
          isDragging && "opacity-0"
        )}
        onClick={(e) => {
          e.stopPropagation()
          onClick(task)
        }}
      >
        <div className={cn("h-1 w-full", priorityColor)} />
        <CardHeader className="p-3 pb-2 space-y-0">
          <CardTitle className="text-sm font-bold leading-tight group-hover:text-primary transition-colors">
            {task.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 space-y-3">
          {task.labels && task.labels.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.labels.map(label => (
                <Badge key={label} variant="secondary" className="text-[9px] px-1.5 py-0 h-4 bg-muted/50 text-muted-foreground border-none">
                  {label}
                </Badge>
              ))}
            </div>
          )}
          
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              {task.due_date && (
                <div className={cn(
                  "flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md",
                  new Date(task.due_date) < new Date() ? "text-red-600 bg-red-50" : "text-muted-foreground bg-muted/30"
                )}>
                  <Clock className="w-3 h-3 mr-1" />
                  {format(new Date(task.due_date), 'MMM d')}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
