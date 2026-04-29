import { supabase } from "@/lib/supabase";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { Product } from "@/types";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';

async function getProduct(id: string): Promise<{ product: Product | null; variants: any[] }> {
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  
  if (productError || !product) {
    console.error('Error fetching product:', productError);
    return { product: null, variants: [] };
  }

  let variants = [];
  if (product.has_variants) {
    const { data: variantData, error: variantError } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', id);
    
    if (!variantError && variantData) {
      variants = variantData;
    }
  }
  
  return { product: product as Product, variants };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { product, variants } = await getProduct(id);
  
  if (!product) {
    return notFound();
  }
  
  return <ProductDetailClient product={product} initialVariants={variants} />;
}
