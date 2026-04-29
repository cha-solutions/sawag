'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { 
  Menu, X, LayoutDashboard, ShoppingBag, Package, 
  Users, KanbanSquare, Settings, BookOpen, LogOut, Store 
} from 'lucide-react'
import { usePermissions } from '@/hooks/use-permissions'
import { useLanguage } from '@/contexts/LanguageContext'

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { isAdmin } = usePermissions()
  const { t } = useLanguage()

  const isActive = (path: string) => 
    path === '/admin' ? pathname === '/admin' : pathname.startsWith(path)

  const navItems = [
    { href: '/admin',           label: t('admin.dashboard') || 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { href: '/admin/orders',    label: t('admin.orders') || 'Orders',       icon: <ShoppingBag className="w-5 h-5" /> },
    { href: '/admin/products',  label: t('admin.products') || 'Products',   icon: <Package className="w-5 h-5" /> },
    { href: '/admin/tasks',     label: 'Tasks',                             icon: <KanbanSquare className="w-5 h-5" /> },
    { href: '/admin/docs',      label: 'Docs',                              icon: <BookOpen className="w-5 h-5" /> },
    ...(isAdmin ? [
      { href: '/admin/users',           label: 'Users',       icon: <Users className="w-5 h-5" /> },
      { href: '/admin/settings/roles',  label: 'Roles',       icon: <Settings className="w-5 h-5" /> },
    ] : []),
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden rounded-full">
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 border-r flex flex-col">
        <SheetHeader className="p-6 border-b">
          <SheetTitle className="text-xl font-black text-primary flex items-center gap-2">
            🛠️ N'Junior Admin
          </SheetTitle>
        </SheetHeader>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t space-y-2">
          <Button asChild variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground">
            <Link href="/" target="_blank">
              <Store className="w-5 h-5" />
              View Store
            </Link>
          </Button>
          <form action="/auth/signout" method="post" className="w-full">
            <Button variant="destructive" className="w-full gap-3 rounded-xl">
              <LogOut className="w-5 h-5" />
              {t('admin.logout') || 'Logout'}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
