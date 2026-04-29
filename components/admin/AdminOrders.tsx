'use client'

import { useState, useMemo, useEffect } from "react";
import { Order, OrderItem } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import Link from "next/link";
import { 
  MoreHorizontal, 
  ExternalLink, 
  Calendar, 
  User, 
  Phone, 
  MapPin, 
  Package, 
  Download, 
  Search,
  ArrowUpDown,
  Filter,
  Plus,
  FileText
} from "lucide-react";
import { format } from "date-fns";
import { Parser } from "json2csv";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLoading } from "@/contexts/LoadingContext";
import { Card } from "@/components/ui/card";
import { supabase } from '@/lib/supabase';
import { useRetry } from "@/hooks/use-retry";
import { ErrorState } from "./ErrorState";
import { AdminPageHeader } from "./AdminPageHeader";
import { ShoppingBag } from "lucide-react";
import { ProductDetailsDrawer } from "./ProductDetailsDrawer";

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' | null }>({ key: 'created_at', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState<{id: string, variantId?: string} | null>(null);
  const itemsPerPage = 8;
  const { t } = useLanguage();
  const { withRetry } = useRetry();


  useEffect(() => {
    fetchOrders();
  }, []);

    const fetchOrders = async () => {
    try {
      setLoading(true);
      setFetchError(null);
      
      const response = await fetch('/api/orders');
      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.statusText}`);
      }
      
      const data = await response.json();
      setOrders(data as unknown as Order[]);
    } catch (error) {
       console.error("Error fetching orders:", error);
       setFetchError(error);
       toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  if (fetchError && orders.length === 0) {
    return (
      <div className="p-8">
        <ErrorState 
          title="Orders Sync Failed" 
          message="We couldn't reach the order database. Check your internet connection or Supabase status."
          error={fetchError} 
        />
      </div>
    );
  }

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1); // Reset to first page on sort
  };

  const filteredAndSortedOrders = useMemo(() => {
    let result = [...orders];

    // Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(order => 
        order.full_name?.toLowerCase().includes(query) ||
        order.phone?.toLowerCase().includes(query) ||
        order.wilaya?.toLowerCase().includes(query) ||
        order.id.toLowerCase().includes(query)
      );
    }

    // Sort
    if (sortConfig.key && sortConfig.direction) {
      result.sort((a, b: any) => {
        let aValue = a[sortConfig.key as keyof Order] ?? '';
        let bValue = b[sortConfig.key as keyof Order] ?? '';

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [orders, searchQuery, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedOrders.length / itemsPerPage);
  const paginatedOrders = filteredAndSortedOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  const exportToCSV = () => {
    try {
      const data = filteredAndSortedOrders.map(order => ({
        ID: order.id.slice(0, 8).toUpperCase(),
        Date: format(new Date(order.created_at), "yyyy-MM-dd HH:mm"),
        Customer: order.full_name,
        Phone: order.phone,
        Wilaya: order.wilaya,
        Address: order.address,
        Total: order.total,
        Status: order.status,
        Items: order.order_items?.map(it => {
          const variantName = it.variant ? ` (${it.variant.name_en})` : '';
          return `${it.product?.name_en}${variantName} (x${it.quantity})`;
        }).join("; ")
      }));

      const parser = new Parser();
      const csv = parser.parse(data);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `orders_export_${format(new Date(), "yyyy_MM_dd")}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("CSV Exported successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export CSV");
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    // startLoading(); // We removed global loading for now
    try {
      // Use direct client update if possible, or keep API if RLS blocks update
      // Usually RLS allows update for admins.
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update status on server');
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as any } : o))
      );
      
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus as any } : null);
      }

      toast.success("Order status updated", {
        description: `Order ${orderId.slice(0, 8)} is now ${newStatus}`,
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    }
  };

  const downloadInvoice = (orderId: string) => {
    const link = document.createElement('a')
    link.href = `/api/invoice/${orderId}`
    link.download = `invoice-${orderId.slice(0, 8).toUpperCase()}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Generating invoice PDF\u2026')
  }

  const getStatusBadge = (status: Order["status"]) => {
    const variants: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-blue-100 text-blue-800 border-blue-200",
      shipped: "bg-purple-100 text-purple-800 border-purple-200",
      delivered: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    };
    return (
      <Badge className={`capitalize border shadow-none font-medium ${variants[status] || ""}`}>
        {status}
      </Badge>
    );
  };

  if (loading) {
     return (
        <div className="space-y-6">
            <Card className="h-32 w-full animate-pulse bg-muted/20" />
            <Card className="h-96 w-full animate-pulse bg-muted/20" />
        </div>
     )
  }

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <AdminPageHeader 
        title={t('admin.orders_pipeline')}
        description={t('admin.manage_submissions')}
        icon={ShoppingBag}
        actions={
          <div className="flex flex-wrap items-center gap-3">
             <div className="bg-primary/5 text-primary border border-primary/10 rounded-xl px-6 h-12 font-black text-xs flex items-center justify-center gap-2">
                Total: {orders.length}
             </div>
             <Button asChild className="gap-2 rounded-xl h-12 px-6 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
               <Link href="/admin/orders/new">
                 <Plus className="w-5 h-5" />
                 New Order
               </Link>
             </Button>
             <Button 
               variant="outline" 
               onClick={exportToCSV} 
               className="gap-2 rounded-xl h-12 border-muted/20 hover:bg-muted/5 font-bold"
             >
                <Download className="h-4 w-4" />
                {t('admin.export_csv')}
             </Button>
          </div>
        }
      />

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl overflow-hidden">
        <div className="p-6 border-b flex flex-col md:flex-row gap-4 justify-between items-center bg-muted/5">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search orders (ID, Name, Phone, Wilaya)..." 
              className="pl-10 rounded-full bg-white border-muted/20"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Showing {filteredAndSortedOrders.length} Results
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50 border-b">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-6 py-4 w-[100px]">
                  <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('id')}>
                    Order ID
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="px-6 py-4">
                  <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('full_name')}>
                    Customer
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="px-6 py-4">Location</TableHead>
                <TableHead className="px-6 py-4">
                    <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('total')}>
                        Total
                        <ArrowUpDown className="ml-2 w-3 h-3" />
                    </Button>
                </TableHead>
                <TableHead className="px-6 py-4">Status</TableHead>
                <TableHead className="px-6 py-4">
                    <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('created_at')}>
                        Date
                        <ArrowUpDown className="ml-2 w-3 h-3" />
                    </Button>
                </TableHead>
                <TableHead className="px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map((order) => (
                <TableRow 
                  key={order.id} 
                  className="group hover:bg-muted/5 transition-colors cursor-pointer border-b last:border-0" 
                  onClick={() => setSelectedOrder(order)}
                >
                  <TableCell className="px-6 py-5 font-mono font-medium text-xs">
                    {order.id.slice(0, 8).toUpperCase()}
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    <div className="font-bold text-sm group-hover:text-primary transition-colors">{order.full_name}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{order.phone}</div>
                  </TableCell>
                  <TableCell className="px-6 py-5 max-w-[250px] text-sm">
                    <div className="flex flex-col gap-1 items-start">
                      <div className="font-medium text-foreground/80 break-words line-clamp-2" title={order.address}>
                        {order.address}
                      </div>
                      <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-bold uppercase tracking-tight bg-primary/5 text-primary border-primary/10">
                        {order.wilaya}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-5 font-black text-primary">
                    {order.total.toLocaleString()} DZD
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    {getStatusBadge(order.status)}
                  </TableCell>
                  <TableCell className="px-6 py-5 text-sm text-muted-foreground">
                    {format(new Date(order.created_at), "MMM d, HH:mm")}
                  </TableCell>
                  <TableCell className="px-6 py-5 text-right font-black">
                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 hover:text-primary">
                              <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-xl border-none shadow-xl font-bold">
                          <DropdownMenuItem className="cursor-pointer" onClick={() => updateStatus(order.id, "confirmed")}>Confirm Order</DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer" onClick={() => updateStatus(order.id, "shipped")}>Mark as Shipped</DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer" onClick={() => updateStatus(order.id, "delivered")}>Mark as Delivered</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600 cursor-pointer" onClick={() => updateStatus(order.id, "cancelled")}>Cancel Order</DropdownMenuItem>
                          <DropdownMenuItem 
                            className="cursor-pointer gap-2" 
                            onClick={() => downloadInvoice(order.id)}
                          >
                            <FileText className="w-4 h-4 text-primary" />
                            Download Invoice
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer gap-2"
                            onClick={async () => {
                              const email = prompt('Enter customer email address:')
                              if (!email) return
                              const res = await fetch('/api/email/order-confirmation', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ orderId: order.id, recipientEmail: email })
                              })
                              if (res.ok) toast.success('Confirmation email sent!')
                              else toast.error('Failed to send email')
                            }}
                          >
                            <Download className="w-4 h-4 text-green-600" />
                            Send Confirmation Email
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center bg-muted/5">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Filter className="w-12 h-12 opacity-20" />
                      <p className="font-medium">No orders found matching your search</p>
                      <Button variant="link" size="sm" onClick={() => handleSearchChange('')}>Clear search</Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-6 border-t flex items-center justify-between bg-white">
            <div className="text-sm font-medium text-muted-foreground">
              Page <span className="font-black text-foreground">{currentPage}</span> of <span className="font-black text-foreground">{totalPages}</span>
              <span className="mx-2 opacity-20">|</span>
              Total <span className="font-black text-foreground">{filteredAndSortedOrders.length}</span> items
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl font-bold gap-2"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl font-bold gap-2"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Sheet open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <SheetContent className="sm:max-w-xl md:max-w-2xl lg:max-w-3xl overflow-y-auto border-l shadow-2xl custom-scrollbar p-10">
          <SheetHeader className="mb-8">
            <SheetTitle className="flex items-center gap-2 text-2xl font-black font-heading">
                <Package className="h-6 w-6 text-primary" />
                Order Detail
                <Badge variant="outline" className="ml-2 font-mono text-sm border-primary/20 bg-primary/5 text-primary">#{selectedOrder?.id.slice(0, 8).toUpperCase()}</Badge>
            </SheetTitle>
            <SheetDescription className="font-medium text-muted-foreground">
              Customer and item breakdown for this submission
            </SheetDescription>
          </SheetHeader>

          {selectedOrder && (
            <div className="grid md:grid-cols-2 gap-8 mt-4">
              <div className="space-y-6">
                <Card className="bg-muted/30 p-6 rounded-[2rem] border-none shadow-inner space-y-4">
                    <h3 className="font-black text-lg flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        Customer Information
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border shadow-sm flex-shrink-0">
                                <User className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Full Name</div>
                                <div className="text-lg font-bold leading-none">{selectedOrder.full_name}</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                             <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border shadow-sm flex-shrink-0">
                                <Phone className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Phone Number</div>
                                <div className="text-lg font-bold font-mono leading-none">{selectedOrder.phone}</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                             <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border shadow-sm flex-shrink-0">
                                <MapPin className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Shipping Address</div>
                                <div className="text-md font-bold">
                                    <span className="text-primary">{selectedOrder.wilaya}</span>
                                    <p className="text-muted-foreground text-sm font-medium mt-1">{selectedOrder.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="bg-muted/30 p-6 rounded-[2rem] border-none shadow-inner space-y-4">
                    <h3 className="font-black text-lg flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        Submission Context
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Order Date</div>
                            <div className="text-sm font-bold mt-1">{format(new Date(selectedOrder.created_at), "PPPP p")}</div>
                        </div>
                        <div>
                            <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Current Status</div>
                            <div className="mt-2">{getStatusBadge(selectedOrder.status)}</div>
                        </div>
                    </div>
                </Card>
              </div>

              <div className="space-y-6">
                <h3 className="font-black text-lg border-b border-muted/20 pb-2">Order Items</h3>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {selectedOrder.order_items?.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex gap-4 p-3 rounded-2xl border border-muted/20 hover:bg-muted/10 transition-colors group cursor-pointer"
                      onClick={() => setQuickViewProduct({ id: item.product_id, variantId: item.variant_id })}
                    >
                        <div className="w-16 h-16 bg-muted rounded-xl overflow-hidden shadow-sm flex-shrink-0 border border-muted/10">
                            <img 
                                src={item.product?.image_url} 
                                alt={item.product?.name_en} 
                                className="w-full h-full object-contain p-2"
                            />
                        </div>
                        <div className="flex-1">
                            <div className="font-bold text-sm">
                                {item.product?.name_en}
                                {item.variant && (
                                    <span className="ml-2 text-[10px] font-black text-primary bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10">
                                        {item.variant.name_en}
                                    </span>
                                )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">Qty: <span className="font-black text-foreground">{item.quantity}</span> × {item.unit_price} DZD</div>
                        </div>
                        <div className="font-black self-center text-primary">
                            {item.subtotal?.toLocaleString()} DZD
                        </div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-primary text-white p-8 rounded-[2rem] shadow-xl shadow-primary/20 mt-auto text-right group relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all"></div>
                    <div className="text-xs opacity-70 uppercase tracking-[0.2em] font-black mb-1">Total Amount</div>
                    <div className="text-4xl font-black">{selectedOrder.total?.toLocaleString()} DZD</div>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ProductDetailsDrawer 
        productId={quickViewProduct?.id || null}
        selectedVariantId={quickViewProduct?.variantId || null}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        supabase={supabase}
      />
    </div>
  );
};
