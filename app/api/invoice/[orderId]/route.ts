import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createClientServer } from '@/lib/supabase-server'
import { InvoicePDF } from '@/components/admin/InvoicePDF'
import React from 'react'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  try {
    const supabase = await createClientServer()

    // Auth check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch order with items and products
    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          product:product_id (*),
          variant:variant_id (*)
        )
      `)
      .eq('id', orderId)
      .single()

    if (error || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Generate PDF buffer — use JSX directly to satisfy react-pdf types
    const element = React.createElement(InvoicePDF, { order }) as any
    const pdfBuffer = await renderToBuffer(element)

    const filename = `invoice-${order.id.slice(0, 8).toUpperCase()}.pdf`

    // Convert Node Buffer to Uint8Array for the Web API Response
    const uint8 = new Uint8Array(pdfBuffer)

    return new NextResponse(uint8, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (err: any) {
    console.error('PDF generation error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
