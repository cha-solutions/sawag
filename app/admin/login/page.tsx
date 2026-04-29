'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useLoading } from '@/contexts/LoadingContext'
import { Card } from '@/components/ui/card'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { isLoading, startLoading, stopLoading } = useLoading()
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    startLoading()

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        throw error
      }

      toast.success('Welcome back! 🔐')
      router.push('/admin/orders')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed')
    } finally {
      stopLoading()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse delay-700"></div>

      <Card className="w-full max-w-md p-8 shadow-2xl border-white/50 bg-white/80 backdrop-blur">
        <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-primary" />
            </div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Admin Portal</h1>
          <p className="text-muted-foreground mt-2">Secure access for N'Junior staff</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@njunior.dz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-white"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full py-6 font-bold text-lg rounded-xl transition-all hover:scale-[1.02]" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Verifying...
              </>
            ) : (
              'Login to Dashboard 🚀'
            )}
          </Button>
        </form>
      </Card>
      
      <div className="absolute bottom-8 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} N'Junior. Authorized personnel only.
      </div>
    </div>
  )
}
