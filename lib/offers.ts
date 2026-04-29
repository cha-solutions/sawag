import { CartItem, ProductVariant } from "@/types";

export type OfferType = 'bogo' | 'percentage' | 'fixed_discount' | 'tiered';

export interface Offer {
  id: string;
  name: string;
  type: OfferType;
  params: {
    buy_qty?: number;
    get_qty?: number;
    discount_val?: number;
    min_total?: number;
    target_product_id?: string;
    tiers?: { min_qty: number, discount: number }[];
  };
}

export function calculateOrderDiscount(items: CartItem[], offer: Offer): number {
  let discount = 0;
  const totalRaw = items.reduce((sum, item) => {
    const unitPrice = item.product.price_numeric + (item.variant?.price_modifier || 0);
    return sum + (unitPrice * item.quantity);
  }, 0);

  switch (offer.type) {
    case 'percentage':
      if (offer.params.min_total && totalRaw < offer.params.min_total) break;
      discount = totalRaw * ((offer.params.discount_val || 0) / 100);
      break;

    case 'fixed_discount':
      if (offer.params.min_total && totalRaw < offer.params.min_total) break;
      discount = offer.params.discount_val || 0;
      break;

    case 'bogo': {
      // Buy X Get Y Free (Simplified for target product or overall)
      const buyQty = offer.params.buy_qty || 1;
      const getQty = offer.params.get_qty || 1;
      const cycle = buyQty + getQty;

      items.forEach(item => {
        if (!offer.params.target_product_id || item.product.id === offer.params.target_product_id) {
          const unitPrice = item.product.price_numeric + (item.variant?.price_modifier || 0);
          const freeSets = Math.floor(item.quantity / cycle);
          discount += freeSets * getQty * unitPrice;
        }
      });
      break;
    }

    case 'tiered': {
      // e.g. 5+ items = 10% off, 10+ items = 20% off
      const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
      const tiers = offer.params.tiers || [];
      const applicableTier = [...tiers].sort((a, b) => b.min_qty - a.min_qty).find(t => totalQty >= t.min_qty);
      
      if (applicableTier) {
        discount = totalRaw * (applicableTier.discount / 100);
      }
      break;
    }
  }

  return Math.round(discount);
}
