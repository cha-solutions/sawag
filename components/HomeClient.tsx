'use client'

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Droplets, Home, Leaf, Star, Play, MapPin } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { SocialMediaFeed } from "@/components/SocialMediaFeed";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OffersBanner } from "@/components/OffersBanner";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Product } from "@/types";
import { FloatingBrick, Blob, PlayfulStar } from "./Decorations";
import { motion } from "framer-motion";

interface HomeClientProps {
  initialProducts: Product[];
}

export const HomeClient = ({ initialProducts }: HomeClientProps) => {
  const { t, language } = useLanguage();
  
  const testimonials = [
    {
      name: "Sarah Ahmed",
      location: "Alger",
      rating: 5,
      text: {
        en: "My kids absolutely love N'junior! It keeps them engaged for hours and I love that it's eco-friendly and reusable.",
        fr: "Mes enfants adorent N'junior! Cela les occupe pendant des heures et j'adore que ce soit écologique et réutilisable.",
        ar: "أطفالي يحبون N'junior تماماً! يبقيهم منشغلين لساعات وأحب أنه صديق للبيئة وقابل لإعادة الاستخدام."
      }
    },
    {
      name: "Mohamed Belkacem",
      location: "Oran",
      rating: 5,
      text: {
        en: "Perfect educational toy! My daughter has learned so much about building and creativity. Highly recommended!",
        fr: "Jouet éducatif parfait! Ma fille a tellement appris sur la construction et la créativité. Hautement recommandé!",
        ar: "لعبة تعليمية مثالية! تعلمت ابنتي الكثير عن البناء والإبداع. أوصي به بشدة!"
      }
    },
    {
      name: "Amina Mansouri",
      location: "Constantine",
      rating: 5,
      text: {
        en: "The quality is excellent and the fact that we can reuse it makes it great value. Our family loves building together!",
        fr: "La qualité est excellente et le fait que nous puissions le réutiliser en fait une grande valeur. Notre famille adore construire ensemble!",
        ar: "الجودة ممتازة وحقيقة أنه يمكننا إعادة استخدامه يجعله ذو قيمة رائعة. عائلتنا تحب البناء معاً!"
      }
    }
  ];
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <OffersBanner />

      {/* Hero Carousel Section */}
      <section className="relative pt-16 md:pt-24 pb-32 overflow-hidden bg-secondary/30">
         {/* Background Elements */}
         <Blob className="absolute top-20 left-10" color="var(--primary)" size={300} delay={0} />
         <Blob className="absolute bottom-40 right-10" color="var(--accent)" size={250} delay={2} />
         
          {/* Floating Bricks */}
          <FloatingBrick className="absolute top-40 left-[15%] opacity-40 hidden md:block" color="var(--primary)" delay={0} />
          <FloatingBrick className="absolute bottom-20 left-[5%] opacity-30 hidden md:block" color="var(--secondary)" delay={1} />
          <FloatingBrick className="absolute top-60 right-[10%] opacity-40 hidden md:block" delay={2} />
          <PlayfulStar className="absolute top-20 right-[20%] opacity-50" delay={0.5} />
          <PlayfulStar className="absolute bottom-40 left-[25%] opacity-40" delay={1.5} />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-start lg:text-end order-2 md:order-1">
              <div className="inline-block bg-white/50 backdrop-blur-sm px-4 py-1 rounded-full text-primary font-bold text-sm mb-6 shadow-sm border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 ✨ {t('home.ecoRank')}
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-foreground mb-6 font-heading tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
                {t('home.heroMain').split('. ').map((part, i) => (
                  <span key={i}>
                    {part}{i < t('home.heroMain').split('. ').length - 1 ? '. ' : ''}
                    {i === 1 && <br/>}
                  </span>
                ))}
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 max-w-lg md:ml-auto leading-relaxed">
                {t('hero.title')} 🏠 <br/>
                <span className="text-base opacity-80">{t('hero.subtitle')}</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-end animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                <Button 
                  asChild
                  size="lg" 
                  className="bg-primary text-primary-foreground hover:bg-primary/90 text-xl px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
                >
                  <Link href="/products">{t('hero.cta')} 🚀</Link>
                </Button>
                <Button 
                  asChild
                  variant="outline"
                  size="lg" 
                  className="bg-white/80 hover:bg-white text-foreground text-xl px-8 py-6 rounded-full shadow-sm hover:shadow-md border-2 border-white"
                >
                  <Link href="/about">{t('home.watchVideo')} 🎬</Link>
                </Button>
              </div>
            </div>
            
            <div className="order-1 md:order-2 animate-in fade-in slide-in-from-left-8 duration-700 delay-150 relative">
               {/* Blob Background */}
               <div className="absolute inset-0 bg-accent/20 rounded-[40%_60%_70%_30%/40%_50%_60%_50%] rotate-3 scale-110 animate-blob"></div>
               
              <Carousel 
                className="w-full max-w-lg mx-auto relative z-10"
                plugins={[Autoplay({ delay: 4000, stopOnInteraction: true })]}
                opts={{ loop: true }}
              >
                <CarouselContent>
                  <CarouselItem>
                    <div className="p-4">
                      <img 
                        src="/assets/product-hero.webp" 
                        alt="N'junior clay brick construction toy" 
                        className="w-full drop-shadow-2xl rounded-3xl border-4 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] rotate-2"
                      />
                    </div>
                  </CarouselItem>
                  <CarouselItem>
                    <div className="p-4">
                      <img 
                        src="/assets/family-play-1.jpg" 
                        alt="Parent and child playing together" 
                        className="w-full drop-shadow-2xl rounded-3xl border-4 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] -rotate-1"
                      />
                    </div>
                  </CarouselItem>
                  <CarouselItem>
                    <div className="p-4">
                      <img 
                        src="/assets/kids-playing.jpg" 
                        alt="Children enjoying creative play" 
                        className="w-full drop-shadow-2xl rounded-3xl border-4 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] rotate-1"
                      />
                    </div>
                  </CarouselItem>
                </CarouselContent>
                <CarouselPrevious className="left-0 bg-white hover:bg-white/90 shadow-md border-none w-12 h-12 text-primary" />
                <CarouselNext className="right-0 bg-white hover:bg-white/90 shadow-md border-none w-12 h-12 text-primary" />
              </Carousel>
            </div>
          </div>
        </div>

        {/* Wave Bottom */}
        <div className="absolute -bottom-1 left-0 w-full overflow-hidden leading-none z-10 rotate-180">
          <svg className="relative block w-[calc(110%+1.3px)] h-[50px] md:h-[80px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="var(--background)"></path>
          </svg>
        </div>
      </section>

      {/* Featured Products Carousel */}
      <section className="py-20 px-4 bg-background relative">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4 font-heading">
              {t('featured.title')} <span className="text-accent">⭐</span>
            </h2>
            <p className="text-xl text-muted-foreground font-medium max-w-2xl mx-auto">
              {t('featured.subtitle')}
            </p>
          </div>
          <Carousel 
            className="w-full max-w-6xl mx-auto px-4 md:px-12"
            opts={{ loop: true, align: "start" }}
          >
            <CarouselContent className="-ml-6">
              {initialProducts.map((product) => (
                <CarouselItem key={product.id} className="pl-6 md:basis-1/2 lg:basis-1/3 py-2">
                   <Link href={`/product/${product.id}`} className="block h-full">
                    <Card className="h-full group overflow-hidden rounded-3xl border-none shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-card relative">
                      <div className="aspect-[4/3] overflow-hidden bg-secondary/30 relative p-6">
                        <div className="absolute top-4 right-4 z-10">
                          <span className="bg-white/90 backdrop-blur text-primary font-heading font-bold px-3 py-1.5 rounded-full text-sm shadow-sm flex items-center gap-1">
                            🔥 Hot
                          </span>
                        </div>
                        <img 
                          src={product.image_url} 
                          alt={product[`name_${language}` as keyof typeof product] as string}
                          className="w-full h-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-heading font-extrabold text-foreground mb-2 leading-tight group-hover:text-primary transition-colors">
                          {product[`name_${language}` as keyof typeof product] as string}
                        </h3>
                        <p className="text-muted-foreground line-clamp-2 mb-4 text-sm font-medium">
                          {product[`description_${language}` as keyof typeof product] as string}
                        </p>
                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-2xl font-black text-primary">{product.price_display}</span>
                          <span className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <span className="text-lg">➜</span>
                          </span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-2 w-12 h-12 bg-white hover:bg-white/90 text-primary shadow-lg border-none hidden md:flex" />
            <CarouselNext className="-right-2 w-12 h-12 bg-white hover:bg-white/90 text-primary shadow-lg border-none hidden md:flex" />
          </Carousel>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 px-4 bg-secondary/20 relative overflow-hidden">
        {/* Decorative elements */}
        <Blob className="absolute top-40 -left-20" color="var(--accent)" size={300} delay={1} />
        <FloatingBrick className="absolute top-20 right-[15%] opacity-20" color="var(--primary)" delay={0.5} />
        
        {/* Wave Top */}
        <div className="absolute top-0 left-0 w-full overflow-hidden leading-none z-10">
          <svg className="relative block w-[calc(110%+1.3px)] h-[40px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="var(--background)"></path>
          </svg>
        </div>

        <div className="container mx-auto relative z-10 pt-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-extrabold text-center text-primary mb-16 font-heading"
          >
            {t('howItWorks.title')} <span className="text-accent">🎨</span>
          </motion.h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="relative group text-center px-4">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3 group-hover:rotate-0 transition-transform duration-300 relative z-10">
                 <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                    <Home className="w-10 h-10 text-primary" />
                 </div>
              </div>
              {/* Dotted Line Connector */}
              <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-1 border-t-4 border-dashed border-primary/20 -z-0"></div>
              
              <h3 className="text-2xl font-bold text-foreground mb-3 font-heading">1. {t('howItWorks.step1')}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {t('howItWorks.step1desc')}
              </p>
            </div>

            <div className="relative group text-center px-4">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg -rotate-2 group-hover:rotate-0 transition-transform duration-300 relative z-10">
                 <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center">
                    <Droplets className="w-10 h-10 text-secondary-foreground" />
                 </div>
              </div>
               {/* Dotted Line Connector */}
               <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-1 border-t-4 border-dashed border-secondary/30 -z-0"></div>

              <h3 className="text-2xl font-bold text-foreground mb-3 font-heading">2. {t('howItWorks.step2')}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {t('howItWorks.step2desc')}
              </p>
            </div>

            <div className="relative group text-center px-4">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg rotate-2 group-hover:rotate-0 transition-transform duration-300 relative z-10">
                 <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-accent" />
                 </div>
              </div>
               {/* Dotted Line Connector */}
               <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-1 border-t-4 border-dashed border-accent/20 -z-0"></div>

              <h3 className="text-2xl font-bold text-foreground mb-3 font-heading">3. {t('howItWorks.step3')}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {t('howItWorks.step3desc')}
              </p>
            </div>

            <div className="relative group text-center px-4">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg -rotate-1 group-hover:rotate-0 transition-transform duration-300">
                 <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center">
                    <Leaf className="w-10 h-10 text-success" />
                 </div>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3 font-heading">4. {t('howItWorks.step4')}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">
                {t('howItWorks.step4desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Family Play Section */}
      <section className="py-24 px-4 bg-background relative overflow-hidden">
        <Blob className="absolute top-1/2 right-10" color="var(--secondary)" size={400} />
        <div className="container mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-primary text-primary-foreground rounded-[3rem] p-8 md:p-16 relative overflow-hidden shadow-2xl"
          >
             {/* Background Circles */}
             <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
             <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-black/10 rounded-full blur-3xl"></div>
             
             <FloatingBrick className="absolute bottom-10 right-20 opacity-30" color="white" delay={1} />

            <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
              <div className="order-2 md:order-1">
                 <div className="inline-block bg-white/20 backdrop-blur px-4 py-2 rounded-full font-bold mb-6">
                    👨‍👩‍👧‍👦 {t('home.familyLabel')}
                 </div>
                <h2 className="text-4xl md:text-5xl font-extrabold mb-6 font-heading leading-tight">
                   {t('home.familyTitle')}
                </h2>
                <p className="text-xl opacity-90 mb-10 leading-relaxed">
                  {t('familyPlay.subtitle')}
                </p>
                <Button 
                  asChild
                  size="lg" 
                  className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-6 rounded-full font-black shadow-[0_8px_0_rgba(0,0,0,0.1)] hover:translate-y-1 hover:shadow-none transition-all"
                >
                  <Link href="/products">{t('familyPlay.cta')}</Link>
                </Button>
              </div>
              <div className="order-1 md:order-2 perspective-1000">
                <img 
                  src="/assets/family-play-2.jpg" 
                  alt="Parent helping child build with clay bricks" 
                  className="w-full rounded-2xl shadow-2xl rotate-y-6 hover:rotate-y-0 transition-transform duration-700"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-4 bg-secondary/30 relative">
        <div className="container mx-auto relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold text-center text-foreground mb-16 font-heading">
            {t('home.benefitsTitle')} <span className="text-primary">❤️</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="p-8 text-center bg-white border-none shadow-xl rounded-[2rem] hover:scale-105 transition-transform duration-300">
              <div className="text-6xl mb-6 transform hover:scale-110 transition-transform">🌱</div>
              <h3 className="text-2xl font-bold text-foreground mb-4 font-heading">{t('home.natural')}</h3>
              <p className="text-muted-foreground font-medium">
                {t('home.naturalDesc')}
              </p>
            </Card>

            <Card className="p-8 text-center bg-white border-none shadow-xl rounded-[2rem] hover:scale-105 transition-transform duration-300 relative mt-0 md:-mt-8 z-10">
               <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-white px-4 py-1 rounded-full text-sm font-bold shadow-sm">
                  {t('home.popularPop')}
               </div>
              <div className="text-6xl mb-6 transform hover:scale-110 transition-transform">♻️</div>
              <h3 className="text-2xl font-bold text-foreground mb-4 font-heading">{t('home.reusable')}</h3>
              <p className="text-muted-foreground font-medium">
                {t('home.reusableDesc')}
              </p>
            </Card>

            <Card className="p-8 text-center bg-white border-none shadow-xl rounded-[2rem] hover:scale-105 transition-transform duration-300">
              <div className="text-6xl mb-6 transform hover:scale-110 transition-transform">🧠</div>
              <h3 className="text-2xl font-bold text-foreground mb-4 font-heading">{t('home.eduTitle')}</h3>
              <p className="text-muted-foreground font-medium">
                {t('home.eduDesc')}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-4 bg-background">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4 font-heading">
              {t('home.testimonialsTitle')} <span className="text-secondary-foreground">💬</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              {t('testimonials.subtitle')}
            </p>
          </div>
          <Carousel 
            className="w-full max-w-4xl mx-auto px-6 md:px-12"
            plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
            opts={{ loop: true }}
          >
            <CarouselContent>
              {testimonials.map((testimonial, index) => (
                <CarouselItem key={index}>
                  <Card className="p-10 bg-secondary/20 mx-4 border-none shadow-sm rounded-3xl relative">
                    <div className="absolute top-8 right-10 text-6xl text-primary/10 font-serif">"</div>
                    <div className="flex items-center gap-1 mb-6">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-xl text-foreground mb-8 italic font-medium leading-relaxed">
                      "{testimonial.text[language as keyof typeof testimonial.text]}"
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xl">
                        {testimonial.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-lg">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                           <MapPin className="w-3 h-3" />
                           {testimonial.location}
                        </p>
                      </div>
                    </div>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-0 bg-white hover:bg-white/90 shadow-md border-none hidden md:flex" />
            <CarouselNext className="-right-0 bg-white hover:bg-white/90 shadow-md border-none hidden md:flex" />
          </Carousel>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-24 px-4 bg-background">
        <div className="container mx-auto">
           <div className="max-w-5xl mx-auto bg-black rounded-[2rem] overflow-hidden shadow-2xl relative group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 pointer-events-none"></div>
              <div className="absolute bottom-10 left-10 z-20 text-white">
                 <h3 className="text-3xl font-bold mb-2">{t('home.watchCta')}</h3>
                 <p className="opacity-80">{t('home.watchDesc')}</p>
              </div>
            <div className="relative aspect-video bg-gray-900 cursor-pointer">
              <img 
                src="/assets/family-play-1.jpg" 
                alt="Video thumbnail" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-primary/90 text-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)] backdrop-blur-sm">
                  <Play className="w-10 h-10 ml-2 fill-current" />
                </div>
              </div>
            </div>
           </div>
        </div>
      </section>

      {/* Social Media Feed */}
      <SocialMediaFeed />

      {/* CTA Section */}
      <section className="py-24 px-4 bg-primary text-primary-foreground relative overflow-hidden">
        {/* Wave Top */}
        <div className="absolute top-0 left-0 w-full overflow-hidden leading-none z-10">
           <svg className="relative block w-[calc(110%+1.3px)] h-[30px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
             <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="var(--background)"></path>
           </svg>
        </div>

        <div className="container mx-auto text-center relative z-10 pt-12">
          <h2 className="text-4xl md:text-6xl font-extrabold mb-8 font-heading">
            {t('home.ctaTitle')} 🏗️
          </h2>
          <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto opacity-90 font-medium">
            {t('home.ctaDesc')}
          </p>
          <Button 
            asChild
            size="lg" 
            className="bg-secondary text-secondary-foreground hover:bg-white text-xl px-10 py-8 rounded-full shadow-[0_10px_0_oklch(0.3_0.05_350)] hover:shadow-[0_5px_0_oklch(0.3_0.05_350)] hover:translate-y-1 transition-all active:shadow-none active:translate-y-2 font-black"
          >
            <Link href="/products">{t('home.ctaButton')} 🚀</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};
