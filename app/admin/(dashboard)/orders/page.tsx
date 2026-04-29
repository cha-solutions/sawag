import { createClientServer } from '@/lib/supabase-server';
import { AdminOrders } from '@/components/admin/AdminOrders';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const supabase = await createClientServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  return (
    <AdminOrders />
  );
}
