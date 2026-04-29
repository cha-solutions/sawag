'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Order, Product } from '@/types'
import { Command } from 'cmdk'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { 
  Search, ShoppingBag, Package, KanbanSquare, 
  Users, LayoutDashboard, Settings, BookOpen, ArrowRight, Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchResult {
  id: string
  label: string
  sublabel?: string
  type: 'order' | 'product' | 'task' | 'nav'
  href: string
  icon?: React.ReactNode
}

const NAV_ITEMS: SearchResult[] = [
  { id: 'dash',     label: 'Dashboard',     type: 'nav', href: '/admin',                 icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'orders',   label: 'Orders',        type: 'nav', href: '/admin/orders',           icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'products', label: 'Products',      type: 'nav', href: '/admin/products',         icon: <Package className="w-4 h-4" /> },
  { id: 'tasks',    label: 'Task Board',    type: 'nav', href: '/admin/tasks',            icon: <KanbanSquare className="w-4 h-4" /> },
  { id: 'users',    label: 'Users',         type: 'nav', href: '/admin/users',            icon: <Users className="w-4 h-4" /> },
  { id: 'roles',    label: 'Role Settings', type: 'nav', href: '/admin/settings/roles',   icon: <Settings className="w-4 h-4" /> },
  { id: 'docs',     label: 'Documentation', type: 'nav', href: '/admin/docs',             icon: <BookOpen className="w-4 h-4" /> },
]

const TYPE_COLOR: Record<string, string> = {
  order:   'text-primary bg-primary/10',
  product: 'text-green-700 bg-green-100',
  task:    'text-accent bg-accent/10',
  nav:     'text-muted-foreground bg-muted/30',
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()


  // Global Cmd+K / Ctrl+K hotkey
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(o => !o)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const search = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    const [ordersRes, productsRes, tasksRes] = await Promise.all([
      supabase.from('orders').select('id, full_name, phone, status').ilike('full_name', `%${q}%`).limit(4),
      supabase.from('products').select('id, name_en, price_display').ilike('name_en', `%${q}%`).limit(4),
      supabase.from('tasks').select('id, title, priority').ilike('title', `%${q}%`).limit(4),
    ])

    const hits: SearchResult[] = [
      ...(ordersRes.data || []).map((o: Order) => ({
        id: o.id, label: o.full_name, sublabel: `#${o.id.slice(0, 8)} · ${o.status}`,
        type: 'order' as const, href: '/admin/orders', icon: <ShoppingBag className="w-4 h-4" />,
      })),
      ...(productsRes.data || []).map((p: Product) => ({
        id: p.id, label: p.name_en, sublabel: p.price_display,
        type: 'product' as const, href: `/admin/products/${p.id}`, icon: <Package className="w-4 h-4" />,
      })),
      ...(tasksRes.data || []).map((t: any) => ({
        id: t.id, label: t.title, sublabel: `Priority: ${t.priority}`,
        type: 'task' as const, href: '/admin/tasks', icon: <KanbanSquare className="w-4 h-4" />,
      })),
    ]

    setResults(hits)
    setLoading(false)
  }, [supabase])

  const navigate = (href: string) => {
    setOpen(false)
    setQuery('')
    setResults([])
    router.push(href)
  }

  const displayedNavItems = NAV_ITEMS.filter(n =>
    !query || n.label.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 h-9 px-4 rounded-full bg-muted/50 border text-muted-foreground text-sm hover:bg-muted transition-colors"
      >
        <Search className="w-4 h-4" />
        <span>Search…</span>
        <kbd className="ml-2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-white px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 gap-0 overflow-hidden rounded-2xl max-w-xl border-none shadow-2xl">
          <Command className="[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider">
            <div className="flex items-center border-b px-4 gap-3">
              {loading ? <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /> : <Search className="w-4 h-4 text-muted-foreground" />}
              <Command.Input
                value={query}
                onValueChange={search}
                placeholder="Search orders, tasks, products…"
                className="flex h-14 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <Command.List className="max-h-[400px] overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                No results for "{query}"
              </Command.Empty>

              {results.length > 0 && (
                <Command.Group heading="Results">
                  {results.map(r => (
                    <Command.Item
                      key={r.id}
                      value={`${r.type}-${r.id}`}
                      onSelect={() => navigate(r.href)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer aria-selected:bg-muted/50 transition-colors"
                    >
                      <span className={cn("p-1.5 rounded-lg", TYPE_COLOR[r.type])}>
                        {r.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{r.label}</p>
                        {r.sublabel && <p className="text-xs text-muted-foreground truncate">{r.sublabel}</p>}
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-aria-selected:opacity-100" />
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group heading="Navigation">
                {displayedNavItems.map(n => (
                  <Command.Item
                    key={n.id}
                    value={`nav-${n.id}`}
                    onSelect={() => navigate(n.href)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer aria-selected:bg-muted/50 transition-colors"
                  >
                    <span className={cn("p-1.5 rounded-lg", TYPE_COLOR.nav)}>
                      {n.icon}
                    </span>
                    <span className="text-sm font-medium">{n.label}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>

            <div className="border-t p-2 flex gap-4 text-[10px] text-muted-foreground px-4 py-2">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span>esc close</span>
            </div>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
