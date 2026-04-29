import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Helper to create a non-crashing shadow client if variables are missing
const createSafeProxy = (errorMsg: string) => {
  return new Proxy({}, {
    get: (target, prop) => {
      if (prop === 'auth') return {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      }
      return () => {
        console.error(`Supabase Server: ${errorMsg}. Method "${String(prop)}" called.`)
        return {
          from: () => createSafeProxy(errorMsg),
          select: () => createSafeProxy(errorMsg),
          order: () => createSafeProxy(errorMsg),
          eq: () => createSafeProxy(errorMsg),
          single: () => Promise.resolve({ data: null, error: { message: errorMsg } }),
          limit: () => createSafeProxy(errorMsg),
          lt: () => createSafeProxy(errorMsg),
          // Chained then for withRetry
          then: (resolve: any) => resolve({ data: null, error: { message: errorMsg } }),
        } as any
      }
    }
  }) as any
}

export async function createClientServer() {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase environment variables are missing')
    return createSafeProxy('Missing Supabase environment variables')
  }

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        // Cookies can only be modified in a Server Action or Route Handler
        set(name: string, value: string, options: CookieOptions) {
            try {
                cookieStore.set({ name, value, ...options })
            } catch (error) {
                // The `set` method was called from a Server Component.
                // This can be ignored if you have middleware refreshing
                // user sessions.
            }
        },
        remove(name: string, options: CookieOptions) {
            try {
                cookieStore.set({ name, value: '', ...options })
            } catch (error) {
                // The `delete` method was called from a Server Component.
                // This can be ignored if you have middleware refreshing
                // user sessions.
            }
        },
      },
    }
  )
}

import { createClient } from '@supabase/supabase-js'
import { UserRole } from '@/types/task-management'

export async function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not defined')
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

export async function getServerRole(): Promise<UserRole | null> {
  const supabase = await createClientServer()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role as UserRole || null
}

export async function getServerPermissions(): Promise<string[]> {
  const role = await getServerRole()
  if (!role) return []

  const supabase = await createClientServer()
  
  // Step 1: Get the role record by its code
  const { data: roleData } = await supabase
    .from('roles')
    .select('id')
    .eq('code', role)
    .maybeSingle()

  if (!roleData) return []

  // Step 2: Get all permission codes for this role
  const { data: perms } = await supabase
    .from('role_permissions')
    .select('permissions(code)')
    .eq('role_id', roleData.id)

  if (!perms) return []
  
  return (perms as any[]).map((item: any) => item.permissions?.code).filter(Boolean)
}

export async function hasPermission(permission: string): Promise<boolean> {
  const permissions = await getServerPermissions()
  return permissions.includes(permission)
}

/**
 * Executes a Supabase query with exponential backoff retry logic.
 * Primarily for server-side fetches that might fail due to transient network/DNS issues.
 */
export async function withRetry<T>(
  fn: () => Promise<{ data: T | null; error: any }>,
  maxRetries = 3,
  delay = 1000
): Promise<{ data: T | null; error: any }> {
  let lastError: any = null
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await fn()
      if (!result.error) return result
      
      lastError = result.error
      
      // Don't retry for specific error codes like 401, 403, 404
      if (lastError?.code && ['401', '403', '404', 'PGRST116'].includes(lastError.code)) {
        return result
      }
    } catch (err) {
      lastError = err
    }
    
    // Exponential backoff
    const wait = delay * Math.pow(2, i)
    console.log(`[Supabase Retry] Attempt ${i + 1} failed. Retrying in ${wait}ms...`)
    await new Promise(resolve => setTimeout(resolve, wait))
  }
  
  return { data: null, error: lastError }
}
