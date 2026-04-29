'use client'

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export const AdminFooter = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-8 bg-white border-t border-muted mt-12">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary font-heading">N'junior</span>
          <p className="text-sm text-muted-foreground font-medium">
            © {currentYear} {t('footer.rights') || "All rights reserved."}
          </p>
        </div>
        
        <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
          <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Powered by</span>
          <a href="https://chasolutions.tech/" target="_blank" rel="noopener noreferrer" className="flex items-center">
            <img 
              src="/logo-cha-solutions.svg" 
              alt="CHA SOLUTIONS Logo" 
              className="h-5 w-auto"
            />
          </a>
        </div>
      </div>
    </footer>
  );
};
