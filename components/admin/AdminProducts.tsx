'use client'

import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  Edit, 
  Package, 
  AlertCircle, 
  Search, 
  ArrowUpDown,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Download,
  Filter
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";

import { toast } from 'sonner';
import { Parser } from 'json2csv';
import { AdminPageHeader } from './AdminPageHeader';
import { ProductDetailsDrawer } from './ProductDetailsDrawer';
import { supabase } from '@/lib/supabase';

interface AdminProductsProps {
  products: any[];
}

export const AdminProducts = ({ products }: AdminProductsProps) => {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' | null }>({ key: 'created_at', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1); // Reset to first page on sort
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(product => 
        product.name_en?.toLowerCase().includes(query) ||
        product.name_ar?.toLowerCase().includes(query) ||
        product.name_fr?.toLowerCase().includes(query)
      );
    }

    // Sort
    if (sortConfig.key && sortConfig.direction) {
      result.sort((a, b: any) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        // Handle numeric fields
        if (sortConfig.key === 'price_numeric' || sortConfig.key === 'stock_count') {
          aValue = Number(aValue);
          bValue = Number(bValue);
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [products, searchQuery, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
  const paginatedProducts = filteredAndSortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  const exportToCSV = () => {
    try {
      const data = filteredAndSortedProducts.map(product => ({
        ID: product.id.slice(0, 8),
        Name_EN: product.name_en,
        Name_FR: product.name_fr,
        Name_AR: product.name_ar,
        Price: product.price_numeric,
        Stock: product.stock_count,
        Category: product.category,
        Status: product.stock_count > 0 ? 'In Stock' : 'Out of Stock'
      }));

      const parser = new Parser();
      const csv = parser.parse(data);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `products_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Products exported successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export products");
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <AdminPageHeader 
        title={t('admin.allProducts')}
        description="Manage and monitor your product inventory"
        icon={Package}
        actions={
          <div className="flex flex-wrap items-center gap-3">
             <div className="bg-primary/5 text-primary border border-primary/10 rounded-xl px-6 h-12 font-black text-xs flex items-center justify-center gap-2">
                Total: {products.length}
             </div>
             <Button asChild className="gap-2 rounded-xl h-12 px-6 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
               <Link href="/admin/products/new">
                 <Plus className="w-5 h-5" />
                 {t('admin.newProduct')}
               </Link>
             </Button>
             <Button 
               variant="outline" 
               onClick={exportToCSV} 
               className="gap-2 rounded-xl h-12 border-muted/20 hover:bg-muted/5 font-bold"
             >
                <Download className="h-4 w-4" />
                Export
             </Button>
          </div>
        }
      />

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl overflow-hidden">
        <div className="p-6 border-b flex flex-col md:flex-row gap-4 justify-between items-center bg-muted/5">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-10 rounded-full bg-white border-muted/20"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Showing {filteredAndSortedProducts.length} Results
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50 border-b">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-6 py-4">
                  <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('name_en')}>
                    {t('admin.product')}
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="px-6 py-4">
                  <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('price_numeric')}>
                    {t('admin.price')}
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="px-6 py-4">
                  <Button variant="ghost" className="p-0 h-auto font-black hover:bg-transparent" onClick={() => handleSort('stock_count')}>
                    Stock
                    <ArrowUpDown className="ml-2 w-3 h-3" />
                  </Button>
                </TableHead>
                <TableHead className="px-6 py-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.map((product) => (
                <TableRow 
                  key={product.id} 
                  className="group hover:bg-muted/5 transition-colors border-b last:border-0 cursor-pointer"
                  onClick={() => setQuickViewProductId(product.id)}
                >
                  <TableCell className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-muted rounded-[1.2rem] overflow-hidden flex-shrink-0 border border-muted/10 shadow-sm">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name_en} className="w-full h-full object-contain p-2" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <Package className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-foreground text-sm group-hover:text-primary transition-colors">
                          {language === 'ar' ? product.name_ar || product.name_en : language === 'fr' ? product.name_fr || product.name_en : product.name_en}
                        </div>
                        <div className="text-[10px] font-mono text-muted-foreground uppercase mt-0.5 opacity-60">
                          ID: {product.id.slice(0, 8)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-5 font-black text-primary">
                    {product.price_numeric?.toLocaleString()} DZD
                  </TableCell>
                  <TableCell className="px-6 py-5">
                    {product.stock_count <= 5 ? (
                      <Badge variant="destructive" className="gap-1.5 rounded-full px-3 py-1 font-bold text-[10px] uppercase shadow-sm shadow-destructive/10">
                        <AlertCircle className="w-3 h-3" />
                        {product.stock_count} {t('admin.left')}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-success/10 text-success hover:bg-success/20 gap-1.5 rounded-full px-3 py-1 font-bold text-[10px] uppercase border-none">
                        <CheckCircle2 className="w-3 h-3" />
                        {product.stock_count} {t('admin.inStock')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button asChild variant="ghost" size="icon" className="rounded-full hover:bg-primary/10 hover:text-primary">
                        <Link href={`/admin/products/${product.id}`}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-48 text-center bg-muted/5">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Filter className="w-12 h-12 opacity-20" />
                      <p className="font-medium">{t('admin.noProductsFound')}</p>
                      <Button variant="link" size="sm" onClick={() => handleSearchChange('')}>Clear search</Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-6 border-t flex items-center justify-between bg-white">
            <div className="text-sm font-medium text-muted-foreground">
              Page <span className="font-black text-foreground">{currentPage}</span> of <span className="font-black text-foreground">{totalPages}</span>
              <span className="mx-2 opacity-20">|</span>
              Total <span className="font-black text-foreground">{filteredAndSortedProducts.length}</span> items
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

      <ProductDetailsDrawer 
        productId={quickViewProductId}
        isOpen={!!quickViewProductId}
        onClose={() => setQuickViewProductId(null)}
        supabase={supabase}
      />
    </div>
  );
};
