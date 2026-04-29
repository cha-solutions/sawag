import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ShieldCheck, Globe, Lock, Users, BookOpen, Code, Database, Zap } from 'lucide-react'

// Access level color helpers
const accessBadge = (level: string) => {
  switch (level) {
    case 'Public':       return <Badge className="bg-green-100 text-green-800 border-green-200">🌍 Public</Badge>
    case 'Auth':         return <Badge className="bg-blue-100 text-blue-800 border-blue-200">🔐 Auth Only</Badge>
    case 'Admin':        return <Badge className="bg-red-100 text-red-800 border-red-200">👑 Admin</Badge>
    case 'Manager+':     return <Badge className="bg-orange-100 text-orange-800 border-orange-200">🛡️ Manager+</Badge>
    case 'Auth (Admin→Redirect)': return <Badge className="bg-purple-100 text-purple-800 border-purple-200">🔄 Auth Only</Badge>
    default:             return <Badge variant="outline">{level}</Badge>
  }
}

// Routes map organized by section
const sections = [
  {
    title: 'Public Storefront',
    icon: <Globe className="w-5 h-5 text-green-600" />,
    description: 'Customer-facing pages. Accessible by everyone — no authentication required.',
    routes: [
      { path: '/',                   label: 'Home',            access: 'Public',  description: 'Main landing page with featured products.' },
      { path: '/products',           label: 'Products',        access: 'Public',  description: 'Full product catalog.' },
      { path: '/product/[id]',       label: 'Product Detail',  access: 'Public',  description: 'Individual product page.' },
      { path: '/search',             label: 'Search',          access: 'Public',  description: 'Product search results.' },
      { path: '/checkout/success',   label: 'Order Success',   access: 'Public',  description: 'Post-checkout confirmation page.' },
      { path: '/about',              label: 'About',           access: 'Public',  description: 'Brand information page.' },
      { path: '/contact',            label: 'Contact',         access: 'Public',  description: 'Contact form page.' },
      { path: '/faq',                label: 'FAQ',             access: 'Public',  description: 'Frequently asked questions.' },
      { path: '/privacy-policy',     label: 'Privacy Policy',  access: 'Public',  description: 'Privacy policy.' },
      { path: '/terms',              label: 'Terms of Service', access: 'Public', description: 'Terms & conditions.' },
      { path: '/pulse',              label: 'Pulse Socials',   access: 'Public',  description: 'Social media QR landing page powered by social_media table.' },
    ]
  },
  {
    title: 'Admin Authentication',
    icon: <Lock className="w-5 h-5 text-purple-600" />,
    description: 'Routes for managing admin session state.',
    routes: [
      { path: '/admin/login',  label: 'Admin Login',   access: 'Auth (Admin→Redirect)', description: 'Login form. Redirects to /admin/orders if already authenticated.' },
      { path: '/auth/signout', label: 'Sign Out',      access: 'Auth',                  description: 'POST endpoint to destroy the user session.' },
    ]
  },
  {
    title: 'Admin Dashboard (All Staff)',
    icon: <ShieldCheck className="w-5 h-5 text-blue-600" />,
    description: 'Accessible to all authenticated admin staff (admin, manager, and member roles).',
    routes: [
      { path: '/admin',          label: 'Dashboard Home',  access: 'Auth', description: 'KPI overview, Sales chart, Activity Pulse feed.' },
      { path: '/admin/orders',   label: 'Orders',          access: 'Auth', description: 'View and manage all customer orders.', permissions: ['orders:view'] },
      { path: '/admin/products', label: 'Products',        access: 'Auth', description: 'Browse all products (editing is restricted by permission).', permissions: ['products:view'] },
      { path: '/admin/products/[id]', label: 'Product Detail', access: 'Auth', description: 'Edit product details, pricing, stock.', permissions: ['products:edit'] },
      { path: '/admin/tasks',    label: 'Task Board',      access: 'Auth', description: 'Kanban view with list toggle. DnD requires tasks:edit permission.', permissions: ['tasks:edit'] },
      { path: '/admin/orders/new', label: 'New Order',     access: 'Auth', description: 'Manually create a new order.', permissions: ['orders:manage'] },
    ]
  },
  {
    title: 'Admin Management (Restricted)',
    icon: <Users className="w-5 h-5 text-orange-600" />,
    description: 'Restricted to users with elevated permissions (managers and admins).',
    routes: [
      { path: '/admin/users',           label: 'Users',           access: 'Manager+', description: 'View user list. Role editing requires users:manage permission.', permissions: ['users:view', 'users:manage'] },
      { path: '/admin/settings/roles',  label: 'Role Management', access: 'Admin',    description: 'Toggle permissions per role in real-time.', permissions: ['users:manage'] },
      { path: '/admin/settings/socials',label: 'Social Settings', access: 'Admin',    description: 'Manage Pulse public links and about text.' },
    ]
  },
  {
    title: 'API Routes',
    icon: <Code className="w-5 h-5 text-gray-600" />,
    description: 'Server-side API handlers. All require an active session unless noted.',
    routes: [
      { path: '/api/orders',                    label: 'GET /api/orders',               access: 'Manager+', description: 'Fetches all orders. Requires admin or manager role.' },
      { path: '/api/dashboard/stats',           label: 'GET /api/dashboard/stats',      access: 'Auth',     description: 'Aggregated KPI data for the dashboard.' },
      { path: '/api/invoice/[orderId]',         label: 'GET /api/invoice/[orderId]',    access: 'Auth',     description: 'Streams a PDF invoice for the given order. Generates via @react-pdf/renderer.' },
      { path: '/api/email/order-confirmation',  label: 'POST /api/email/order-confirmation', access: 'Auth', description: 'Sends a branded HTML order confirmation email via Resend. Body: { orderId, recipientEmail }.' },
    ]
  },
  {
    title: 'Platform Features (Phase 10)',
    icon: <Zap className="w-5 h-5 text-yellow-500" />,
    description: 'Cross-cutting UX features available globally within the admin panel.',
    routes: [
      { path: 'Cmd+K / Ctrl+K',    label: 'Global Search',         access: 'Auth', description: 'Command palette. Searches orders, products, and tasks in real-time. Keyboard-driven navigation.' },
      { path: '🔔 Header Bell',    label: 'Notification Center',   access: 'Auth', description: 'Real-time notification popover. Unread badges auto-update via Supabase Realtime. Marks read on click.' },
      { path: '☰ Hamburger Menu',  label: 'Mobile Navigation',     access: 'Auth', description: 'Slide-out drawer on small screens with all nav links. Hidden on md+ screens.' },
      { path: 'Orders → ⋯ menu',   label: 'Download Invoice',      access: 'Auth', description: 'Triggers GET /api/invoice/[orderId] and downloads a PDF invoice directly in the browser.' },
      { path: 'Orders → ⋯ menu',   label: 'Send Email',            access: 'Auth', description: 'Prompts for an email address, then calls POST /api/email/order-confirmation.' },
    ]
  },
]

