import { createClientServer } from '@/lib/supabase-server';
import { ProductsClient } from '@/components/ProductsClient';
import { Product } from '@/types';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SearchX } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q || '';
  const supabase = await createClientServer();

  let products: Product[] = [];

  if (query) {
    // Search in name and description for all supported languages
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'active')
      .or(`name_en.ilike.%${query}%,name_fr.ilike.%${query}%,name_ar.ilike.%${query}%,description_en.ilike.%${query}%,description_fr.ilike.%${query}%,description_ar.ilike.%${query}%`);

    if (error) {
      console.error('Error searching products:', error);
    } else {
      products = data as Product[];
    }
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-32 text-center">
          <div className="w-24 h-24 bg-secondary/30 rounded-full flex items-center justify-center mx-auto mb-8 text-muted-foreground">
            <SearchX className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-black mb-4 font-heading">No results found</h1>
          <p className="text-xl text-muted-foreground mb-12 max-w-md mx-auto">
            We couldn't find anything matching "{query}". Try different keywords or browse our full collection.
          </p>
          <Button asChild size="lg" className="rounded-full px-12 py-8 text-xl font-bold bg-primary hover:bg-primary/90 shadow-xl">
            <Link href="/products">Browse All Products 🚀</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  // Reuse ProductsClient for matching products
  return (
    <div className="min-h-screen bg-background">
       <ProductsClient products={products} />
    </div>
  );
}
