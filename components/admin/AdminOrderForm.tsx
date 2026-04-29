'use client'

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  ShoppingCart, 
  Trash2, 
  Minus, 
  Plus, 
  Check, 
  ChevronsUpDown,
  Search,
  Package,
  User,
  MapPin,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Command, 
  CommandEmpty, 
  CommandGroup, 
  CommandInput, 
  CommandItem, 
  CommandList 
} from "@/components/ui/command";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { WILAYAS } from '@/constants/wilayas';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Product, ProductVariant } from '@/types';
import { Badge } from '@/components/ui/badge';

interface AdminOrderFormProps {
  products: (Product & { product_variants?: ProductVariant[] })[];
}

export const AdminOrderForm = ({ products }: AdminOrderFormProps) => {
  const { t, language } = useLanguage();
  const router = useRouter();
  
  // Step State
  const [step, setStep] = useState(1);
  
  // Form State
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    wilaya: '',
    address: ''
  });
  
  const [orderItems, setOrderItems] = useState<{
    product: Product;
    variant?: ProductVariant;
    quantity: number;
    id: string; // Unique ID for the list item (product_id + variant_id)
  }[]>([]);
  
  // Search/Dropdown State
  const [openProductSearch, setOpenProductSearch] = useState(false);
  const [openWilaya, setOpenWilaya] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Derived Values
  const total = useMemo(() => {
    return orderItems.reduce((acc, item) => {
      const price = item.product.price_numeric + (item.variant?.price_modifier || 0);
      return acc + (price * item.quantity);
    }, 0);
  }, [orderItems]);

  const filteredProducts = useMemo(() => {
    return products; // Command component handles internal filtering
  }, [products]);

  // Handlers
  const handleAddItem = (product: Product, variant?: ProductVariant) => {
    const id = `${product.id}-${variant?.id || 'base'}`;
    const existingIndex = orderItems.findIndex(item => item.id === id);
    
    if (existingIndex > -1) {
      const newItems = [...orderItems];
      newItems[existingIndex].quantity += 1;
      setOrderItems(newItems);
    } else {
      setOrderItems([...orderItems, { product, variant, quantity: 1, id }]);
    }
    toast.success(`${product.name_en} added to order`);
  };

  const removeItem = (id: string) => {
    setOrderItems(orderItems.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    const newItems = orderItems.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });
    setOrderItems(newItems);
  };

  const handleSubmit = async () => {
    if (!customer.fullName || !customer.phone || !customer.wilaya || orderItems.length === 0) {
      toast.error("Please fill all required fields and add at least one item.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        fullName: customer.fullName,
        phone: customer.phone,
        address: customer.address,
        wilaya: customer.wilaya,
        items: orderItems.map(item => ({
          product: {
            id: item.product.id,
            name_en: item.product.name_en,
            name_fr: item.product.name_fr,
            name_ar: item.product.name_ar,
            price_numeric: item.product.price_numeric
          },
          variant: item.variant ? {
            id: item.variant.id,
            price_modifier: item.variant.price_modifier
          } : null,
          quantity: item.quantity
        }))
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to create order');
      
      const data = await response.json();
      toast.success("Order created successfully!");
      router.push('/admin/orders');
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Unified Header Card */}
      <Card className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-none shadow-xl bg-white rounded-[2rem]">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-muted/50">
            <Link href="/admin/orders">
              <ArrowLeft className="w-5 h-5 text-primary" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-black font-heading tracking-tight text-foreground">
              Create New Order
            </h1>
            <p className="text-muted-foreground mt-1">Manual order entry system</p>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0 p-2 bg-muted/5 rounded-2xl border border-muted/10">
          <Badge variant={step === 1 ? "default" : "secondary"} className={cn("rounded-full px-4 py-1.5 font-bold transition-all", step === 1 && "bg-primary shadow-lg shadow-primary/20", step !== 1 && "opacity-50")}>1. Customer</Badge>
          <ChevronRight className="w-4 h-4 text-muted-foreground/30" />
          <Badge variant={step === 2 ? "default" : "secondary"} className={cn("rounded-full px-4 py-1.5 font-bold transition-all", step === 2 && "bg-primary shadow-lg shadow-primary/20", step !== 2 && "opacity-50")}>2. Products</Badge>
          <ChevronRight className="w-4 h-4 text-muted-foreground/30" />
          <Badge variant={step === 3 ? "default" : "secondary"} className={cn("rounded-full px-4 py-1.5 font-bold transition-all", step === 3 && "bg-primary shadow-lg shadow-primary/20", step !== 3 && "opacity-50")}>3. Review</Badge>
        </div>
      </Card>

      {/* Step 1: Customer Details */}
      {step === 1 && (
        <Card className="rounded-[2rem] border-none shadow-xl bg-white overflow-hidden">
          <CardHeader className="p-8 border-b bg-muted/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <User className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold">Customer Information</CardTitle>
                <CardDescription>Enter the customer's contact and delivery details</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="font-bold text-sm">Full Name <span className="text-destructive">*</span></Label>
                <Input 
                  id="fullName" 
                  value={customer.fullName}
                  onChange={(e) => setCustomer({...customer, fullName: e.target.value})}
                  placeholder="e.g. Jean Dupont"
                  className="rounded-xl h-12 border-muted/20 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-bold text-sm">Phone Number <span className="text-destructive">*</span></Label>
                <Input 
                  id="phone" 
                  value={customer.phone}
                  onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                  placeholder="e.g. 0550 12 34 56"
                  className="rounded-xl h-12 border-muted/20 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-sm">Wilaya <span className="text-destructive">*</span></Label>
                <Popover open={openWilaya} onOpenChange={setOpenWilaya}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between rounded-xl h-12 border-muted/20 font-normal",
                        !customer.wilaya && "text-muted-foreground"
                      )}
                    >
                      {customer.wilaya || "Select Wilaya"}
                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                    <Command>
                      <CommandInput placeholder="Search wilaya..." />
                      <CommandList>
                        <CommandEmpty>No wilaya found.</CommandEmpty>
                        <CommandGroup className="max-h-[200px] overflow-auto">
                          {WILAYAS.map((wilaya) => (
                            <CommandItem
                              key={wilaya}
                              onSelect={() => {
                                setCustomer({...customer, wilaya})
                                setOpenWilaya(false)
                              }}
                            >
                              {wilaya}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address" className="font-bold text-sm">Full Address</Label>
              <Textarea 
                id="address" 
                value={customer.address}
                onChange={(e) => setCustomer({...customer, address: e.target.value})}
                placeholder="Include street, building, and apartment number..."
                className="rounded-xl border-muted/20 focus:ring-primary"
                rows={3}
              />
            </div>
            <div className="pt-4 flex justify-end">
              <Button 
                onClick={() => setStep(2)} 
                disabled={!customer.fullName || !customer.phone || !customer.wilaya}
                className="rounded-xl h-12 px-8 gap-2 group transition-all"
              >
                Next: Select Products
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Product Selection */}
      {step === 2 && ( step === 2 && (
        <div className="space-y-6">
          <Card className="rounded-[2rem] border-none shadow-xl bg-white overflow-hidden">
            <CardHeader className="p-8 border-b bg-muted/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold">Add Products</CardTitle>
                  <CardDescription>Search and add products to this order</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {/* Autocomplete Product Selection */}
              <div className="space-y-4">
                <Label className="font-black text-sm text-muted-foreground uppercase tracking-widest pl-2">Search & Select Products</Label>
                <Popover open={openProductSearch} onOpenChange={setOpenProductSearch}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openProductSearch}
                      className="w-full justify-between rounded-2xl h-16 border-muted/20 hover:border-primary/50 bg-white font-bold text-md px-6 shadow-sm group"
                    >
                      <div className="flex items-center gap-3">
                        <Search className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="text-muted-foreground italic font-normal">Select a product to add...</span>
                      </div>
                      <ChevronsUpDown className="ml-2 h-5 w-5 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-2xl overflow-hidden shadow-2xl border-muted/10">
                    <Command className="rounded-none">
                      <CommandInput placeholder="Search by name..." className="h-14 font-medium" />
                      <CommandList className="max-h-[350px]">
                        <CommandEmpty>No products found.</CommandEmpty>
                        <CommandGroup heading="Available Inventory">
                          {products.map((product) => (
                            <div key={product.id} className="p-1">
                              {/* If has variants, show them as sub-items or inside the group */}
                              {product.has_variants && product.product_variants && product.product_variants.length > 0 ? (
                                <div className="space-y-1">
                                  <div className="px-3 py-2 text-[10px] font-black uppercase text-muted-foreground/50 tracking-widest">{product.name_en} Variants</div>
                                  {product.product_variants.map(v => (
                                    <CommandItem
                                      key={v.id}
                                      onSelect={() => {
                                        handleAddItem(product, v);
                                        setOpenProductSearch(false);
                                      }}
                                      className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer hover:bg-primary/5 group"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                                          <img src={product.image_url} alt={product.name_en} className="w-full h-full object-cover p-1" />
                                        </div>
                                        <div className="text-sm font-bold">{product.name_en} - {v.name_en}</div>
                                      </div>
                                      <div className="text-xs font-black text-primary bg-primary/10 px-2 py-1 rounded-md">{product.price_numeric + (v.price_modifier || 0)} DZD</div>
                                    </CommandItem>
                                  ))}
                                </div>
                              ) : (
                                <CommandItem
                                  onSelect={() => {
                                    handleAddItem(product);
                                    setOpenProductSearch(false);
                                  }}
                                  className="flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer hover:bg-primary/5 group"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                                      <img src={product.image_url} alt={product.name_en} className="w-full h-full object-cover p-1" />
                                    </div>
                                    <div className="text-sm font-bold">{product.name_en}</div>
                                  </div>
                                  <div className="text-xs font-black text-primary bg-primary/10 px-2 py-1 rounded-md">{product.price_numeric} DZD</div>
                                </CommandItem>
                              )}
                            </div>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Order Items Table */}
              <div className="space-y-4 pt-4">
                <h3 className="text-sm font-black text-muted-foreground uppercase tracking-wider px-2 flex items-center justify-between">
                  Current Order Items
                  <Badge variant="secondary" className="rounded-full bg-primary/10 text-primary border-none">{orderItems.length} Items</Badge>
                </h3>
                {orderItems.length === 0 ? (
                  <div className="h-32 rounded-2xl border border-dashed border-muted/30 flex items-center justify-center text-muted-foreground">
                    <p className="text-sm flex items-center gap-2 italic">
                      <ShoppingCart className="w-4 h-4 opacity-30" />
                      Add products to see them here
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-muted/10 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead className="font-black">Item</TableHead>
                          <TableHead className="font-black text-center">Qty</TableHead>
                          <TableHead className="font-black text-right">Price</TableHead>
                          <TableHead className="font-black text-right"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orderItems.map(item => (
                          <TableRow key={item.id} className="hover:bg-muted/5 border-b last:border-0">
                            <TableCell className="py-4">
                              <div className="font-bold text-sm line-clamp-1">{item.product.name_en}</div>
                              {item.variant && <div className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{item.variant.name_en}</div>}
                            </TableCell>
                            <TableCell className="py-4">
                              <div className="flex items-center justify-center gap-2">
                                <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-muted" onClick={() => updateQuantity(item.id, -1)}>-</Button>
                                <span className="font-black text-sm w-4 text-center">{item.quantity}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-muted" onClick={() => updateQuantity(item.id, 1)}>+</Button>
                              </div>
                            </TableCell>
                            <TableCell className="py-4 text-right font-black text-primary text-sm">
                              {(item.product.price_numeric + (item.variant?.price_modifier || 0)) * item.quantity} DZD
                            </TableCell>
                            <TableCell className="py-4 text-right">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/50 hover:text-destructive hover:bg-destructive/10 rounded-full" onClick={() => removeItem(item.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>

              {/* Final Step Action */}
              <div className="pt-8 flex justify-between border-t border-muted/10">
                <Button variant="ghost" onClick={() => setStep(1)} className="rounded-xl h-12 px-6 gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-[10px] font-black text-muted-foreground uppercase">Estimated Total</div>
                    <div className="text-2xl font-black text-primary tracking-tight">{total} DZD</div>
                  </div>
                  <Button 
                    onClick={() => setStep(3)} 
                    disabled={orderItems.length === 0}
                    className="rounded-xl h-12 px-8 gap-2 group transition-all shadow-lg shadow-primary/20"
                  >
                    Review Order
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ))}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Summary Details */}
          <Card className="md:col-span-2 rounded-[2rem] border-none shadow-xl bg-white overflow-hidden">
            <CardHeader className="p-8 border-b bg-muted/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-success/10 flex items-center justify-center text-success">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold">Review Order</CardTitle>
                  <CardDescription>Verify all information before final submission</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Customer</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                       <User className="w-4 h-4 mt-1 text-primary opacity-50" />
                       <div className="text-sm font-bold">{customer.fullName}</div>
                    </div>
                    <div className="flex items-start gap-2">
                       <MapPin className="w-4 h-4 mt-1 text-primary opacity-50" />
                       <div className="text-sm leading-relaxed">{customer.address}, {customer.wilaya}</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Order Info</h4>
                  <div className="space-y-2">
                    <div className="text-sm">Payment Method: <span className="font-bold">Cash on Delivery</span></div>
                    <div className="text-sm">Store Currency: <span className="font-bold">DZD</span></div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">Items Summary</h4>
                <div className="rounded-2xl border border-muted/10 overflow-hidden bg-muted/5">
                  <Table>
                    <TableBody>
                      {orderItems.map(item => (
                        <TableRow key={item.id} className="border-b last:border-0 hover:bg-transparent">
                          <TableCell className="py-3 font-bold text-sm">
                            {item.product.name_en} {item.variant && `- ${item.variant.name_en}`}
                          </TableCell>
                          <TableCell className="py-3 text-sm text-center">x {item.quantity}</TableCell>
                          <TableCell className="py-3 text-right font-bold text-sm">{(item.product.price_numeric + (item.variant?.price_modifier || 0)) * item.quantity} DZD</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Card */}
          <div className="space-y-4">
            <Card className="rounded-[2rem] border-none shadow-xl bg-primary text-primary-foreground p-8">
              <div className="space-y-8">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-5 h-5 opacity-50" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Order Final Total</span>
                </div>
                
                <div className="space-y-1">
                   <div className="text-5xl font-black tracking-tighter">{total}</div>
                   <div className="text-sm font-bold opacity-70">Algerian Dinar (DZD)</div>
                </div>

                <div className="pt-4 space-y-3">
                  <Button 
                    className="w-full h-14 rounded-2xl bg-white text-primary font-black text-md hover:bg-white/90 shadow-xl shadow-black/10 flex items-center justify-center gap-2 group transition-all"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                  >
                    {isSubmitting ? "Generating..." : "Place Order Now"}
                    {!isSubmitting && <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full text-white/50 hover:text-white hover:bg-white/10 rounded-2xl h-12"
                    onClick={() => setStep(2)}
                  >
                    Edit Cart
                  </Button>
                </div>
              </div>
            </Card>

            <div className="p-6 rounded-[2rem] bg-amber-50 border border-amber-100 flex gap-4 text-amber-900">
               <AlertCircle className="w-6 h-6 flex-shrink-0 opacity-50" />
               <p className="text-xs leading-relaxed font-bold italic opacity-70">
                 Placing this order will immediately decrement items from warehouse stock.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
