import { createClientServer, withRetry } from "@/lib/supabase-server";
import { HomeClient } from "@/components/HomeClient";
import { Product } from "@/types";

export const dynamic = 'force-dynamic';

async function getProducts() {
  const supabase = await createClientServer();
  
  const { data, error } = await withRetry<Product[]>(async () =>
    supabase
      .from('products')
      .select('*')
      .eq('status', 'active')
  );
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  
  return data || [];
}

export default async function Home() {
  const products = await getProducts();
  
  return <HomeClient initialProducts={products} />;
}
