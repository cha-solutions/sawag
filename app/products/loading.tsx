import { Skeleton } from "@/components/ui/skeleton"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="flex justify-center mb-12">
           <Skeleton className="h-12 w-64 rounded-xl" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-3xl overflow-hidden bg-card shadow-lg border-none">
               <div className="aspect-[4/3] w-full bg-secondary/30 relative p-4">
                  <Skeleton className="w-full h-full rounded-xl" />
               </div>
               <div className="p-6 space-y-4">
                 <div className="flex justify-between items-start">
                   <Skeleton className="h-6 w-3/2 rounded-full" />
                   <Skeleton className="h-6 w-20 rounded-full" />
                 </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-full rounded-full" />
                    <Skeleton className="h-4 w-2/3 rounded-full" />
                 </div>
                 <div className="flex gap-3 pt-2">
                   <Skeleton className="h-10 flex-1 rounded-full" />
                   <Skeleton className="h-10 w-12 rounded-full" />
                 </div>
               </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}
