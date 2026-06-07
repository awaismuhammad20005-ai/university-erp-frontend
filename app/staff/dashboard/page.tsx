"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { StaffSidebar } from "../components/StaffSidebar"
import { GraduationCap, Users, BookOpen, Calendar, RefreshCw } from "lucide-react"
import { dashboardAPI } from "@/lib/api"

export default function StaffDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userName, setUserName] = useState("")
  const [userRole, setUserRole] = useState("")
  const [stats, setStats] = useState({
    total_students: 0,
    total_teachers: 0,
    total_courses: 0,
  })

  useEffect(() => {
    setUserName(localStorage.getItem("userName") || "Staff User")
    setUserRole(localStorage.getItem("userRole") || "admin")
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const data = await dashboardAPI.getStats()
      if (data && data.total_students !== undefined) {
        setStats({
          total_students: data.total_students || 0,
          total_teachers: data.total_teachers || 0,
          total_courses: data.total_courses || 0,
        })
      }
    } catch (error) {
      console.error("Error loading stats:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StaffSidebar />
      <div className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Welcome back, {userName}! ({userRole === "admin" ? "Administrator" : "Teacher"})
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-blue-500/10 w-fit mb-4">
              <GraduationCap className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-3xl font-bold">{stats.total_students}</h3>
            <p className="text-gray-500 text-sm mt-1">Total Students</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-green-500/10 w-fit mb-4">
              <Users className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="text-3xl font-bold">{stats.total_teachers}</h3>
            <p className="text-gray-500 text-sm mt-1">Total Teachers</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-purple-500/10 w-fit mb-4">
              <BookOpen className="w-6 h-6 text-purple-500" />
            </div>
            <h3 className="text-3xl font-bold">{stats.total_courses}</h3>
            <p className="text-gray-500 text-sm mt-1">Total Courses</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-yellow-500/10 w-fit mb-4">
              <Calendar className="w-6 h-6 text-yellow-500" />
            </div>
            <h3 className="text-3xl font-bold">94%</h3>
            <p className="text-gray-500 text-sm mt-1">Today's Attendance</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/students" className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all">
            <div className="p-3 rounded-xl bg-blue-500/10 w-fit mb-4"><GraduationCap className="w-6 h-6 text-blue-500" /></div>
            <h3 className="text-lg font-semibold mb-2">Student Management</h3>
            <p className="text-sm text-gray-500">Add, edit, and manage students</p>
          </Link>
          <Link href="/teachers" className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all">
            <div className="p-3 rounded-xl bg-green-500/10 w-fit mb-4"><Users className="w-6 h-6 text-green-500" /></div>
            <h3 className="text-lg font-semibold mb-2">Teacher Management</h3>
            <p className="text-sm text-gray-500">Manage faculty members</p>
          </Link>
          <Link href="/attendance" className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all">
            <div className="p-3 rounded-xl bg-yellow-500/10 w-fit mb-4"><Calendar className="w-6 h-6 text-yellow-500" /></div>
            <h3 className="text-lg font-semibold mb-2">Attendance</h3>
            <p className="text-sm text-gray-500">Mark and view attendance</p>
          </Link>
        </div>
      </div>
    </div>
  )
}