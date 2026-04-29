import { createClientServer, withRetry } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { AdminProducts } from '@/components/admin/AdminProducts';
import { ErrorState } from '@/components/admin/ErrorState';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const supabase = await createClientServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Fetch products with retry logic
  const { data: products, error } = await withRetry<{ id: any }[]>(async () => 
    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
  );

  if (error) {
    console.error('Error fetching products:', error);
    return (
      <ErrorState 
        title="Products Unavailable" 
        message="We couldn't load the product catalog. This might be a temporary connection issue with Supabase."
        error={error}
      />
    );
  }

  return (
    <AdminProducts products={products || []} />
  );
}
