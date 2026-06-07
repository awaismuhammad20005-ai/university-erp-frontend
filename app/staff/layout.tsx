"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    if (role !== "admin" && role !== "teacher") {
      router.push("/staff")
    }
  }, [router])

  return <>{children}</>
}