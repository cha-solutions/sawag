import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { calculateOrderDiscount } from '@/lib/offers';
import { createAdminClient, getServerRole } from '@/lib/supabase-server';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  try {
    const role = await getServerRole();

    // RBAC: Only admin and manager can see the full order list
    if (role !== 'admin' && role !== 'manager') {
      return NextResponse.json(
        { error: 'Unauthorized. Higher role required.' },
        { status: 403 }
      );
    }

    const supabaseAdmin = await createAdminClient();
    const { data: orders, error } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          product:products (*),
          variant:product_variants (*)
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(orders);
  } catch (error: any) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, phone, address, wilaya, items, offer_id } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // 1. Fetch offer and calculate total server-side for security
    let discount = 0;
    if (offer_id) {
      const { data: offerData } = await supabaseAdmin
        .from('offers')
        .select('*')
        .eq('id', offer_id)
        .eq('is_active', true)
        .single();
      
      if (offerData) {
        discount = calculateOrderDiscount(items, offerData);
      }
    }

    const calculatedTotal = items.reduce((sum: number, item: any) => {
      const unitPrice = item.product.price_numeric + (item.variant?.price_modifier || 0);
      return sum + (unitPrice * item.quantity);
    }, 0) - discount;

    // 3. Create the order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        full_name: fullName,
        phone,
        address,
        wilaya,
        total: Math.max(0, calculatedTotal),
        offer_id,
        status: 'pending'
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // 2. Prepare order items and stock updates
    const orderItems = items.map((item: any) => {
      const unitPrice = item.product.price_numeric + (item.variant?.price_modifier || 0);
      return {
        order_id: order.id,
        product_id: item.product.id,
        variant_id: item.variant?.id || null,
        quantity: item.quantity,
        unit_price: unitPrice,
        subtotal: unitPrice * item.quantity
      };
    });

    // 3. Insert order items
    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // 4. Decrement stock for each item (Advanced: handle variants)
    for (const item of items) {
      const { error: stockError } = await supabaseAdmin.rpc('decrement_stock_advanced', {
        p_id: item.product.id,
        v_id: item.variant?.id || null,
        decrement_by: item.quantity
      });
      
      if (stockError) {
        console.error(`Failed to decrement stock for ${item.product.id}/${item.variant?.id}:`, stockError);
      }
    }

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error: any) {
    console.error('Order creation error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}
