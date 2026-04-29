'use client'

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mail, Phone, MapPin, ShieldCheck, Recycle, Sparkles, Globe } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Footer = () => {
  const { t } = useLanguage();
  const [socials, setSocials] = useState<any[]>([]);

  const handleCopySocialLink = async (link: string, name: string) => {
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied", {
        description: `${name} link copied to clipboard.`,
        duration: 2600,
      });
    } catch {
      toast.error("Failed to copy link");
    }
  };

  useEffect(() => {
    async function fetchSocials() {
      try {
        const res = await fetch('/api/admin/settings/socials');
        const data = await res.json();
        if (data && data.socials) {
          setSocials(data.socials);
        }
      } catch {
        console.error("Failed to load socials in footer");
      }
    }
    fetchSocials();
  }, []);

  return (
    <div className="relative mt-32">
       {/* Decorative Wave Top (Reversed) */}
       <div className="absolute -top-20 left-0 w-full overflow-hidden leading-none z-10 rotate-180">
          <svg className="relative block w-[calc(110%+1.3px)] h-[50px] md:h-[80px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="oklch(0.45 0.14 220)"></path>
          </svg>
        </div>

    <footer className="relative bg-footer text-footer-foreground pt-24 pb-12 overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 right-10 opacity-10 animate-pulse">
        <svg width="100" height="100" viewBox="0 0 100 100" fill="currentColor">
          <circle cx="50" cy="50" r="40" />
        </svg>
      </div>
      <div className="absolute bottom-20 left-10 opacity-10 animate-bounce delay-700">
        <svg width="80" height="80" viewBox="0 0 100 100" fill="currentColor">
          <path d="M50 0 L100 100 L0 100 Z" />
        </svg>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Newsletter Box */}
        <div className="bg-primary/90 text-white rounded-3xl p-8 mb-16 relative overflow-hidden shadow-xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
           <div className="grid md:grid-cols-2 gap-8 items-center relative z-10">
              <div>
                <h3 className="text-3xl font-heading font-bold mb-2">{t('footer.newsletterTitle')}</h3>
                <p className="opacity-90">{t('footer.newsletterDesc')}</p>
              </div>
              <div className="flex gap-2">
                <Input 
                  placeholder={t('footer.emailPlaceholder')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 rounded-full py-6"
                />
                <Button className="bg-white text-primary hover:bg-white/90 rounded-full px-8 font-bold">
                  {t('footer.subscribe')}
                </Button>
              </div>
           </div>
           {/* Pattern */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        </div>

        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-4 block transform hover:scale-105 transition-transform origin-left">
               <img 
                 src="/logos/logo.svg" 
                 alt="N'junior Logo" 
                 className="h-28 md:h-36 w-auto object-contain drop-shadow-md brightness-0 invert" 
               />
            </Link>
            <p className="opacity-70 mb-6 leading-relaxed">
              {t('footer.tagline')}
            </p>
            <div className="flex flex-wrap gap-4">
              {socials.map((social) => (
                <button
                  key={social.id}
                  type="button"
                  onClick={() => handleCopySocialLink(social.link, social.name)}
                  className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors hover:scale-110">
                  {social.logo_name?.startsWith('/') ? (
                     <img src={social.logo_name} alt={social.name} className="w-6 h-6 object-contain brightness-0 invert" />
                  ) : (
                     <Globe className="w-5 h-5 text-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-primary mb-6 text-lg">{t('footer.quickLinks')}</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="opacity-70 hover:text-primary transition-colors">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link href="/products" className="opacity-70 hover:text-primary transition-colors">
                  {t('nav.products')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="opacity-70 hover:text-primary transition-colors">
                  {t('nav.about')}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="opacity-70 hover:text-primary transition-colors">
                  {t('faq.title')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-primary mb-6 text-lg">{t('footer.contact')}</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 opacity-70">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0 text-primary" />
                <span>{t('footer.location')}</span>
              </li>
              <li className="flex items-center gap-3 opacity-70">
                <Phone className="w-5 h-5 flex-shrink-0 text-primary" />
                <span>+213 555 123 456</span>
              </li>
              <li className="flex items-center gap-3 opacity-70">
                <Mail className="w-5 h-5 flex-shrink-0 text-primary" />
                <span>support@n-junior.com</span>
              </li>
            </ul>
          </div>
          
            {/* Trust Section */}
            <div>
              <h3 className="font-bold text-primary mb-6 text-lg">{t('footer.ourPromise')}</h3>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 opacity-80">
                  <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-sm">{t('footer.safeMaterials')}</span>
                </li>
                <li className="flex items-center gap-3 opacity-80">
                  <Recycle className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-sm">{t('footer.ecoFriendly')}</span>
                </li>
                <li className="flex items-center gap-3 opacity-80">
                  <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-sm">{t('footer.educational')}</span>
                </li>
              </ul>
            </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="opacity-50 text-sm">
            © 2026 N'junior. {t('footer.rights')}
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/privacy-policy" className="opacity-50 hover:text-primary transition-colors">
              {t('footer.privacy')}
            </Link>
            <Link href="/terms" className="opacity-50 hover:text-primary transition-colors">
              {t('footer.terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
    </div>
  );
};
