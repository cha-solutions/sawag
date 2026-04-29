import { redirect } from 'next/navigation';
import { createClientServer } from '@/lib/supabase-server';
import { AdminOrderForm } from '@/components/admin/AdminOrderForm';

export const dynamic = 'force-dynamic';

export default async function NewOrderPage() {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Fetch products with their variants
  const { data: products, error } = await supabase
    .from('products')
    .select('*, product_variants(*)')
    .eq('status', 'active')
    .order('name_en', { ascending: true });

  if (error) {
    console.error('Error fetching products:', error);
    return <div>Error loading products</div>;
  }

  return (
    <div className="container mx-auto py-10">
      <AdminOrderForm products={products || []} />
    </div>
  );
}
