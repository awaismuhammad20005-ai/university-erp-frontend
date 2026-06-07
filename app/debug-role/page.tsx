"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function DebugRolePage() {
  const [role, setRole] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)

  useEffect(() => {
    setRole(localStorage.getItem("userRole"))
    setUserName(localStorage.getItem("userName"))
  }, [])

  const setRoleAndReload = (newRole: string) => {
    localStorage.setItem("userRole", newRole)
    if (newRole === "admin") {
      localStorage.setItem("userName", "System Administrator")
    } else {
      localStorage.setItem("userName", "Teacher User")
    }
    window.location.reload()
  }

  const clearStorage = () => {
    localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Debug: Role Management</h1>
        
        <div className="bg-white rounded-lg p-6 shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Current Role</h2>
          <p className="text-xl font-bold text-purple-600">{role || "Not set"}</p>
          <p className="text-gray-500">User Name: {userName || "Not set"}</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Set Role</h2>
          <div className="flex gap-3">
            <button
              onClick={() => setRoleAndReload("admin")}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Set as Admin
            </button>
            <button
              onClick={() => setRoleAndReload("teacher")}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Set as Teacher
            </button>
            <button
              onClick={clearStorage}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Clear Storage
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <h2 className="text-lg font-semibold mb-3">Navigation</h2>
          <div className="flex flex-col gap-2">
            <Link href="/staff/dashboard" className="text-blue-600 hover:underline">Go to Staff Dashboard</Link>
            <Link href="/staff/transport" className="text-blue-600 hover:underline">Go to Transport Management</Link>
            <Link href="/staff/hostel" className="text-blue-600 hover:underline">Go to Hostel Management</Link>
          </div>
        </div>
      </div>
    </div>
  )
}