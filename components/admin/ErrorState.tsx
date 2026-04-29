'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, RefreshCcw, WifiOff } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface ErrorStateProps {
  title?: string
  message?: string
  error?: any
}

export function ErrorState({ 
  title = "Connection Issue", 
  message = "We're having trouble reaching the database. This is usually transient.",
  error 
}: ErrorStateProps) {
  const router = useRouter()

  return (
    <div className="flex items-center justify-center min-h-[400px] p-4 lg:p-8">
      <Card className="max-w-md w-full border-none shadow-2xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-3xl">
        <div className="bg-red-500 p-8 flex justify-center">
          <div className="bg-white/20 p-4 rounded-full animate-pulse">
            <WifiOff className="w-12 h-12 text-white" />
          </div>
        </div>
        <CardContent className="p-8 text-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black font-heading text-slate-900">{title}</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              {message}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-[10px] font-mono text-red-700 break-all leading-tight">
                {error.message || JSON.stringify(error)}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Button 
                onClick={() => router.refresh()}
                className="w-full h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold gap-2 group transition-all"
            >
              <RefreshCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
              Try Again
            </Button>
            <p className="text-[10px] text-slate-400">
              If the problem persists, please check your internet connection or contact support.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
