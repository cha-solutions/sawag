'use client'

import { useEffect, useState } from 'react'
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalyticsData {
  summary: {
    totalRevenue: number
    totalOrders: number
    averageOrderValue: number
  }
  data: {
    date: string
    label: string
    revenue: number
    orders: number
  }[]
}

export const RevenueChart = ({ hideSidebar = false }: { hideSidebar?: boolean }) => {
  const [range, setRange] = useState(7)
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true)
        const res = await fetch(`/api/analytics/revenue?days=${range}`)
        const json = await res.json()
        setData(json)
      } catch (err) {
        console.error('Failed to fetch analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [range])

  if (loading && !data) {
    return (
      <Card className="p-8 rounded-[2.5rem] border-none shadow-xl bg-white h-[400px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </Card>
    )
  }

  return (
    <div className={cn("grid gap-6", hideSidebar ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-4")}>
      {/* KPI Sidebar */}
      {!hideSidebar && (
        <div className="lg:col-span-1 space-y-4">
          {[
            { label: 'Revenue', value: `${data?.summary.totalRevenue.toLocaleString()} DZD`, icon: <DollarSign className="w-4 h-4" />, color: 'bg-primary/10 text-primary' },
            { label: 'Orders', value: data?.summary.totalOrders, icon: <Activity className="w-4 h-4" />, color: 'bg-accent/10 text-accent' },
            { label: 'Avg Value', value: `${data?.summary.averageOrderValue.toFixed(0)} DZD`, icon: <TrendingUp className="w-4 h-4" />, color: 'bg-green-100 text-green-700' },
          ].map((kpi, i) => (
            <Card key={i} className="p-4 rounded-2xl border-none shadow-lg bg-white/50 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className={cn("p-2 rounded-xl", kpi.color)}>
                  {kpi.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{kpi.label}</span>
              </div>
              <p className="text-xl font-black text-slate-900">{kpi.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Main Chart */}
      <Card className={cn("p-8 rounded-[2.5rem] border-none shadow-xl bg-white h-[400px] relative overflow-hidden", !hideSidebar && "lg:col-span-3")}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 z-10 relative">
          <div>
            <h2 className="text-xl font-black font-heading">Performance Pulse</h2>
            <p className="text-xs text-muted-foreground font-medium">Tracking store revenue and growth trends</p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
             {[7, 30, 90].map(d => (
               <Button 
                key={d}
                variant="ghost" 
                size="sm" 
                onClick={() => setRange(d)}
                className={cn(
                  "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  range === d ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:bg-white/50"
                )}
               >
                 {d} Days
               </Button>
             ))}
          </div>
        </div>
        
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.data}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C17A5C" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#C17A5C" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="label" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
                width={40}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '1.5rem', 
                  border: 'none', 
                  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
                  padding: '1.25rem',
                  fontFamily: 'inherit',
                  fontWeight: '900'
                }} 
                cursor={{ stroke: '#C17A5C', strokeWidth: 2, strokeDasharray: '5 5' }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#C17A5C" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorRev)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
