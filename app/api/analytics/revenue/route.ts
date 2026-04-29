import { NextRequest, NextResponse } from 'next/server'
import { createClientServer } from '@/lib/supabase-server'
import { startOfDay, subDays, format, eachDayOfInterval } from 'date-fns'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClientServer()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const days = parseInt(searchParams.get('days') || '7')
    
    const startDate = startOfDay(subDays(new Date(), days - 1))
    
    // Fetch orders within range
    const { data: rawOrders, error } = await supabase
      .from('orders')
      .select('total, created_at, status')
      .gte('created_at', startDate.toISOString())
      .neq('status', 'cancelled')

    if (error) throw error

    const orders: Array<{ total: number; created_at: string; status: string }> = rawOrders || []

    // Generate all dates in interval to ensure no gaps
    const allDates = eachDayOfInterval({
      start: startDate,
      end: new Date()
    })

    const analytics = allDates.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd')
      const dayOrders = orders.filter(o => o.created_at.startsWith(dateStr))
      
      return {
        date: dateStr,
        label: format(date, 'MMM dd'),
        revenue: dayOrders.reduce((sum, o) => sum + (o.total || 0), 0),
        orders: dayOrders.length
      }
    })

    return NextResponse.json({
      summary: {
        totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
        totalOrders: orders.length,
        averageOrderValue: orders.length > 0 ? orders.reduce((sum, o) => sum + (o.total || 0), 0) / orders.length : 0
      },
      data: analytics
    })
  } catch (err: any) {
    console.error('Analytics error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
