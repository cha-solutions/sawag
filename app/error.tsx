'use client'

import { Button } from '@/components/ui/button'
import { RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Root Error Boundary:', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center space-y-8 p-12 bg-white rounded-[3rem] shadow-2xl">
        <div className="text-8xl animate-bounce">🚧</div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black font-heading text-primary">N'Junior is Resting</h1>
          <p className="text-muted-foreground font-medium">
            We're having some technical trouble loading the page. This is usually just a temporary hiccup.
          </p>
        </div>
        
        {error.digest && (
          <div className="p-2 bg-secondary/30 rounded-xl">
             <p className="text-[10px] font-mono opacity-50">Error ID: {error.digest}</p>
          </div>
        )}

        <Button 
          onClick={() => reset()}
          size="lg"
          className="w-full rounded-full bg-primary hover:bg-primary/90 text-white font-bold h-14 text-xl gap-2"
        >
          <RefreshCcw className="w-5 h-5" />
          Refresh Page
        </Button>
      </div>
    </div>
  )
}
