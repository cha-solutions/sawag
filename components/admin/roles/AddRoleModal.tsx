'use client'

import { useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Loader2, ShieldPlus } from 'lucide-react'
import { toast } from 'sonner'

interface AddRoleModalProps {
  onRoleAdded: () => void
}

export function AddRoleModal({ onRoleAdded }: AddRoleModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    code: ''
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from('roles')
        .insert({
          name: formData.name,
          code: formData.code.toLowerCase().replace(/\s+/g, '_')
        })

      if (error) throw error

      toast.success('Role created successfully')
      setOpen(false)
      setFormData({ name: '', code: '' })
      onRoleAdded()
    } catch (error: any) {
      console.error('Error adding role:', error)
      toast.error(error.message || 'Failed to create role')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 rounded-xl h-12 px-6 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
          <Plus className="w-5 h-5" />
          Create Role
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black font-heading flex items-center gap-2">
            <ShieldPlus className="w-6 h-6 text-primary" />
            New System Role
          </DialogTitle>
          <DialogDescription className="font-medium text-muted-foreground">
            Define a new access level for your organization.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-bold">Role Name</Label>
              <Input
                id="name"
                placeholder="e.g. Regional Manager"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-12 rounded-xl bg-muted/5 border-muted/20 focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code" className="text-sm font-bold">Role Code (System Identifier)</Label>
              <Input
                id="code"
                placeholder="e.g. regional_manager"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
                className="h-12 rounded-xl bg-muted/5 border-muted/20 focus:bg-white transition-all font-mono text-sm"
              />
              <p className="text-[10px] text-muted-foreground italic px-1">
                Lowercase, no spaces. Used for programmatic permission checks.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setOpen(false)}
              className="rounded-xl font-bold"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="rounded-xl px-8 font-bold h-12 shadow-lg shadow-primary/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Role'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
