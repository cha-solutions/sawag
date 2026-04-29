'use client'

import { ErrorState } from '@/components/admin/ErrorState'
import { useEffect } from 'react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Admin Error Boundary:', error)
  }, [error])

  return (
    <div className="container mx-auto py-20">
      <ErrorState 
        title="Admin Portal Error"
        message="Something went wrong while loading the administrative interface. Our team has been notified."
        error={error}
      />
    </div>
  )
}
