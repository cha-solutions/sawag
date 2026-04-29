'use client'

import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Product } from '@/types';

interface ProductsClientProps {
  products: Product[];
}

export const ProductsClient = ({ products }: ProductsClientProps) => {
  const { t, language } = useLanguage();
  const { addToCart } = useCart();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />

      {/* Products Grid */}
      <main className="container mx-auto px-4 py-12">
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent pb-2">
          {t('products.title')}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <Card key={product.id} className="group overflow-hidden rounded-3xl border-none shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-card">
              <div className="aspect-[4/3] overflow-hidden bg-secondary/30 relative p-4">
                <div className="absolute top-4 right-4 z-10">
                   <span className="bg-white/90 backdrop-blur text-primary font-bold px-3 py-1 rounded-full text-sm shadow-sm">
                     Hot 🔥
                   </span>
                </div>
                <img 
                  src={product.image_url} 
                  alt={product[`name_${language}` as keyof typeof product] as string}
                  className="w-full h-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-heading font-bold text-foreground leading-tight">
                    {product[`name_${language}` as keyof typeof product] as string}
                  </h3>
                  <span className="text-xl font-bold text-primary whitespace-nowrap">
                    {product.price_display}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                  {product[`description_${language}` as keyof typeof product] as string}
                </p>
                <div className="flex gap-3 mt-auto">
                    <Button 
                      onClick={() => addToCart(product)} 
                      className="flex-1 rounded-full bg-primary hover:bg-primary/90 text-white font-bold shadow-md hover:shadow-lg transition-all"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {t('cart.addToCart')}
                    </Button>
                    <Button 
                      asChild 
                      variant="secondary" 
                      className="rounded-full w-12 h-10 p-0"
                    >
                      <Link href={`/product/${product.id}`}>👉</Link>
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};
