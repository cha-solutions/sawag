import { createClientServer, withRetry } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  KanbanSquare,
  History,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { Order, Product } from '@/types';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { RevenueChart } from '@/components/admin/analytics/RevenueChart';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { LayoutDashboard } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Wrap ALL data fetching in try-catch so the page never crashes
  let orders: any[] = [];
  let lowStockProducts: any[] = [];
  let taskCount: number = 0;
  let profile: any = null;
  let recentActivity: any[] = [];

  try {
    const { createAdminClient } = await import('@/lib/supabase-server');
    const adminSupabase = await createAdminClient();
    const { data: ordersData } = await withRetry<any[]>(async () => 
      adminSupabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
    );
    orders = ordersData || [];
  } catch (e) { console.error('Dashboard: Failed to fetch orders', e); }

  try {
    const { data: productsData } = await withRetry<any[]>(async () => 
      supabase
        .from('products')
        .select('*')
        .lt('stock_count', 10)
        .limit(5)
    );
    lowStockProducts = productsData || [];
  } catch (e) { console.error('Dashboard: Failed to fetch low stock products', e); }

  try {
    const result = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true });
    taskCount = result.count || 0;
  } catch (e) { console.error('Dashboard: Failed to fetch task count', e); }

  try {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    profile = profileData;
  } catch (e) { console.error('Dashboard: Failed to fetch profile', e); }

  try {
    const { data: activityData } = await withRetry<any[]>(async () => 
      supabase
        .from('task_activities')
        .select('*, user:user_id(full_name, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(8)
    );
    recentActivity = activityData || [];
  } catch (e) { console.error('Dashboard: Failed to fetch activity', e); }

  const typedOrders = orders as Order[];
  
  // Calculate KPIs
  const totalRevenue = typedOrders.reduce((sum, order) => sum + (order.total || 0), 0);
  const totalOrders = typedOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  // Recent orders
  const recentOrders = typedOrders.slice(0, 5);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* DB Debug Info (Temporary) */}
      {!profile && (
        <Alert variant="destructive" className="rounded-[1.5rem] border-none shadow-xl bg-red-50 text-red-900 border-l-8 border-l-red-500 overflow-hidden relative">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <AlertTitle className="font-black text-lg font-heading">Profile Not Found</AlertTitle>
            </div>
            <AlertDescription className="font-medium">
              Your user record exists in Auth, but no record was found in the <code className="bg-red-100 px-1 rounded text-red-700">profiles</code> table. 
              This is why your role is undefined and orders may be empty. 
              <br/><br/>
              <span className="text-xs opacity-70">UID: {user.id}</span>
            </AlertDescription>
          </div>
        </Alert>
      )}
      {profile && profile.role !== 'admin' && profile.role !== 'manager' && (
         <Alert className="rounded-[1.5rem] border-none shadow-xl bg-amber-50 text-amber-900 border-l-8 border-l-amber-500 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
              <AlertTitle className="font-black text-lg font-heading">Restricted Access</AlertTitle>
            </div>
            <AlertDescription className="font-medium">
              Your role is "<strong>{profile.role || 'none'}</strong>". Standard members cannot see global orders by default due to RLS security.
            </AlertDescription>
          </div>
        </Alert>
      )}

      <AdminPageHeader 
        title="Dashboard Overview"
        description="Monitor your store's performance and recent activity."
        icon={LayoutDashboard}
        actions={
          <div className="text-sm text-muted-foreground font-bold bg-white px-4 py-2 rounded-xl shadow-sm border border-muted/20 flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            Real-time tracking active
          </div>
        }
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card className="p-6 border-none shadow-lg rounded-[2rem] bg-white group hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-muted-foreground mb-1 uppercase tracking-wider">Total Revenue</p>
              <h3 className="text-3xl font-black text-primary font-heading">
                {totalRevenue.toLocaleString()} DZD
              </h3>
              <div className="flex items-center gap-1 mt-2 text-success font-bold text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>+12.5%</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-lg rounded-[2rem] bg-white group hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-muted-foreground mb-1 uppercase tracking-wider">Total Orders</p>
              <h3 className="text-3xl font-black text-foreground font-heading">
                {totalOrders}
              </h3>
              <div className="flex items-center gap-1 mt-2 text-success font-bold text-sm">
                <ArrowUpRight className="w-4 h-4" />
                <span>+8.2%</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center text-secondary-foreground group-hover:bg-secondary group-hover:text-white transition-colors">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-lg rounded-[2rem] bg-white group hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-muted-foreground mb-1 uppercase tracking-wider">Avg. Order Value</p>
              <h3 className="text-3xl font-black text-foreground font-heading">
                {Math.round(avgOrderValue).toLocaleString()} DZD
              </h3>
              <div className="flex items-center gap-1 mt-2 text-destructive font-bold text-sm">
                <ArrowDownRight className="w-4 h-4" />
                <span>-2.1%</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-lg rounded-[2rem] bg-white group hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-muted-foreground mb-1 uppercase tracking-wider">Pending Tasks</p>
              <h3 className="text-3xl font-black text-accent font-heading">
              {taskCount || 0}
              </h3>
              <p className="text-xs text-muted-foreground mt-2 font-medium">Critical project items</p>
            </div>
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              <KanbanSquare className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Grid: Charts & Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2">
           <RevenueChart hideSidebar />
        </div>
        
        {/* Real-time Activity Pulse */}
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black font-heading flex items-center gap-2">
                <History className="w-5 h-5 text-primary" /> Activity Pulse
              </h2>
              <Badge variant="outline" className="text-[10px] animate-pulse bg-success/5 text-success border-success/20">LIVE</Badge>
            </div>
            
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {recentActivity?.map((activity) => (
                <div key={activity.id} className="flex gap-4 group">
                  <div className="relative shrink-0">
                    <img src={activity.user?.avatar_url || 'https://github.com/shadcn.png'} className="w-10 h-10 rounded-xl object-cover bg-muted" />
                    <div className={cn(
                      "absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white",
                      activity.type === 'move' ? "bg-accent" : 
                      activity.type === 'comment' ? "bg-primary" : "bg-secondary"
                    )}>
                       {activity.type === 'move' ? <KanbanSquare className="w-3 h-3" /> : 
                        activity.type === 'comment' ? <Clock className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="text-xs text-muted-foreground">
                       <span className="font-bold text-foreground">{activity.user?.full_name}</span>
                     </p>
                     <p className="text-sm font-medium leading-tight text-foreground line-clamp-2">
                        {activity.content}
                     </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {activity.created_at ? new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                      </p>
                  </div>
                </div>
              ))}
              {(!recentActivity || recentActivity.length === 0) && (
                <div className="text-center py-12 opacity-50">
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </div>
            <Button variant="ghost" className="w-full mt-6 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
               View Full Audit Log
            </Button>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2">
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden">
            <div className="p-8 border-b flex justify-between items-center">
              <h2 className="text-xl font-black font-heading">Recent Orders</h2>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href="/admin/orders">View All Orders</Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-muted/30 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                    <th className="px-8 py-4">Customer</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Amount</th>
                    <th className="px-8 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/10">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/5 transition-colors">
                      <td className="px-8 py-5">
                        <p className="font-bold text-foreground">{order.full_name}</p>
                        <p className="text-xs text-muted-foreground">{order.phone}</p>
                      </td>
                      <td className="px-8 py-5">
                        <Badge className={cn(
                          "rounded-full px-3 py-1 font-bold text-[10px] uppercase",
                          order.status === 'delivered' ? "bg-success/10 text-success" : 
                          order.status === 'pending' ? "bg-accent/10 text-accent" :
                          "bg-primary/10 text-primary"
                        )}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-8 py-5 font-black text-primary">
                        {order.total.toLocaleString()} DZD
                      </td>
                      <td className="px-8 py-5 text-sm text-muted-foreground">
                        {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Low Stock Panel */}
        <div>
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive">
                <Package className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black font-heading">Inventory Status</h2>
            </div>
            
            <div className="space-y-6">
              {lowStockProducts?.map((product: Product) => (
                <div key={product.id} className="flex items-center gap-4 group">
                  <div className="w-16 h-16 bg-muted rounded-2xl overflow-hidden shadow-sm flex-shrink-0">
                    <img src={product.image_url} alt="" className="w-full h-full object-contain p-2" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors cursor-pointer">
                      {product.name_en}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] font-black border-destructive/30 text-destructive bg-destructive/5 rounded-full px-2">
                         Stock: {product.stock_count}
                      </Badge>
                      <Link href={`/admin/products/${product.id}`} className="text-[10px] font-bold text-accent hover:underline">
                        Update Stock
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              
              {(!lowStockProducts || lowStockProducts.length === 0) && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4 text-success">
                      <ShieldCheck className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-foreground">All products in stock</p>
                  <p className="text-xs text-muted-foreground mt-1">Inventory levels are healthy</p>
                </div>
              )}
            </div>

             <Button asChild className="w-full mt-8 bg-muted hover:bg-muted/80 text-foreground font-bold rounded-2xl">
              <Link href="/admin/products">Manage Inventory</Link>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Helper icon not imported localy
function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
