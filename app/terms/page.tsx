'use client'

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TermsPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20 container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-black mb-8 font-heading">{t('terms.title')}</h1>
        
        <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
          <p>{t('privacy.lastUpdated')}: {new Date().toLocaleDateString()}</p>
          
          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.acceptanceTitle')}</h2>
            <p>{t('terms.acceptanceDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.productTitle')}</h2>
            <p>{t('terms.productDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.orderTitle')}</h2>
            <p>{t('terms.orderDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.shippingTitle')}</h2>
            <p>{t('terms.shippingDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.usageTitle')}</h2>
            <p>{t('terms.usageDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('terms.changesTitle')}</h2>
            <p>{t('terms.changesDesc')}</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
