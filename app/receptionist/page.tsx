"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function ReceptionistPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/receptionist/dashboard")
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Redirecting...</p>
      </div>
    </div>
  )
}
