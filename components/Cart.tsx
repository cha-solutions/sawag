'use client'

import { useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackInitiateCheckout, trackPurchase } from '@/lib/tracking';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ShoppingCart, Trash2, Minus, Plus, Check, ChevronsUpDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { WILAYAS } from '@/constants/wilayas';
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from 'react';

const orderSchema = z.object({
  fullName: z.string().min(1, 'form.required'),
  phone: z.string().min(1, 'form.required'),
  address: z.string().min(1, 'form.required'),
  wilaya: z.string().min(1, 'form.required'),
});

type OrderFormData = z.infer<typeof orderSchema>;

export const Cart = () => {
  const { items, removeFromCart, updateQuantity, getTotalItems, getTotalPrice, clearCart } = useCart();
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [openWilaya, setOpenWilaya] = useState(false);
  
  // Phase 1.4: Keeping Google Sheets for now as requested
  const googleSheetUrl = 'https://script.google.com/macros/s/AKfycbwnMJ3KpXqt5CJwV1z2mnWyoanVSfoSE6G28EmStY_QqwrTiYwufCFPS3SMKCryMOnclQ/exec';

  const { register, handleSubmit, control, formState: { errors }, reset } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  });

  const onSubmit = async (data: OrderFormData) => {
    // 1. Prepare data for Supabase API
    const orderPayload = {
      fullName: data.fullName,
      phone: data.phone,
      address: data.address,
      wilaya: data.wilaya,
      items: items.map(item => ({
        product: {
          id: item.product.id,
          name_en: item.product.name_en,
          name_fr: item.product.name_fr,
          name_ar: item.product.name_ar,
          price_display: item.product.price_display,
          price_numeric: item.product.price_numeric
        },
        variant: item.variant ? {
          id: item.variant.id,
          price_modifier: item.variant.price_modifier
        } : null,
        quantity: item.quantity
      })),
      total: parseFloat(getTotalPrice().toString())
    };

    try {
      // 2. Submit to local API (Supabase)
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

      // 3. Fallback/Dual-write to Google Sheets (for notifications)
      const productsText = items
        .map(item => `${item.product[`name_${language}` as keyof typeof item.product]} x${item.quantity} (${item.product.price_display})`)
        .join(', ');

      const googleOrderDetails = {
        fullName: data.fullName,
        phone: data.phone,
        address: `${data.wilaya} - ${data.address}`,
        products: productsText,
        total: `${getTotalPrice()} DZD`,
        orderId: orderId // Include the DB ID for tracking
      };

      if (googleSheetUrl) {
        fetch(googleSheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(googleOrderDetails),
        }).catch(err => console.error('Google Sheets silent fail:', err));
      }

      toast.success(t('form.success'), {
        description: t('cart.checkout')
      });

      clearCart();
      reset();
      setIsOpen(false);
      
      // 4. Track Purchase
      trackPurchase(orderId, orderPayload.items, orderPayload.total);

      // 5. Redirect to success page
      window.location.href = `/checkout/success?orderId=${orderId}`;

    } catch (error: any) {
      console.error('Order error:', error);
      toast.error(error.message || 'An error occurred. Please try again or contact support.');
    }
  };

  const handleOpenCart = () => {
    if (items.length > 0) {
      trackInitiateCheckout(items, getTotalPrice());
    }
    setIsOpen(true);
  };

  const totalItems = getTotalItems();

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <motion.button
          whileTap={{ scale: 0.9 }}
          className="relative rounded-full border-2 border-primary/20 hover:border-primary/50 transition-all p-2 bg-background flex items-center justify-center hover:bg-secondary group"
          onClick={handleOpenCart}
        >
          <ShoppingCart className="h-5 w-5 text-foreground group-hover:text-primary transition-colors" />
          <AnimatePresence>
            {totalItems > 0 && (
              <motion.div
                key="cart-badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-2 -right-2"
              >
                <Badge className="h-6 w-6 rounded-full p-0 flex items-center justify-center bg-primary text-white border-2 border-background shadow-lg">
                   <motion.span
                     key={totalItems}
                     initial={{ y: -10, opacity: 0 }}
                     animate={{ y: 0, opacity: 1 }}
                     className="text-xs font-bold"
                   >
                     {totalItems}
                   </motion.span>
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-2xl">{t('cart.title')}</SheetTitle>
        </SheetHeader>

        <div className="mt-8 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{t('cart.empty')}</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.product.id}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <img 
                          src={item.product.image_url} 
                          alt={item.product[`name_${language}` as keyof typeof item.product] as string}
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.product[`name_${language}` as keyof typeof item.product] as string}</h3>
                          {item.variant && (
                            <p className="text-xs text-muted-foreground">
                              {item.variant[`name_${language}` as keyof typeof item.variant] as string}
                            </p>
                          )}
                          <p className="text-sm text-primary font-semibold">
                            {item.product.price_numeric + (item.variant?.price_modifier || 0)} DZD
                          </p>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.variant?.id)}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.variant?.id)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 ml-auto text-destructive"
                              onClick={() => removeFromCart(item.product.id, item.variant?.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>{t('cart.total')}:</span>
                    <span className="text-primary">{getTotalPrice()} DZD</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t('detail.orderForm')}</CardTitle>
                  <CardDescription>{t('cart.checkout')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">{t('form.fullName')}</Label>
                      <Input 
                        id="fullName" 
                        {...register('fullName')}
                        placeholder={t('form.fullName')}
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive">{t(errors.fullName.message || 'form.required')}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wilaya">{t('form.wilaya') || 'Wilaya'}</Label>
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
                                  "w-full justify-between",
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
                                  <CommandGroup className="max-h-[200px] overflow-auto">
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
                      <Label htmlFor="phone">{t('form.phone')}</Label>
                      <Input 
                        id="phone" 
                        {...register('phone')}
                        placeholder={t('form.phone')}
                        type="tel"
                      />
                      {errors.phone && (
                        <p className="text-sm text-destructive">{t(errors.phone.message || 'form.required')}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">{t('form.address')}</Label>
                      <Textarea 
                        id="address" 
                        {...register('address')}
                        placeholder={t('form.address')}
                        rows={3}
                      />
                      {errors.address && (
                        <p className="text-sm text-destructive">{t(errors.address.message || 'form.required')}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full" size="lg">
                      {t('form.submit')}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
