'use client'

import { useLanguage } from "@/contexts/LanguageContext";
import { Header } from "@/components/Header";
import { ChevronRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function FAQPage() {
  const { t } = useLanguage();

  const faqItems = [
    { q: 'faq.q1', a: 'faq.a1' },
    { q: 'faq.q2', a: 'faq.a2' },
    { q: 'faq.q3', a: 'faq.a3' },
    { q: 'faq.q4', a: 'faq.a4' },
    { q: 'faq.q5', a: 'faq.a5' },
    { q: 'faq.q6', a: 'faq.a6' },
    { q: 'faq.q7', a: 'faq.a7' },
    { q: 'faq.q8', a: 'faq.a8' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Breadcrumb & Title */}
      <section className="bg-gradient-to-br from-primary/10 to-secondary/10 py-12 px-4 shadow-inner">
        <div className="container mx-auto">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-primary transition-colors">{t('nav.home')}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">{t('faq.title')}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-primary">
            {t('faq.title')} ❓
          </h1>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <p className="text-xl text-muted-foreground">
              {t('faq.subtitle')}
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-card rounded-xl px-6 border-2 border-primary/5 hover:border-primary/20 transition-all shadow-sm">
                <AccordionTrigger className="text-left text-lg md:text-xl font-bold hover:no-underline py-6">
                  {t(item.q)}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-lg pb-6 leading-relaxed">
                  {t(item.a)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* CTA */}
          <div className="mt-20 text-center bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 rounded-3xl p-12 shadow-xl border-2 border-white/50">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('faq.stillHaveQuestions')}
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              {t('faq.contactUs')}
            </p>
            <Button asChild size="lg" className="rounded-full px-10 py-6 text-xl shadow-lg hover:scale-105 transition-transform">
              <Link href="/products">{t('faq.shopNow')}</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
