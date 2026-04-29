export interface Product {
  id: string;
  sku: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  description_en: string;
  description_fr: string;
  description_ar: string;
  features_en: string[];
  features_fr: string[];
  features_ar: string[];
  how_to_use_en: string[];
  how_to_use_fr: string[];
  how_to_use_ar: string[];
  price_numeric: number;
  price_display: string;
  image_url: string;
  stock_count: number;
  status: 'active' | 'draft' | 'archived';
  category?: string;
  has_variants?: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  price_modifier: number;
  stock_count: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: ProductVariant;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product; // For join displays
  variant?: ProductVariant;
}

export interface Order {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  wilaya?: string;
  total: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: string;
  tracking_number?: string;
  created_at: string;
  order_items?: OrderItem[];
}
