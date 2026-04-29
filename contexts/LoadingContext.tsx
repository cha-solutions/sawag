'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useSearchParams } from 'next/navigation';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  startLoading: () => void;
  stopLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const LoadingProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const startLoading = () => setIsLoading(true);
  const stopLoading = () => setIsLoading(false);

  // Stop loading when the URL changes
  useEffect(() => {
    stopLoading();
  }, [pathname, searchParams]);

  // Intercept all internal link clicks to show loader
  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const anchor = target.closest('a');

      if (
        anchor &&
        anchor.href &&
        anchor.href.startsWith(window.location.origin) &&
        !anchor.target &&
        !anchor.hasAttribute('download') &&
        anchor.href !== window.location.href // Don't trigger for same URL
      ) {
        // Only trigger for real page changes, not hash links
        const targetUrl = new URL(anchor.href);
        if (targetUrl.pathname !== window.location.pathname || targetUrl.search !== window.location.search) {
           startLoading();
        }
      }
    };

    window.addEventListener('click', handleAnchorClick);
    return () => window.removeEventListener('click', handleAnchorClick);
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading, setIsLoading, startLoading, stopLoading }}>
      {children}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/30 backdrop-blur-md"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                {/* Outer Ring */}
                <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                {/* Inner Pulse */}
                <div className="absolute inset-0 m-auto w-8 h-8 bg-primary/40 rounded-full animate-pulse" />
              </div>
              <p className="text-primary font-black font-heading text-xl animate-bounce">
                Loading...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};
