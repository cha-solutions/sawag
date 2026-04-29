import { supabase } from "@/lib/supabase";
import { ProductsClient } from "@/components/ProductsClient";
import { Product } from "@/types";

export const dynamic = 'force-dynamic';

async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('status', 'active');
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  
  return data as Product[];
}

export default async function ProductsPage() {
  const products = await getProducts();
  
  return <ProductsClient products={products} />;
}
