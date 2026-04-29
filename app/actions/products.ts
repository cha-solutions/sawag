'use server'

import { createClientServer, createAdminClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function upsertProduct(formData: any) {
  const supabase = await createClientServer()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // Use Admin Client for DB operations to bypass RLS
  const adminSupabase = await createAdminClient()

  const productData = {
    name_en: formData.title_en,
    name_fr: formData.title_fr || null,
    name_ar: formData.title_ar || null,
    description_en: formData.description_en || null,
    description_fr: formData.description_fr || null,
    description_ar: formData.description_ar || null,
    price_numeric: parseFloat(formData.price),
    // Assuming we just mirror it for now or format it
    price_display: `${formData.price} DZD`,
    stock_count: parseInt(formData.stock_quantity),
    image_url: formData.images?.[0] || '', // Take first image
    status: 'active',
    sku: formData.sku || `SKU-${Date.now()}` // Fallback SKU
  }

  let productId = formData.id

  if (productId === 'new') {
    // Insert new product
    const { data, error } = await adminSupabase
      .from('products')
      .insert(productData)
      .select()
      .single()
    
    if (error) throw new Error(error.message)
    productId = data.id
  } else {
    // Update existing product
    const { error } = await adminSupabase
      .from('products')
      .update(productData)
      .eq('id', productId)
    
    if (error) throw new Error(error.message)
  }

  // Handle Variants
  if (formData.variants && formData.variants.length > 0) {
      const variantsToUpsert = formData.variants.map((v: any) => ({
          id: v.id.startsWith('new-') ? undefined : v.id, // Remove temp IDs
          product_id: productId,
          name_en: v.name_en,
          name_fr: v.name_fr,
          name_ar: v.name_ar,
          price_modifier: parseFloat(v.price_modifier || 0),
          stock_count: parseInt(v.stock_quantity || 0),
          sku: v.sku || `VAR-${Date.now()}-${Math.floor(Math.random()*1000)}`
      }))

      const { error: variantError } = await adminSupabase
        .from('product_variants')
        .upsert(variantsToUpsert)
      
      if (variantError) throw new Error(variantError.message)
  }

  revalidatePath('/admin/products')
  revalidatePath('/products')
  revalidatePath(`/products/${productId}`) // In case it's an update

  return { success: true, productId }
}
