'use client'

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PrivacyPolicyPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20 container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-black mb-8 font-heading">{t('privacy.title')}</h1>
        
        <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
          <p>{t('privacy.lastUpdated')}: {new Date().toLocaleDateString()}</p>
          
          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('privacy.collectTitle')}</h2>
            <p>{t('privacy.collectDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('privacy.useTitle')}</h2>
            <p>{t('privacy.useDesc') || 'We use the information we collect to:'}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>{t('privacy.useList1')}</li>
              <li>{t('privacy.useList2')}</li>
              <li>{t('privacy.useList3')}</li>
              <li>{t('privacy.useList4')}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('privacy.securityTitle')}</h2>
            <p>{t('privacy.securityDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('privacy.sharingTitle')}</h2>
            <p>{t('privacy.sharingDesc')}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">{t('privacy.contactTitle')}</h2>
            <p>{t('privacy.contactDesc')}</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
