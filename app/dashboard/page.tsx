"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/Sidebar"
import { motion } from "framer-motion"
import { GraduationCap, BookOpen, Calendar, Award, RefreshCw, AlertCircle } from "lucide-react"
import { dashboardAPI, studentAPI } from "@/lib/api"

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({
    total_students: 0,
    total_teachers: 0,
    total_courses: 0,
  })
  const [studentData, setStudentData] = useState<any>(null)

  const loadDashboardData = async () => {
    try {
      // Load real stats from database
      const data = await dashboardAPI.getStats()
      if (data && data.total_students !== undefined) {
        setStats({
          total_students: data.total_students || 0,
          total_teachers: data.total_teachers || 0,
          total_courses: data.total_courses || 0,
        })
      }
      
      // Load real student data (in future when student login is implemented)
      // This will come from API based on logged-in student ID
      
      setError(null)
    } catch (error) {
      console.error("Error loading dashboard:", error)
      setError("Could not load data from server")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadDashboardData()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="lg:ml-72 p-6 md:p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-72 p-6 md:p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome to UniPro ERP System</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Real Stats from Database */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="rounded-2xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-blue-500/10">
                <GraduationCap className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <h3 className="text-3xl font-bold">{stats.total_students}</h3>
            <p className="text-muted-foreground text-sm mt-1">Total Students</p>
          </div>

          <div className="rounded-2xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-purple-500/10">
                <Award className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <h3 className="text-3xl font-bold">{stats.total_teachers}</h3>
            <p className="text-muted-foreground text-sm mt-1">Total Teachers</p>
          </div>

          <div className="rounded-2xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-green-500/10">
                <BookOpen className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <h3 className="text-3xl font-bold">{stats.total_courses}</h3>
            <p className="text-muted-foreground text-sm mt-1">Total Courses</p>
          </div>

          <div className="rounded-2xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-orange-500/10">
                <Calendar className="w-6 h-6 text-orange-500" />
              </div>
            </div>
            <h3 className="text-3xl font-bold">--</h3>
            <p className="text-muted-foreground text-sm mt-1">My Attendance</p>
          </div>
        </div>

        {/* Real Data Message */}
        <div className="rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">System Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <div className="flex-1">
                <p className="font-medium">Database Connected</p>
                <p className="text-sm text-muted-foreground">Real data from MySQL database</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <div className="flex-1">
                <p className="font-medium">Total Records in Database</p>
                <p className="text-sm text-muted-foreground">Students: {stats.total_students} | Teachers: {stats.total_teachers} | Courses: {stats.total_courses}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}