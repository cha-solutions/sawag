'use client'

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { ShieldCheck, Leaf, Sparkles, Heart } from "lucide-react";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="container mx-auto px-4 text-center mb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-foreground mb-6 font-heading"
          >
            {t('nav.about')} N'junior
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            {t('footer.tagline')} - {t('about.heroSubtitle')}
          </motion.p>
        </section>

        {/* Our Story */}
        <section className="bg-secondary/20 py-20 px-4 overflow-hidden relative">
          <div className="container mx-auto grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-5xl font-extrabold text-primary mb-6 font-heading">
                {t('about.ourStoryTitle')}
              </h2>
              <p className="text-lg text-foreground mb-6 leading-relaxed">
                {t('about.ourStoryP1')}
              </p>
              <p className="text-lg text-foreground leading-relaxed">
                {t('about.ourStoryP2')}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img 
                src="/assets/family-play-1.jpg" 
                alt={t('about.ourStoryTitle')} 
                className="rounded-3xl shadow-2xl rotate-2"
              />
              <div className="absolute -bottom-6 -left-6 bg-accent text-white p-6 rounded-2xl shadow-xl hidden md:block">
                <Heart className="w-10 h-10 mb-2" />
                <p className="font-bold">{t('about.foundedIn')}</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <section className="py-24 px-4">
          <div className="container mx-auto">
            <h2 className="text-3xl md:text-5xl font-extrabold text-center text-foreground mb-16 font-heading">
              {t('about.coreValues')}
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-10 rounded-[2rem] shadow-xl text-center hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Leaf className="w-8 h-8 text-success" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{t('footer.ecoFriendly')}</h3>
                <p className="text-muted-foreground">
                  {t('about.ecoDesc')}
                </p>
              </div>

              <div className="bg-white p-10 rounded-[2rem] shadow-xl text-center hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{t('footer.safeMaterials')}</h3>
                <p className="text-muted-foreground">
                  {t('about.safeDesc')}
                </p>
              </div>

              <div className="bg-white p-10 rounded-[2rem] shadow-xl text-center hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{t('footer.educational')}</h3>
                <p className="text-muted-foreground">
                  {t('about.eduDesc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Safety Section */}
        <section className="container mx-auto px-4 py-20 bg-primary text-primary-foreground rounded-[3rem] shadow-2xl text-center relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
           <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-extrabold mb-8 font-heading">{t('about.safetyTitle')}</h2>
              <p className="text-xl max-w-2xl mx-auto opacity-90 leading-relaxed">
                {t('about.safetyDesc')}
              </p>
           </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
