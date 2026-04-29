import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createClientServer } from '@/lib/supabase-server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClientServer()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { orderId, recipientEmail } = await req.json()
    if (!orderId || !recipientEmail) {
      return NextResponse.json({ error: 'orderId and recipientEmail are required' }, { status: 400 })
    }

    // Fetch order details
    const { data: order } = await supabase
      .from('orders')
      .select('*, order_items(*, product:product_id(name_en, price_display))')
      .eq('id', orderId)
      .single()

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    const orderRef = order.id.slice(0, 8).toUpperCase()
    const itemsHtml = (order.order_items || []).map((item: any) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #f1f5f9;">${item.product?.name_en || 'Product'}</td>
        <td style="padding:12px 0;border-bottom:1px solid #f1f5f9;text-align:center;">${item.quantity}</td>
        <td style="padding:12px 0;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:700;">${item.subtotal?.toLocaleString()} DZD</td>
      </tr>
    `).join('')

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:system-ui,-apple-system,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:white;border-radius:20px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,.1)">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:40px;text-align:center">
      <p style="font-size:28px;font-weight:900;color:white;margin:0;letter-spacing:2px">N'JUNIOR</p>
      <p style="color:#c4b5fd;font-size:13px;margin:6px 0 0">Your order is confirmed! 🎉</p>
    </div>

    <!-- Order Info -->
    <div style="padding:32px">
      <h2 style="font-size:20px;font-weight:800;color:#1e293b;margin:0 0 4px">Thank you, ${order.full_name}!</h2>
      <p style="color:#64748b;font-size:14px;margin:0 0 24px">Your order <strong style="color:#6366f1">#${orderRef}</strong> has been received.</p>

      <!-- Details Card -->
      <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px">
        <table style="width:100%;font-size:14px">
          <tr>
            <td style="color:#94a3b8;padding-bottom:8px">Status</td>
            <td style="text-align:right;font-weight:700;color:#6366f1;text-transform:capitalize;padding-bottom:8px">${order.status}</td>
          </tr>
          <tr>
            <td style="color:#94a3b8;padding-bottom:8px">Delivery Address</td>
            <td style="text-align:right;font-weight:600;color:#1e293b;padding-bottom:8px">${order.address}, ${order.wilaya || 'Algeria'}</td>
          </tr>
          <tr>
            <td style="color:#94a3b8">Payment Method</td>
            <td style="text-align:right;font-weight:600;color:#1e293b">${order.payment_method || 'Cash on Delivery'}</td>
          </tr>
        </table>
      </div>

      <!-- Items Table -->
      <h3 style="font-size:16px;font-weight:700;color:#1e293b;margin:0 0 12px">Order Items</h3>
      <table style="width:100%">
        <thead>
          <tr style="background:#f1f5f9">
            <th style="padding:10px;text-align:left;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.05em;border-radius:8px 0 0 8px">Product</th>
            <th style="padding:10px;text-align:center;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.05em">Qty</th>
            <th style="padding:10px;text-align:right;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.05em;border-radius:0 8px 8px 0">Total</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>

      <!-- Total -->
      <div style="background:#6366f1;border-radius:12px;padding:16px 20px;margin-top:20px;display:flex;justify-content:space-between;align-items:center">
        <span style="color:white;font-weight:700;font-size:16px">Grand Total</span>
        <span style="color:white;font-weight:900;font-size:20px">${order.total.toLocaleString()} DZD</span>
      </div>
    </div>

    <!-- Footer -->
    <div style="padding:24px;border-top:1px solid #f1f5f9;text-align:center">
      <p style="color:#94a3b8;font-size:12px;margin:0">Questions? Contact us at <a href="mailto:support@njunior.dz" style="color:#6366f1">support@njunior.dz</a></p>
      <p style="color:#cbd5e1;font-size:11px;margin:8px 0 0">N'Junior © ${new Date().getFullYear()} · Algeria</p>
    </div>
  </div>
</body>
</html>`

    const { data, error } = await resend.emails.send({
      from: 'N\'Junior <orders@njunior.dz>',
      to: [recipientEmail],
      subject: `✅ Order Confirmed — #${orderRef}`,
      html,
    })

    if (error) throw error

    return NextResponse.json({ success: true, emailId: data?.id })
  } catch (err: any) {
    console.error('Email send error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
