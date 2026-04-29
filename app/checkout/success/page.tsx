'use client'

import { useLanguage } from "@/contexts/LanguageContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";

import { Suspense } from "react";

function SuccessContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 12 }}
            className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <CheckCircle className="w-16 h-16 text-success" />
          </motion.div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6">
            Order Confirmed! 🥳
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8">
            Thank you for choosing N'junior. Your order has been placed successfully and is being processed.
          </p>

          <div className="bg-card border-2 border-primary/10 rounded-3xl p-8 mb-12 shadow-inner">
            <div className="flex items-center justify-center gap-4 text-primary font-bold mb-4">
              <Package className="w-6 h-6" />
              <span className="text-lg">Order ID: {orderId?.slice(0, 8).toUpperCase() || 'N/A'}</span>
            </div>
            <p className="text-muted-foreground italic">
              Our team will contact you soon at the provided phone number to confirm delivery details.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="rounded-full px-8 py-6 text-lg shadow-lg">
              <Link href="/products">
                Continue Shopping
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-8 py-6 text-lg">
              <Link href="/">
                Back to Home
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
