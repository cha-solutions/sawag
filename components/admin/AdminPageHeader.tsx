

import { ReactNode } from 'react'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AdminPageHeaderProps {
  title: string
  description?: string
  icon?: LucideIcon
  actions?: ReactNode
  className?: string
}

export function AdminPageHeader({
  title,
  description,
  icon: Icon,
  actions,
  className
}: AdminPageHeaderProps) {
  return (
    <div className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8", className)}>
      <div className="flex items-start gap-4">
        {Icon && (
          <div className="p-3 bg-primary/10 rounded-2xl text-primary">
            <Icon className="w-8 h-8" />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black tracking-tight font-heading text-foreground">
            {title}
          </h1>
          {description && (
            <p className="text-muted-foreground text-sm font-medium">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  )
}
