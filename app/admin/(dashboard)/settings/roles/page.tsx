'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Lock, Shield, UserCheck, Settings2, Plus, Power, ShieldAlert } from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { AddRoleModal } from '@/components/admin/roles/AddRoleModal'
import { Button } from '@/components/ui/button'

interface Role {
  id: string
  name: string
  code: string
  is_active?: boolean
}

interface Permission {
  id: string
  code: string
  description: string
}

interface RolePermission {
  role_id: string
  permission_id: string
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([])
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const [rolesRes, permsRes, rolePermsRes] = await Promise.all([
      supabase.from('roles').select('*').order('name'),
      supabase.from('permissions').select('*').order('code'),
      supabase.from('role_permissions').select('*')
    ])

    if (rolesRes.data) setRoles(rolesRes.data)
    if (permsRes.data) setPermissions(permsRes.data)
    if (rolePermsRes.data) setRolePermissions(rolePermsRes.data)
    setLoading(false)
  }

  const hasPermission = (roleId: string, permId: string) => {
    return rolePermissions.some(rp => rp.role_id === roleId && rp.permission_id === permId)
  }

  async function togglePermission(roleId: string, permId: string, isChecked: boolean) {
    try {
      if (isChecked) {
        const { error } = await supabase
          .from('role_permissions')
          .insert({ role_id: roleId, permission_id: permId })
        
        if (error) throw error
        setRolePermissions([...rolePermissions, { role_id: roleId, permission_id: permId }])
        toast.success('Permission granted')
      } else {
        const { error } = await supabase
          .from('role_permissions')
          .delete()
          .match({ role_id: roleId, permission_id: permId })

        if (error) throw error
        setRolePermissions(rolePermissions.filter(rp => !(rp.role_id === roleId && rp.permission_id === permId)))
        toast.success('Permission revoked')
      }
    } catch (error: any) {
      console.error('Error toggling permission:', error)
      toast.error('Failed to update permission. Ensure you have Super Admin access.')
    }
  }

  async function toggleRoleStatus(roleId: string, currentStatus: boolean) {
    try {
      const { error } = await supabase
        .from('roles')
        .update({ is_active: !currentStatus })
        .eq('id', roleId)

      if (error) throw error
      
      setRoles(roles.map(r => r.id === roleId ? { ...r, is_active: !currentStatus } : r))
      toast.success(`Role ${!currentStatus ? 'activated' : 'deactivated'}`)
    } catch (error) {
      toast.error('Failed to update role status. Refreshing data...')
      fetchData()
    }
  }

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-40 w-full rounded-[2rem]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-[2rem]" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <AdminPageHeader 
        title="Role Permissions"
        description="Manage granular access levels and define new administrative roles."
        icon={Settings2}
        actions={<AddRoleModal onRoleAdded={fetchData} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {roles.map(role => (
          <Card key={role.id} className={cn(
            "overflow-hidden border-none shadow-2xl transition-all hover:scale-[1.01]",
            role.is_active === false ? "opacity-60 grayscale" : "bg-white/80 backdrop-blur-xl"
          )}>
            <CardHeader className="bg-secondary/10 border-b pb-4">
              <div className="flex items-center justify-between mb-2">
                 <Badge variant="outline" className="bg-background font-mono text-[10px] tracking-widest">{role.code.toUpperCase()}</Badge>
                 <div className="flex items-center gap-2">
                    {role.code !== 'admin' && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className={cn(
                          "h-8 w-8 rounded-full",
                          role.is_active !== false ? "text-success hover:bg-success/10" : "text-muted-foreground hover:bg-muted/10"
                        )}
                        onClick={() => toggleRoleStatus(role.id, role.is_active !== false)}
                      >
                        <Power className="w-4 h-4" />
                      </Button>
                    )}
                    <Shield className="w-5 h-5 text-muted-foreground/50" />
                 </div>
              </div>
              <CardTitle className="text-2xl font-black font-heading">{role.name}</CardTitle>
              <CardDescription className="text-xs font-medium">System access configuration for {role.name}.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-4">
                {permissions.map(perm => (
                  <div key={perm.id} className="flex items-start gap-4 group">
                    <div className="pt-1">
                      <Checkbox 
                        id={`${role.id}-${perm.id}`}
                        checked={hasPermission(role.id, perm.id)}
                        onCheckedChange={(checked: boolean) => togglePermission(role.id, perm.id, checked)}
                        disabled={role.code === 'admin' || role.is_active === false}
                        className="rounded-lg h-5 w-5 border-muted/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                    </div>
                    <div 
                      className={cn(
                        "grid gap-1 leading-none cursor-pointer flex-1",
                        role.code !== 'admin' && role.is_active !== false ? "hover:opacity-80" : "cursor-default"
                      )} 
                      onClick={() => role.code !== 'admin' && role.is_active !== false && togglePermission(role.id, perm.id, !hasPermission(role.id, perm.id))}
                    >
                      <label 
                        htmlFor={`${role.id}-${perm.id}`}
                        className="text-sm font-black flex items-center gap-2 cursor-pointer"
                      >
                        {perm.code}
                        {role.code === 'admin' && (
                          <Badge variant="secondary" className="text-[8px] h-3 px-1 bg-amber-100 text-amber-700 border-amber-200 font-black">
                             LOCKED
                          </Badge>
                        )}
                      </label>
                      <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                        {perm.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-[2.5rem] bg-amber-50 border border-amber-200 p-8 flex flex-col md:flex-row items-center gap-6 shadow-xl shadow-amber-900/5">
         <div className="w-16 h-16 rounded-[1.5rem] bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <ShieldAlert className="w-8 h-8" />
         </div>
         <div className="space-y-1">
            <h4 className="text-lg font-black text-amber-900">Administrative Security Note</h4>
            <p className="text-amber-800/80 text-sm font-medium leading-relaxed">
              Super Admins are hard-coded to maintain all system permissions at all times to prevent accidental lockout. 
              Custom roles can be activated or deactivated instantly to adjust team access.
            </p>
         </div>
      </div>
    </div>
  )
}
