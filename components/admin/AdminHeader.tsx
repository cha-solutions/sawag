'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { LayoutDashboard, Package, LogOut, Store, ShoppingBag, Users, KanbanSquare, Settings, BookOpen, Share2 } from 'lucide-react'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { useLanguage } from '@/contexts/LanguageContext'
import { usePermissions } from '@/hooks/use-permissions'
import { NotificationBell } from './NotificationBell'
import { MobileNav } from './MobileNav'
import { GlobalSearch } from './GlobalSearch'

export const AdminHeader = () => {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { isAdmin, hasPermission } = usePermissions()

  const isActive = (path: string) => pathname.startsWith(path)

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-8">
          <MobileNav />
          <Link href="/admin" className="flex items-center gap-2 font-bold text-xl text-primary font-heading">
             🛠️ {t('admin.portal')}
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link 
              href="/admin" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                pathname === '/admin' 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              {t('admin.dashboard')}
            </Link>
            <Link 
              href="/admin/orders" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                isActive('/admin/orders') 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              <ShoppingBag className="w-4 h-4" />
              {t('admin.orders')}
            </Link>
            <Link 
              href="/admin/products" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                isActive('/admin/products') 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              <Package className="w-4 h-4" />
              {t('admin.products')}
            </Link>
            {isAdmin && (
              <Link 
                href="/admin/users" 
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                  isActive('/admin/users') 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
                )}
              >
                <Users className="w-4 h-4" />
                Users
              </Link>
            )}
            <Link 
              href="/admin/tasks" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                isActive('/admin/tasks') 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              <KanbanSquare className="w-4 h-4" />
              Tasks
            </Link>
            <Link 
              href="/admin/docs" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                isActive('/admin/docs') 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
              )}
            >
              <BookOpen className="w-4 h-4" />
              Docs
            </Link>
            {isAdmin && (
              <Link 
                href="/admin/settings/roles" 
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                  isActive('/admin/settings/roles') 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
                )}
              >
                <Settings className="w-4 h-4" />
                Roles
              </Link>
            )}
            {isAdmin && (
              <Link 
                href="/admin/settings/socials" 
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                  isActive('/admin/settings/socials') 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/20"
                )}
              >
                <Share2 className="w-4 h-4" />
                {t('admin.socials')}
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
            <GlobalSearch />
            <NotificationBell />
            <LanguageSwitch />
            <Button asChild variant="ghost" size="sm" className="hidden md:flex gap-2 rounded-full">
                <Link href="/" target="_blank">
                    <Store className="w-4 h-4" />
                    {t('admin.viewStore')}
                </Link>
            </Button>
            <form action="/auth/signout" method="post">
                <Button variant="destructive" size="sm" className="gap-2 rounded-full">
                    <LogOut className="w-4 h-4" />
                    <span className="hidden md:inline">{t('admin.logout')}</span>
                </Button>
            </form>
        </div>
      </div>
    </header>
  )
}
