"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    if (role !== "student") {
      router.push("/")
    }
  }, [router])

  return <>{children}</>
}