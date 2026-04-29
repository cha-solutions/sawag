'use client'

import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { useLoading } from '@/contexts/LoadingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ArrowLeft, CheckCircle, ShoppingCart, Sparkles, Droplets, Check, ChevronsUpDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { trackPurchase } from '@/lib/tracking';
import { Product, ProductVariant } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WILAYAS } from '@/constants/wilayas';
import { Controller } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const orderSchema = z.object({
  fullName: z.string().min(1, 'form.required'),
  phone: z.string().min(1, 'form.required'),
  address: z.string().min(1, 'form.required'),
  wilaya: z.string().min(1, 'form.required'),
});

type OrderFormData = z.infer<typeof orderSchema>;

interface ProductDetailClientProps {
  product: Product;
  initialVariants?: ProductVariant[];
}

export const ProductDetailClient = ({ product, initialVariants = [] }: ProductDetailClientProps) => {
  const { t, language } = useLanguage();
  const { addToCart } = useCart();
  const { startLoading, stopLoading } = useLoading();
  const router = useRouter();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    initialVariants.length > 0 ? initialVariants[0] : null
  );
  const [openWilaya, setOpenWilaya] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar only after scrolling past the main hero image
      setShowStickyBar(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const { register, handleSubmit, control, formState: { errors }, reset } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  });

  const onSubmit = async (data: OrderFormData) => {
    startLoading();
    const currentPrice = selectedVariant 
      ? product.price_numeric + selectedVariant.price_modifier 
      : product.price_numeric;

    const orderPayload = {
      fullName: data.fullName,
      phone: data.phone,
      address: data.address,
      wilaya: data.wilaya,
      items: [{
        product: {
          id: product.id,
          name_en: product.name_en,
          name_fr: product.name_fr,
          name_ar: product.name_ar,
          price_display: selectedVariant 
            ? `${currentPrice} DZD` 
            : product.price_display,
          price_numeric: product.price_numeric
        },
        variant: selectedVariant,
        quantity: 1
      }],
      total: currentPrice
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save to database');
      }
      
      const { orderId } = await response.json();

      // Fallback/Dual-write to Google Sheets (for notifications)
      const googleOrderDetails = {
        fullName: data.fullName,
        phone: data.phone,
        address: `${data.wilaya} - ${data.address}`,
        products: `${product[`name_${language}` as keyof typeof product]} x1`,
        total: product.price_display,
        orderId: orderId
      };

      const googleSheetUrl = 'https://script.google.com/macros/s/AKfycbwnMJ3KpXqt5CJwV1z2mnWyoanVSfoSE6G28EmStY_QqwrTiYwufCFPS3SMKCryMOnclQ/exec';
      
      if (googleSheetUrl) {
        fetch(googleSheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(googleOrderDetails),
        }).catch(err => console.error('Google Sheets silent fail:', err));
      }

      toast.success(t('form.success'), {
        description: product[`name_${language}` as keyof typeof product] as string
      });

      reset();
      
      // Track Purchase
      trackPurchase(orderId, orderPayload.items, orderPayload.total);

      window.location.href = `/checkout/success?orderId=${orderId}`;

    } catch (error: any) {
      console.error('Order error:', error);
      toast.error(error.message || 'An error occurred. Please try again or contact support.');
    } finally {
      stopLoading();
    }
  };

  const features = product[`features_${language}` as keyof typeof product] as string[];
  const howToUse = product[`how_to_use_${language}` as keyof typeof product] as string[];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />

      {/* Product Detail */}
      <main className="container mx-auto px-4 py-12">
        <div className="flex items-center gap-2 mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            <span>{t('nav.products')}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image & Info */}
          <div className="space-y-6">
            <div className="aspect-square overflow-hidden rounded-2xl border-4 border-primary/20 shadow-xl">
              <img 
                src={product.image_url} 
                alt={product[`name_${language}` as keyof typeof product] as string}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div>
              <h1 className="text-4xl font-bold mb-2">{product[`name_${language}` as keyof typeof product] as string}</h1>
              <div className="flex items-center gap-4 mb-4">
                <p className="text-3xl font-bold text-primary">
                  {selectedVariant 
                    ? `${product.price_numeric + selectedVariant.price_modifier} DZD`
                    : product.price_display}
                </p>
                {/* Stock Badge */}
                {(() => {
                  const currentStock = selectedVariant ? selectedVariant.stock_count : product.stock_count;
                  if (currentStock === 0) {
                    return <span className="px-3 py-1 bg-destructive text-destructive-foreground text-sm font-semibold rounded-full">Out of Stock</span>;
                  } else if (currentStock <= 5) {
                    return <span className="px-3 py-1 bg-orange-500 text-white text-sm font-semibold rounded-full">Only {currentStock} left!</span>;
                  } else if (currentStock <= 15) {
                    return <span className="px-3 py-1 bg-yellow-500 text-white text-sm font-semibold rounded-full">{currentStock} in stock</span>;
                  } else {
                    return <span className="px-3 py-1 bg-green-500 text-white text-sm font-semibold rounded-full">In Stock ({currentStock})</span>;
                  }
                })()}
              </div>
              
              {initialVariants.length > 0 && (
                <div className="mb-6">
                  <Label className="text-lg mb-2 block">{t('detail.variants') || 'Choose Option'}</Label>
                  <div className="flex flex-wrap gap-2">
                    {initialVariants.map((variant) => {
                      const isOutOfStock = variant.stock_count === 0;
                      return (
                        <Button
                          key={variant.id}
                          variant={selectedVariant?.id === variant.id ? "default" : "outline"}
                          className="rounded-full relative"
                          onClick={() => !isOutOfStock && setSelectedVariant(variant)}
                          disabled={isOutOfStock}
                        >
                          {variant[`name_${language}` as keyof typeof variant] as string}
                          {variant.price_modifier !== 0 && (
                            <span className="ml-1 text-xs opacity-70">
                              ({variant.price_modifier > 0 ? '+' : ''}{variant.price_modifier} DZD)
                            </span>
                          )}
                          {isOutOfStock && (
                            <span className="absolute -top-1 -right-1 bg-destructive text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">✕</span>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-lg text-muted-foreground mb-6">{product[`description_${language}` as keyof typeof product] as string}</p>
              
              <Button 
                size="lg" 
                className="w-full mb-6 py-6 text-xl rounded-full"
                disabled={(selectedVariant ? selectedVariant.stock_count : product.stock_count) === 0}
                onClick={() => {
                  addToCart(product, selectedVariant || undefined);
                  toast.success(t('cart.addToCart'), {
                    description: `${product[`name_${language}` as keyof typeof product]} ${selectedVariant ? `(${selectedVariant[`name_${language}` as keyof typeof selectedVariant]})` : ''}`,
                  });
                }}
              >
                {(selectedVariant ? selectedVariant.stock_count : product.stock_count) === 0 
                  ? (t('detail.outOfStock') || 'Out of Stock')
                  : (
                    <>
                      <ShoppingCart className="h-6 w-6 mr-2" />
                      {t('cart.addToCart')}
                    </>
                  )
                }
              </Button>
              
              {/* Features */}
              <Card className="mb-6 border-2 border-primary/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    {t('detail.features')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {Array.isArray(features) && features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                        <span className="text-lg">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* How to Use */}
              <Card className="border-2 border-primary/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-secondary" />
                    {t('detail.howToUse')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-3">
                    {Array.isArray(howToUse) && howToUse.map((step, index) => (
                      <li key={index} className="flex gap-3 text-muted-foreground text-lg">
                        <span className="font-bold text-primary">{index + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Order Form */}
          <div className="lg:sticky lg:top-24 h-fit">
            <Card className="shadow-2xl border-4 border-primary/20">
              <CardHeader className="bg-primary/5">
                <CardTitle className="text-2xl">{t('detail.orderForm')}</CardTitle>
                <CardDescription className="text-lg font-medium">
                  {t('products.orderNow')} - {product[`name_${language}` as keyof typeof product] as string}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-lg">{t('form.fullName')}</Label>
                    <Input 
                      id="fullName" 
                      {...register('fullName')}
                      placeholder={t('form.fullName')}
                      className="text-lg py-6"
                    />
                    {errors.fullName && (
                      <p className="text-sm text-destructive">{t(errors.fullName.message || 'form.required')}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="wilaya" className="text-lg">{t('form.wilaya') || 'Wilaya'}</Label>
                    <Controller
                      name="wilaya"
                      control={control}
                      render={({ field }) => (
                        <Popover open={openWilaya} onOpenChange={setOpenWilaya}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openWilaya}
                              className={cn(
                                "w-full justify-between text-lg py-6",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? WILAYAS.find((wilaya) => wilaya === field.value)
                                : t('form.wilaya') || "Select Wilaya"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
                            <Command>
                              <CommandInput placeholder="Search wilaya..." />
                              <CommandList>
                                <CommandEmpty>No wilaya found.</CommandEmpty>
                                <CommandGroup className="max-h-[300px] overflow-auto">
                                  {WILAYAS.map((wilaya) => (
                                    <CommandItem
                                      value={wilaya}
                                      key={wilaya}
                                      onSelect={() => {
                                        field.onChange(wilaya)
                                        setOpenWilaya(false)
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          wilaya === field.value
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      {wilaya}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      )}
                    />
                    {errors.wilaya && (
                      <p className="text-sm text-destructive">{t(errors.wilaya.message || 'form.required')}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-lg">{t('form.phone')}</Label>
                    <Input 
                      id="phone" 
                      {...register('phone')}
                      placeholder={t('form.phone')}
                      type="tel"
                      className="text-lg py-6"
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive">{t(errors.phone.message || 'form.required')}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-lg">{t('form.address')}</Label>
                    <Textarea 
                      id="address" 
                      {...register('address')}
                      placeholder={t('form.address')}
                      rows={4}
                      className="text-lg"
                    />
                    {errors.address && (
                      <p className="text-sm text-destructive">{t(errors.address.message || 'form.required')}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full text-xl py-8 rounded-full shadow-lg" size="lg">
                    {t('form.submit')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />

      {/* Sticky Mobile Buy Bar */}
      <div className={cn(
        "fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t p-4 md:hidden transform transition-transform duration-300 z-50 flex items-center justify-between shadow-[0_-5px_20px_rgba(0,0,0,0.1)]",
        showStickyBar ? "translate-y-0" : "translate-y-full"
      )}>
        <div>
          <p className="text-sm text-muted-foreground">{product[`name_${language}` as keyof typeof product] as string}</p>
          <p className="text-xl font-bold text-primary">
             {selectedVariant 
                ? `${product.price_numeric + selectedVariant.price_modifier} DZD`
                : product.price_display}
          </p>
        </div>
        <Button 
          size="lg" 
          className="rounded-full shadow-lg font-bold"
          disabled={(selectedVariant ? selectedVariant.stock_count : product.stock_count) === 0}
          onClick={() => {
            addToCart(product, selectedVariant || undefined);
            toast.success(t('cart.addToCart'), {
              description: "Added to cart successfully!"
            });
          }}
        >
          <ShoppingCart className="h-5 w-5 mr-2" />
          {t('cart.addToCart')}
        </Button>
      </div>
    </div>
  );
};
