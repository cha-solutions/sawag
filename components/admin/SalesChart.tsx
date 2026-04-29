'use client'

import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Card } from '@/components/ui/card';
import { Order } from '@/types';

interface SalesChartProps {
  orders: Order[];
}

export const SalesChart = ({ orders }: SalesChartProps) => {
  // Process orders into daily data for the last 7 days
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const data = last7Days.map(date => {
    const dailyOrders = orders.filter(o => o.created_at.startsWith(date));
    const revenue = dailyOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    return {
      date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      revenue,
      count: dailyOrders.length
    };
  });

  return (
    <Card className="p-8 rounded-[2.5rem] border-none shadow-xl bg-white h-[400px]">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-black font-heading">Weekly Revenue</h2>
        <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">
           Last 7 Days
        </div>
      </div>
      
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C17A5C" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#C17A5C" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
              tickFormatter={(value) => `${value / 1000}k`}
              width={40}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '1rem', 
                border: 'none', 
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                padding: '1rem',
                fontFamily: 'inherit',
                fontWeight: 'bold'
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
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
