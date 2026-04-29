import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import path from 'path'

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE env variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
})

const ALGERIAN_NAMES = [
  'Mohamed Amine', 'Yasmine Rahmani', 'Ahmed Benali', 'Lina Mansouri', 
  'Karim Belhadj', 'Meriem Haddad', 'Omar Farrah', 'Sara Bouaziz',
  'Hamza Kadi', 'Anis Meghari', 'Sonia Zidani', 'Riad Toumi'
]

const ALGERIAN_CITIES = [
  'Algiers', 'Oran', 'Constantine', 'Annaba', 'Blida', 'Batna', 
  'Sétif', 'Sidi Bel Abbès', 'Biskra', 'Tébessa', 'El Oued', 'Skikda'
]

const WILAYAS = [
  'Alger', 'Oran', 'Constantine', 'Annaba', 'Blida', 'Batna', 
  'Setif', 'Sidi Bel Abbes', 'Biskra', 'Tebessa', 'El Oued', 'Skikda'
]

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

async function seedOrders() {
  console.log('🚀 Starting order seeding...')

  // 1. Fetch some products and variants
  const { data: products, error: pError } = await supabase
    .from('products')
    .select('id, price_numeric, name_en, variants:product_variants(id, name_en, price_modifier)')
    .limit(10)

  if (pError || !products || products.length === 0) {
    console.error('Error fetching products for seeding:', pError)
    return
  }

  console.log(`📦 Found ${products.length} products to use for orders.`)

  for (let i = 0; i < 15; i++) {
    const name = ALGERIAN_NAMES[Math.floor(Math.random() * ALGERIAN_NAMES.length)]
    const city = ALGERIAN_CITIES[Math.floor(Math.random() * ALGERIAN_CITIES.length)]
    const wilaya = WILAYAS[Math.floor(Math.random() * WILAYAS.length)]
    const phone = `0${[5, 6, 7][Math.floor(Math.random() * 3)]}${Math.floor(Math.random() * 90000000 + 10000000)}`
    const address = `${Math.floor(Math.random() * 100) + 1} Rue de la Liberté, ${city}`
    
    const status = i < 5 ? 'pending' : STATUSES[Math.floor(Math.random() * STATUSES.length)]
    const createdAt = new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString()

    // Create Order
    const { data: order, error: oError } = await supabase
      .from('orders')
      .insert({
        full_name: name,
        phone,
        address,
        wilaya,
        status,
        total: 0, // Will calculate after items
        currency: 'DZD',
        payment_method: 'cod',
        created_at: createdAt
      })
      .select()
      .single()

    if (oError) {
      console.error('Error inserting order:', oError)
      continue
    }

    // Add 1-3 random items
    const itemCount = Math.floor(Math.random() * 3) + 1
    let orderTotal = 0

    for (let j = 0; j < itemCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)]
      const hasVariants = product.variants && (product.variants as any[]).length > 0
      const variant = hasVariants ? (product.variants as any[])[Math.floor(Math.random() * (product.variants as any[]).length)] : null
      
      const quantity = Math.floor(Math.random() * 2) + 1
      const unitPrice = product.price_numeric + (variant ? variant.price_modifier : 0)
      const subtotal = unitPrice * quantity
      orderTotal += subtotal

      const { error: itemError } = await supabase
        .from('order_items')
        .insert({
          order_id: order.id,
          product_id: product.id,
          variant_id: variant ? variant.id : null,
          quantity,
          unit_price: unitPrice,
          subtotal
        })

      if (itemError) console.error('Error inserting order item:', itemError)
    }

    // Update order total
    await supabase.from('orders').update({ total: orderTotal }).eq('id', order.id)
    console.log(`✅ Created order #${order.id.slice(0, 8)} for ${name} - Total: ${orderTotal} DZD`)
  }

  console.log('✨ Seeding complete!')
}

seedOrders()
