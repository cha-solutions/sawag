'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// Create the client once outside the component so it's a stable reference
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function usePermissions() {
  const [permissions, setPermissions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState<string | null>(null)
  const hasFetched = useRef(false)

  useEffect(() => {
    // Guard against double-invocation in React Strict Mode
    if (hasFetched.current) return
    hasFetched.current = true

    async function fetchPermissions() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setPermissions([])
          setRole(null)
          setLoading(false)
          return
        }

        // 1. Get user role from profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle()

        if (profileError || !profile) {
          setLoading(false)
          return
        }

        setRole(profile.role)

        // 2. Get permissions for this role — use a simple join without !inner filter
        //    which causes 406 errors in some PostgREST versions
        const { data: roleData } = await supabase
          .from('roles')
          .select('id')
          .eq('code', profile.role)
          .maybeSingle()

        if (roleData) {
          const { data: perms } = await supabase
            .from('role_permissions')
            .select('permissions(code)')
            .eq('role_id', roleData.id)

          if (perms) {
            setPermissions(
              (perms as any[])
                .map(p => p.permissions?.code)
                .filter(Boolean)
            )
          }
        }
      } catch (error) {
        console.error('Error fetching permissions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPermissions()
  }, []) // Empty deps — supabase is now a module-level stable reference

  const hasPermission = useMemo(() => {
    return (perm: string) => permissions.includes(perm)
  }, [permissions])

  return { 
    permissions, 
    role, 
    loading, 
    hasPermission,
    isAdmin: role === 'admin',
    isManager: role === 'admin' || role === 'manager'
  }
}
