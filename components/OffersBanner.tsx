'use client'

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { Tag, Percent, Gift, TrendingDown } from 'lucide-react';

interface Offer {
  id: string;
  name: string;
  type: 'bogo' | 'percentage' | 'fixed_discount' | 'tiered';
  params: any;
  is_active: boolean;
  valid_until: string;
}

export const OffersBanner = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchActiveOffers = async () => {
      const { data } = await supabase
        .from('offers')
        .select('*')
        .eq('is_active', true)
        .gte('valid_until', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(3);
      
      if (data) setOffers(data);
    };

    fetchActiveOffers();
  }, []);

  if (offers.length === 0) return null;

  const getOfferIcon = (type: string) => {
    switch (type) {
      case 'bogo': return <Gift className="h-5 w-5" />;
      case 'percentage': return <Percent className="h-5 w-5" />;
      case 'fixed_discount': return <TrendingDown className="h-5 w-5" />;
      case 'tiered': return <Tag className="h-5 w-5" />;
      default: return <Tag className="h-5 w-5" />;
    }
  };

  const getOfferDescription = (offer: Offer) => {
    const { type, params } = offer;
    
    switch (type) {
      case 'bogo':
        return t('offers.bogo').replace('{buy}', params.buy_qty).replace('{get}', params.get_qty);
      case 'percentage':
        return t('offers.percentOff').replace('{val}', params.discount_val) + 
               (params.min_total ? ` ${t('offers.minTotal').replace('{min}', params.min_total)}` : '');
      case 'fixed_discount':
        return t('offers.fixedOff').replace('{val}', params.discount_val) + 
               (params.min_total ? ` ${t('offers.minTotal').replace('{min}', params.min_total)}` : '');
      case 'tiered':
        const maxTier = params.tiers?.reduce((max: any, tier: any) => 
          tier.discount > (max?.discount || 0) ? tier : max, null);
        return maxTier ? t('offers.tiered').replace('{val}', maxTier.discount) : t('offers.special');
      default:
        return offer.name;
    }
  };

  return (
    <div className="w-full bg-gradient-to-r from-primary via-destructive to-sidebar-primary py-3 px-4 overflow-hidden shadow-sm relative z-50">
      <div className="container mx-auto">
        <div className="flex items-center gap-8 animate-marquee">
          {offers.map((offer) => (
            <div key={offer.id} className="flex items-center gap-2 text-white whitespace-nowrap">
              {getOfferIcon(offer.type)}
              <span className="font-bold text-sm md:text-base">
                🎉 {getOfferDescription(offer)}
              </span>
            </div>
          ))}
          {/* Duplicate for seamless loop */}
          {offers.map((offer) => (
            <div key={`${offer.id}-dup`} className="flex items-center gap-2 text-white whitespace-nowrap">
              {getOfferIcon(offer.type)}
              <span className="font-bold text-sm md:text-base">
                🎉 {getOfferDescription(offer)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
