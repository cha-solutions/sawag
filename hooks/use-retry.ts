'use client'

import { useCallback } from 'react'

/**
 * A hook that provides a retry wrapper for async functions.
 * Useful for client-side Supabase fetches that might fail due to network flakes.
 */
export function useRetry() {
  const withRetry = useCallback(async <T>(
    fn: () => Promise<{ data: T | null; error: any }>,
    maxRetries = 3,
    delay = 1000
  ): Promise<{ data: T | null; error: any }> => {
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
      console.warn(`[Client Retry] Attempt ${i + 1} failed. Next attempt in ${wait}ms...`)
      await new Promise(resolve => setTimeout(resolve, wait))
    }
    
    return { data: null, error: lastError }
  }, [])

  return { withRetry }
}
