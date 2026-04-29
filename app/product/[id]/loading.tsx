import { Skeleton } from "@/components/ui/skeleton"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Card, CardContent } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
            <Skeleton className="h-10 w-32 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Image */}
          <div className="space-y-6">
            <div className="aspect-square overflow-hidden rounded-2xl border-4 border-primary/10 shadow-xl">
               <Skeleton className="w-full h-full" />
            </div>
          </div>
          
          {/* Right Column: Info & Form */}
          <div>
            <Skeleton className="h-10 w-3/4 mb-4 rounded-xl" />
            <div className="flex items-center gap-4 mb-6">
                <Skeleton className="h-8 w-32 rounded-xl" />
                <Skeleton className="h-8 w-24 rounded-full" />
            </div>
            
            {/* Variants */}
            <div className="mb-6 space-y-2">
                <Skeleton className="h-6 w-24 mb-2 rounded-full" />
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-24 rounded-full" />
                    <Skeleton className="h-10 w-24 rounded-full" />
                </div>
            </div>

            <div className="space-y-2 mb-8">
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-2/3 rounded-full" />
            </div>
            
            <Skeleton className="h-14 w-full rounded-full mb-8" />
            
            <div className="space-y-4">
                <Skeleton className="h-40 w-full rounded-2xl" />
                <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
            
            {/* Order Form Skeleton on desktop only to mimic sticky behavior visually? 
                Actually just simple vertical layout is enough for loading state */}
            <div className="mt-8 lg:hidden">
                 <Skeleton className="h-96 w-full rounded-3xl" />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
