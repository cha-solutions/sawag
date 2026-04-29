'use client'

import { useState } from 'react'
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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { UserPlus, Loader2, Shield, User, UserCheck, Phone, MapPin, Users } from 'lucide-react'
import { UserRole } from '@/types/task-management'
import { toast } from 'sonner'

interface AddUserModalProps {
  onUserAdded: () => void
}

export function AddUserModal({ onUserAdded }: AddUserModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'member' as UserRole,
    phone: '',
    address: '',
    gender: 'male' as 'male' | 'female'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create user')
      }

      toast.success('Welcome aboard! New member added. 🚀')
      setIsOpen(false)
      setFormData({ 
        full_name: '', 
        email: '', 
        password: '', 
        role: 'member',
        phone: '',
        address: '',
        gender: 'male'
      })
      onUserAdded()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 rounded-xl h-12 px-6 font-black bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
          <UserPlus className="w-5 h-5" />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto rounded-[2rem] border-none shadow-2xl">
        <DialogHeader className="pb-4 border-b sticky top-0 bg-white z-10">
          <DialogTitle className="text-2xl font-black font-heading flex items-center gap-2">
             <UserPlus className="w-6 h-6 text-primary" /> Invite Member
          </DialogTitle>
          <DialogDescription>
            Add a new colleague to the N'Junior administrative portal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name" className="text-sm font-bold">Full Name</Label>
              <Input
                id="full_name"
                placeholder="e.g. Salim El-Fassi"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
                className="rounded-xl border-muted/20 bg-muted/5 h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-bold">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@n-junior.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="rounded-xl border-muted/20 bg-muted/5 h-12"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-bold">Initial Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                className="rounded-xl border-muted/20 bg-muted/5 h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-bold flex items-center gap-2">
                <Phone className="w-3 h-3" /> Phone Number
              </Label>
              <Input
                id="phone"
                placeholder="05XX XX XX XX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="rounded-xl border-muted/20 bg-muted/5 h-12"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gender" className="text-sm font-bold flex items-center gap-2">
                <Users className="w-3 h-3" /> Gender
              </Label>
              <Select 
                value={formData.gender} 
                onValueChange={(value: any) => setFormData({ ...formData, gender: value })}
              >
                <SelectTrigger className="h-12 rounded-xl border-muted/20 bg-muted/5">
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-xl">
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-sm font-bold flex items-center gap-2">
                <Shield className="w-3 h-3" /> Role
              </Label>
              <Select 
                value={formData.role} 
                onValueChange={(value) => setFormData({ ...formData, role: value as UserRole })}
              >
                <SelectTrigger className="h-12 rounded-xl border-muted/20 bg-muted/5">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-xl">
                  <SelectItem value="admin" className="font-bold text-purple-600">Admin</SelectItem>
                  <SelectItem value="manager" className="font-bold text-blue-600">Manager</SelectItem>
                  <SelectItem value="member" className="font-bold text-slate-600">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="text-sm font-bold flex items-center gap-2">
              <MapPin className="w-3 h-3" /> Physical Address
            </Label>
            <Textarea
              id="address"
              placeholder="Full address (Street, City, Wilaya)..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="rounded-xl border-muted/20 bg-muted/5 min-h-[80px]"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full h-14 rounded-2xl font-black text-lg transition-all hover:scale-[1.02] shadow-lg shadow-primary/20">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Onboarding Member...
              </>
            ) : (
              'Create Employee Profile ✨'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
