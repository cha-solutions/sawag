'use client'

import { useState, useEffect } from "react";
import { Product, ProductVariant } from "@/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Package, 
  Sparkles, 
  Droplets, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Layers
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import Link from "next/link";

interface ProductDetailsDrawerProps {
  productId: string | null;
  selectedVariantId?: string | null;
  isOpen: boolean;
  onClose: () => void;
  supabase: any; // Pass supabase client to avoid multiple instances issues
}

export const ProductDetailsDrawer = ({ 
  productId, 
  selectedVariantId: initialVariantId, 
  isOpen, 
  onClose,
  supabase
}: ProductDetailsDrawerProps) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const { language, t } = useLanguage();

  useEffect(() => {
    if (isOpen && productId) {
      fetchProductDetails();
      setActiveVariantId(initialVariantId || null);
    } else {
      setProduct(null);
      setVariants([]);
      setActiveVariantId(null);
    }
  }, [isOpen, productId, initialVariantId]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          variants:product_variants(*)
        `)
        .eq('id', productId)
        .single();

      if (error) throw error;
      setProduct(data);
      setVariants(data.variants || []);
    } catch (error) {
      console.error("Error fetching product details:", error);
    } finally {
      setLoading(false);
    }
  };

  const currentVariant = variants.find(v => v.id === activeVariantId);
  const name = product ? (product[`name_${language}` as keyof Product] as string || product.name_en) : '';
  const description = product ? (product[`description_${language}` as keyof Product] as string || product.description_en) : '';
  const features = product ? (product[`features_${language}` as keyof Product] as string[] || []) : [];

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="sm:max-w-xl md:max-w-2xl overflow-y-auto border-l shadow-2xl p-10 custom-scrollbar z-[60]">
        <SheetHeader className="mb-8">
          <SheetTitle className="flex items-center gap-2 text-2xl font-black font-heading lowercase">
              <Package className="h-6 w-6 text-primary" />
              {t('admin.productDetails') || 'Product Details'}
          </SheetTitle>
          <SheetDescription className="font-medium text-muted-foreground">
            {t('admin.viewingProductInfo') || 'Viewing detailed information about this item'}
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-64 bg-muted rounded-[2rem]" />
            <div className="h-8 bg-muted rounded-full w-3/4" />
            <div className="h-20 bg-muted rounded-[2rem]" />
          </div>
        ) : product ? (
          <div className="space-y-8">
            {/* Product Image */}
            <div className="relative group">
               <div className="aspect-video bg-muted/30 rounded-[2.5rem] overflow-hidden border border-muted/20 flex items-center justify-center p-8 shadow-inner">
                  <img 
                    src={product.image_url} 
                    alt={name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                  />
               </div>
               {product.category && (
                 <Badge className="absolute top-6 right-6 bg-white/80 backdrop-blur-md text-primary font-black shadow-xl border-none h-10 px-4 rounded-full uppercase text-xs">
                    {product.category}
                 </Badge>
               )}
            </div>

            {/* Core Info */}
            <div>
               <h2 className="text-3xl font-black mb-2">{name}</h2>
               <div className="flex items-center gap-4 mb-4">
                  <p className="text-2xl font-black text-primary">
                    {currentVariant 
                      ? (product.price_numeric + currentVariant.price_modifier).toLocaleString()
                      : product.price_numeric.toLocaleString()} DZD
                  </p>
                  <Badge variant="secondary" className="bg-success/10 text-success border-none font-bold px-3 py-1 rounded-full uppercase text-[10px]">
                    {product.stock_count > 0 ? t('admin.inStock') || 'In Stock' : t('admin.outOfStock') || 'Out of Stock'}
                  </Badge>
               </div>
               <p className="text-muted-foreground leading-relaxed font-medium">
                  {description}
               </p>
            </div>

            {/* Selected Variant Highlight */}
            {currentVariant && (
              <Card className="bg-primary/5 border-primary/20 p-6 rounded-[2rem] shadow-sm ring-2 ring-primary/10">
                 <div className="flex items-center gap-3 mb-2">
                    <Layers className="h-5 w-5 text-primary" />
                    <h3 className="font-black">Selected Variant</h3>
                 </div>
                 <div className="text-lg font-bold">{currentVariant[`name_${language}` as keyof ProductVariant] as string || currentVariant.name_en}</div>
                 <div className="text-sm text-muted-foreground mt-1 font-mono uppercase">SKU: {currentVariant.sku}</div>
              </Card>
            )}

            {/* Features */}
            {features.length > 0 && (
              <div className="space-y-4">
                 <h3 className="font-black text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Key Features
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-muted/20 rounded-2xl border border-muted/10 group hover:bg-white transition-colors">
                        <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />
                        <span className="text-sm font-bold opacity-80 group-hover:opacity-100">{feature}</span>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {/* Other Variants */}
            {variants.length > 0 && (
              <div className="space-y-4 pt-4 border-t">
                 <h3 className="font-black text-lg flex items-center gap-2">
                    <Info className="h-5 w-5 text-primary" />
                    Product Variations
                 </h3>
                 <div className="space-y-2">
                    {variants.map((v) => (
                      <div 
                        key={v.id} 
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${v.id === activeVariantId ? 'bg-primary/5 border-primary/30 shadow-sm ring-1 ring-primary/20' : 'border-muted/20 opacity-70 hover:opacity-100 hover:bg-muted/10'}`}
                        onClick={() => setActiveVariantId(v.id)}
                      >
                         <div>
                            <div className="font-bold text-sm">{v[`name_${language}` as keyof ProductVariant] as string || v.name_en}</div>
                            <div className="text-xs font-medium text-muted-foreground">{v.price_modifier === 0 ? 'Base Price' : `${v.price_modifier > 0 ? '+' : ''}${v.price_modifier} DZD`}</div>
                         </div>
                         <Badge variant={v.stock_count > 0 ? "outline" : "destructive"} className="font-bold text-[10px] lowercase">
                            {v.stock_count} units
                         </Badge>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            <div className="pt-6">
               <Button asChild className="w-full rounded-2xl h-14 font-black shadow-xl shadow-primary/20 gap-2">
                  <Link href={`/admin/products/${product.id}`}>
                    <Package className="w-5 h-5" />
                    Edit Full Product Details
                    <ArrowRight className="w-4 h-4 ml-auto" />
                  </Link>
               </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 opacity-50">
             <Package className="h-20 w-20 mx-auto mb-4 text-muted-foreground" />
             <p className="font-black text-xl">Product Missing</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
