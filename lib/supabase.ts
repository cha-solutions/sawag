import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Helper to create a non-crashing shadow client if variables are missing
const createSafeProxy = () => {
  return new Proxy({}, {
    get: (target, prop) => {
      // Return a function that logs a warning for any method call
      return () => {
        console.warn(`Supabase: Method "${String(prop)}" called but environment variables are missing.`)
        return {
          from: () => createSafeProxy(),
          select: () => createSafeProxy(),
          order: () => createSafeProxy(),
          eq: () => createSafeProxy(),
          single: () => Promise.resolve({ data: null, error: { message: 'Missing Envs' } }),
          subscribe: () => ({ unsubscribe: () => {} }),
          on: () => createSafeProxy(),
          channel: () => createSafeProxy(),
          auth: {
            getUser: () => Promise.resolve({ data: { user: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
          },
          // Added to handle withRetry and other chained calls
          then: (resolve: any) => resolve({ data: null, error: null }),
        } as any
      }
    }
  }) as any
}

// Client-side Supabase client 
// Guarded to prevent SSR crashes if environment variables are missing
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createBrowserClient(supabaseUrl, supabaseAnonKey)
  : createSafeProxy()
  
if (typeof window !== 'undefined' && (!supabaseUrl || !supabaseAnonKey)) {
  console.warn('Supabase environment variables are missing. Some features may not work.')
}