const permissionDefs = [
  { code: 'tasks:view',      roles: ['admin', 'manager', 'member'],  desc: 'View all tasks on the board.' },
  { code: 'tasks:edit',      roles: ['admin', 'manager'],            desc: 'Drag & drop cards, edit task metadata.' },
  { code: 'tasks:assign',    roles: ['admin', 'manager'],            desc: 'Assign/unassign team members to tasks.' },
  { code: 'tasks:delete',    roles: ['admin'],                       desc: 'Delete tasks permanently.' },
  { code: 'users:view',      roles: ['admin', 'manager'],            desc: 'View user list.' },
  { code: 'users:manage',    roles: ['admin'],                       desc: 'Update user roles and permissions.' },
  { code: 'orders:view',     roles: ['admin', 'manager', 'member'],  desc: 'View orders list.' },
  { code: 'orders:manage',   roles: ['admin', 'manager'],            desc: 'Update order status and create orders.' },
  { code: 'products:view',   roles: ['admin', 'manager', 'member'],  desc: 'Browse products.' },
  { code: 'products:edit',   roles: ['admin', 'manager'],            desc: 'Edit product info, pricing, stock.' },
  { code: 'products:delete', roles: ['admin'],                       desc: 'Delete products.' },
]

export default function DocsPage() {
  return (
    <div className="max-w-7xl mx-auto p-8 space-y-12">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <BookOpen className="w-10 h-10 text-primary" />
          <div>
            <h1 className="text-4xl font-black tracking-tight">System Documentation</h1>
            <p className="text-muted-foreground">N'Junior Admin — Route, Permission & Feature Reference · v10</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-4">
          {[
            { label: '🌍 Public — No auth required', color: 'bg-green-50 border-green-200 text-green-800' },
            { label: '🔐 Auth — Any logged-in staff', color: 'bg-blue-50 border-blue-200 text-blue-800' },
            { label: '🛡️ Manager+ — Admin or Manager role', color: 'bg-orange-50 border-orange-200 text-orange-800' },
            { label: '👑 Admin — Admin role only', color: 'bg-red-50 border-red-200 text-red-800' },
          ].map(({ label, color }) => (
            <span key={label} className={`text-xs font-semibold px-3 py-1 rounded-full border ${color}`}>{label}</span>
          ))}
        </div>
      </div>

      {/* Route Sections */}
      {sections.map(section => (
        <Card key={section.title} className="border-2 rounded-2xl overflow-hidden">
          <CardHeader className="bg-muted/30 border-b pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              {section.icon}
              {section.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/10 hover:bg-muted/10">
                  <TableHead className="w-56 pl-6">Route</TableHead>
                  <TableHead className="w-32">Access Level</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Required Permissions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {section.routes.map(route => (
                  <TableRow key={route.path + route.label}>
                    <TableCell className="pl-6 font-mono text-xs text-primary font-bold">{route.path}</TableCell>
                    <TableCell>{accessBadge(route.access)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{route.description}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(route as any).permissions?.map((p: string) => (
                          <code key={p} className="text-[10px] bg-secondary/20 px-2 py-0.5 rounded font-mono">{p}</code>
                        )) || <span className="text-[10px] text-muted-foreground">—</span>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}

      {/* Permission Matrix */}
      <Card className="border-2 rounded-2xl overflow-hidden">
        <CardHeader className="bg-muted/30 border-b pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Database className="w-5 h-5 text-primary" />
            Permission Matrix
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            All declared permissions in the system and which roles hold them by default.
            Manage live via{' '}
            <Link href="/admin/settings/roles" className="text-primary font-bold hover:underline">
              Settings → Roles
            </Link>.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/10 hover:bg-muted/10">
                <TableHead className="pl-6 w-48">Permission</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-center w-24">Admin</TableHead>
                <TableHead className="text-center w-24">Manager</TableHead>
                <TableHead className="text-center w-24">Member</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissionDefs.map(p => (
                <TableRow key={p.code}>
                  <TableCell className="pl-6">
                    <code className="text-xs bg-secondary/20 px-2 py-0.5 rounded font-mono text-primary">{p.code}</code>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.desc}</TableCell>
                  {(['admin', 'manager', 'member'] as const).map(role => (
                    <TableCell key={role} className="text-center text-lg">
                      {p.roles.includes(role) ? '✅' : '❌'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Auth Architecture Note */}
      <Card className="border-2 rounded-2xl bg-blue-50/50 border-blue-100">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">🏗️ Auth Architecture</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Middleware Layer</strong> — <code className="bg-white px-1 rounded text-xs">middleware.ts</code> handles the first line of defense. All <code>/admin/*</code> routes require an active Supabase session. Unauthenticated requests are redirected to <code>/admin/login</code>.
          </p>
          <p>
            <strong>Server-Side Checks</strong> — Critical pages use <code>getServerPermissions()</code> from <code>lib/supabase-server.ts</code> to validate role/permission on the server before rendering.
          </p>
          <p>
            <strong>Client-Side Gates</strong> — The <code>usePermissions()</code> hook controls UI visibility (e.g., hiding the role-change dropdown for non-admins). This is a UX layer and not a security layer.
          </p>
          <p>
            <strong>Database (RLS)</strong> — Supabase Row Level Security is the final and most robust layer. Even if the UI is bypassed, database policies enforce access rules at the data level.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
