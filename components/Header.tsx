'use client'

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitch } from "./LanguageSwitch";
import { Cart } from "./Cart";
import { Home, Phone, Search, User } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Input } from "./ui/input";

export const Header = () => {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="relative z-50 w-full">
      {/* Top Bar - Pink & Playful */}
      <div className="bg-primary text-primary-foreground py-2 px-4 shadow-sm">
        <div className="container mx-auto flex justify-between items-center text-sm font-bold">
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            <span>+213 555 123 456</span>
          </div>
          <div className="hidden md:flex gap-4">
            <span>🚀 {t('header.freeShipping')}</span>
            <span>⭐ {t('header.rating')}</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className={cn(
        "bg-background transition-all duration-300 relative",
        isHome ? "" : "shadow-md"
      )}>
        <div className="container mx-auto py-4 px-4">
          <div className="flex items-center justify-between gap-4 md:gap-8">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
               <img 
                 src="/logos/logo-inline.svg" 
                 alt="N'junior Logo" 
                 className="h-10 md:h-12 w-auto object-contain drop-shadow-sm" 
               />
            </Link>

            {/* Search Bar (Desktop) */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative">
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('header.searchPlaceholder')}
                className="w-full rounded-full border-2 border-primary/20 bg-secondary/30 pl-6 pr-12 py-6 text-lg focus-visible:ring-primary focus-visible:border-primary"
              />
              <Button 
                type="submit"
                size="icon" 
                className="absolute right-1 top-1 bottom-1 h-auto w-10 rounded-full bg-primary hover:bg-primary/90 text-white"
              >
                <Search className="h-5 w-5" />
              </Button>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                 <LanguageSwitch />
              </div>
              
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-secondary text-foreground">
                <User className="h-6 w-6" />
              </Button>
              
              <div className="relative">
                <Cart />
              </div>
            </div>
          </div>
          
          {/* Mobile Search (Visible on small screens) */}
          <form onSubmit={handleSearch} className="md:hidden mt-4 relative">
             <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('header.searchPlaceholder')}
                className="w-full rounded-full border-2 border-primary/20 bg-secondary/30 pl-4 pr-10 py-5"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
                <Search className="h-5 w-5 text-muted-foreground" />
              </button>
          </form>
        </div>

        {/* Decorative Wave Bottom */}
        <div className="absolute -bottom-4 left-0 w-full overflow-hidden leading-none z-[-1]">
          <svg className="relative block w-[calc(110%+1.3px)] h-[20px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="var(--background)"></path>
          </svg>
        </div>
      </header>
    </div>
  );
};
