import { createClientServer } from '@/lib/supabase-server'
import { ProductForm } from '@/components/admin/ProductForm'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminProductEditorPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClientServer()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/admin/login')
  }

  let productData = null

  if (id !== 'new') {
    const { data: product, error } = await supabase
      .from('products')
      .select(`
        *,
        variants:product_variants(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) {
      console.error('Error fetching product:', error)
      return <div>Product not found</div>
    }
    
    productData = product
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold font-heading text-primary mb-8">
        {id === 'new' ? '✨ Create New Product' : '✏️ Edit Product'}
      </h1>
      
      <ProductForm initialData={productData} />
    </div>
  )
}
