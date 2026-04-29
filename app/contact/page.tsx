'use client'

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Message sent! (Mock)");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        <section className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-black text-foreground mb-6 font-heading"
            >
              {t('contact.title')}
            </motion.h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('contact.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Contact Info */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{t('contact.callUs')}</h3>
                  <p className="text-muted-foreground">+213 555 123 456</p>
                  <p className="text-sm text-muted-foreground mt-1">Sun - Thu: 9:00 AM - 6:00 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6 text-secondary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{t('contact.emailUs')}</h3>
                  <p className="text-muted-foreground">hello@njunior.dz</p>
                  <p className="text-sm text-muted-foreground mt-1">{t('contact.emailResponseTime')}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">{t('contact.ourStudio')}</h3>
                  <p className="text-muted-foreground">Birkhadem, Alger, Algeria</p>
                  <p className="text-sm text-muted-foreground mt-1">{t('contact.visitByAppointment')}</p>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="aspect-video bg-muted rounded-3xl relative overflow-hidden shadow-inner border-2 border-dashed border-muted-foreground/20 flex items-center justify-center">
                 <p className="text-muted-foreground font-medium italic">Google Maps Integration Placeholder</p>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl border border-muted"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold pl-2">{t('contact.firstName')}</label>
                    <Input placeholder={t('contact.placeholderFirstName')} className="rounded-2xl border-2 py-6" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold pl-2">{t('contact.lastName')}</label>
                    <Input placeholder={t('contact.placeholderLastName')} className="rounded-2xl border-2 py-6" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold pl-2">{t('nav.email') || 'Email'}</label>
                  <Input type="email" placeholder={t('contact.placeholderEmail')} className="rounded-2xl border-2 py-6" required />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold pl-2">{t('contact.message')}</label>
                  <Textarea placeholder={t('contact.placeholderMessage')} className="rounded-3xl border-2 min-h-[150px] p-6" required />
                </div>

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white py-8 rounded-full text-xl font-bold shadow-lg flex items-center justify-center gap-2">
                  <Send className="w-6 h-6" />
                  {t('contact.sendMessage')}
                </Button>
              </form>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
