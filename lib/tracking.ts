'use client'

import { Product } from "@/types";

export const trackEvent = (eventName: string, options?: any) => {
  // Meta Pixel
  if (typeof window !== 'undefined' && (window as any).fbq) {
    (window as any).fbq('track', eventName, options);
  }

  // TikTok Pixel
  if (typeof window !== 'undefined' && (window as any).ttq) {
    (window as any).ttq.track(eventName, options);
  }

  // Google Analytics 4
  if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
    (window as any).gtag('event', eventName, options);
  }
};

export const trackAddToCart = (product: Product, quantity: number = 1) => {
  const options = {
    content_name: product.name_en,
    content_ids: [product.id],
    content_type: 'product',
    value: parseFloat(product.price_numeric.toString()) * quantity,
    currency: 'DZD',
  };

  trackEvent('AddToCart', options);
};

export const trackInitiateCheckout = (items: any[], total: number) => {
  const options = {
    content_ids: items.map(i => i.product.id),
    content_type: 'product',
    value: total,
    currency: 'DZD',
    num_items: items.reduce((acc, i) => acc + i.quantity, 0),
  };

  trackEvent('InitiateCheckout', options);
};

export const trackPurchase = (orderId: string, items: any[], total: number) => {
  const options = {
    content_ids: items.map(i => i.product.id),
    content_type: 'product',
    value: total,
    currency: 'DZD',
    order_id: orderId,
  };

  trackEvent('Purchase', options);
};
