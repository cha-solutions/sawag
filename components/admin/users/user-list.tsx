'use client'

import { useState, useEffect, useMemo } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Profile, UserRole } from '@/types/task-management'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { 
  Search, 
  User, 
  Users,
  Shield, 
  Mail, 
  Calendar, 
  ArrowUpDown, 
  Filter, 
  Download, 
  MoreHorizontal,
  Phone,
  MapPin
} from 'lucide-react'
import { usePermissions } from '@/hooks/use-permissions'
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { Parser } from 'json2csv'
import { AddUserModal } from './AddUserModal'
import { AdminPageHeader } from '../AdminPageHeader'

export function UserList() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { role: currentUserRole, hasPermission } = usePermissions()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchProfiles()
  }, [])

  async function fetchProfiles() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProfiles(data || [])
    } catch (error) {
      console.error('Error fetching profiles:', error)
      toast.error('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  async function updateRule(userId: string, newRole: UserRole) {
    if (!hasPermission('users:manage')) return

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error

      // Optimistic update
      setProfiles(profiles.map(p => 
        p.id === userId ? { ...p, role: newRole } : p
      ))
      toast.success('User role updated')
    } catch (error) {
      console.error('Error updating role:', error)
      toast.error('Failed to update role')
      fetchProfiles()
    }
  }

  const exportToCSV = () => {
    try {
      const data = profiles.map(p => ({
        Name: p.full_name,
        Email: p.email,
        Role: p.role,
        Phone: p.phone || 'N/A',
        Gender: p.gender || 'N/A',
        Address: p.address || 'N/A',
        Joined: new Date(p.created_at).toLocaleDateString()
      }))

      const parser = new Parser()
      const csv = parser.parse(data)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.setAttribute("href", url)
      link.setAttribute("download", `users_export_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast.success("Users exported successfully")
    } catch (err) {
      console.error(err)
      toast.error("Failed to export users")
    }
  }

  const filteredProfiles = useMemo(() => {
     return profiles.filter(profile => 
        profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
  }, [profiles, searchTerm])

  const paginatedProfiles = filteredProfiles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )
  const totalPages = Math.ceil(filteredProfiles.length / itemsPerPage)

  const stats = useMemo(() => {
    return {
      total: profiles.length,
      admins: profiles.filter(p => p.role === 'admin').length,
      managers: profiles.filter(p => p.role === 'manager').length,
      members: profiles.filter(p => p.role === 'member').length
    }
  }, [profiles])

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading team members...</div>

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <AdminPageHeader 
        title="Team Management"
        description="Manage granular access levels and invite your colleagues."
        icon={Users}
        actions={
          <div className="flex flex-wrap items-center gap-3">
             <div className="bg-primary/5 text-primary border border-primary/10 rounded-xl px-4 h-12 font-black text-xs flex items-center justify-center gap-2">
                <Shield className="w-4 h-4" />
                Admins: {stats.admins}
             </div>
             <AddUserModal onUserAdded={fetchProfiles} />
             <Button 
               variant="outline" 
               onClick={exportToCSV} 
               className="gap-2 rounded-xl h-12 border-muted/20 hover:bg-muted/5 text-muted-foreground font-bold"
             >
                <Download className="h-4 w-4" />
                Export
             </Button>
          </div>
        }
      />

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl overflow-hidden">
         <div className="p-6 border-b flex flex-col md:flex-row gap-4 justify-between items-center bg-muted/5">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search users by name or email..." 
              className="pl-10 rounded-full bg-white border-muted/20"
              value={searchTerm}
              onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
              }}
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Showing {filteredProfiles.length} Members
          </div>
        </div>

        <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/50 border-b">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-6 py-4">User</TableHead>
              <TableHead className="px-6 py-4">Contact</TableHead>
              <TableHead className="px-6 py-4">Role</TableHead>
              <TableHead className="px-6 py-4">Joined Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProfiles.map((profile) => (
              <TableRow key={profile.id} className="group hover:bg-muted/5 transition-colors border-b last:border-0">
                <TableCell className="px-6 py-5">
                   <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                        <AvatarImage src={profile.avatar_url || ''} />
                        <AvatarFallback className="bg-primary/10 text-primary font-black">
                            {profile.full_name?.substring(0, 2).toUpperCase() || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <div className="font-bold text-foreground">{profile.full_name || 'Anonymous'}</div>
                        <div className="text-[10px] text-muted-foreground font-mono uppercase">ID: {profile.id.slice(0, 6)}</div>
                    </div>
                   </div>
                </TableCell>
                <TableCell className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                            <Mail className="w-3 h-3 text-muted-foreground" />
                            {profile.email}
                        </div>
                        {profile.phone && (
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {profile.phone}
                          </div>
                        )}
                        {profile.address && (
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60 italic line-clamp-1">
                              <MapPin className="w-3 h-3" />
                              {profile.address}
                          </div>
                        )}
                    </div>
                </TableCell>
                <TableCell className="px-6 py-5">
                  {hasPermission('users:manage') ? (
                    <Select 
                      defaultValue={profile.role} 
                      onValueChange={(value) => updateRule(profile.id, value as UserRole)}
                    >
                      <SelectTrigger className="w-[130px] h-9 rounded-lg border-muted/20 bg-muted/5 font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin" className="font-medium text-purple-600">
                             <div className="flex items-center gap-2"><Shield className="w-3 h-3"/> Admin</div>
                        </SelectItem>
                        <SelectItem value="manager" className="font-medium text-blue-600">
                             <div className="flex items-center gap-2"><User className="w-3 h-3"/> Manager</div>
                        </SelectItem>
                        <SelectItem value="member" className="font-medium text-slate-600">
                             <div className="flex items-center gap-2"><User className="w-3 h-3"/> Member</div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="secondary" className={`gap-1 px-3 py-1 font-bold uppercase text-[10px] ${
                        profile.role === 'admin' ? 'bg-purple-100 text-purple-700' : 
                        profile.role === 'manager' ? 'bg-blue-100 text-blue-700' : 
                        'bg-slate-100 text-slate-700'
                    }`}>
                      {profile.role === 'admin' && <Shield className="w-3 h-3" />}
                      {profile.role}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="px-6 py-5">
                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {new Date(profile.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                      })}
                   </div>
                </TableCell>
              </TableRow>
            ))}
             {paginatedProfiles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-48 text-center bg-muted/5">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Filter className="w-12 h-12 opacity-20" />
                      <p className="font-medium">No users found</p>
                      <Button variant="link" size="sm" onClick={() => setSearchTerm('')}>Clear search</Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
        </div>

        {/* Pagination */ }
        {totalPages > 1 && (
            <div className="p-6 border-t flex items-center justify-between bg-white">
            <div className="text-sm font-medium text-muted-foreground">
                Page <span className="font-black text-foreground">{currentPage}</span> of <span className="font-black text-foreground">{totalPages}</span>
                <span className="mx-2 opacity-20">|</span>
                Total <span className="font-black text-foreground">{filteredProfiles.length}</span> members
            </div>
            <div className="flex items-center gap-2">
                <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl font-bold gap-2"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                >
                Previous
                </Button>
                <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl font-bold gap-2"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                >
                Next
                </Button>
            </div>
            </div>
        )}
      </Card>
    </div>
  )
}
