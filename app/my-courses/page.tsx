"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/Sidebar"
import { motion } from "framer-motion"
import { BookOpen, Loader2, RefreshCw, AlertCircle } from "lucide-react"
import { courseAPI } from "@/lib/api"

export default function MyCoursesPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [courses, setCourses] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadCourses = async () => {
    try {
      const data = await courseAPI.getAll()
      if (data && data.success && data.courses) {
        setCourses(data.courses)
      } else if (data && Array.isArray(data)) {
        setCourses(data)
      } else {
        setCourses([])
      }
      setError(null)
    } catch (error) {
      console.error("Error loading courses:", error)
      setError("Could not load courses from database")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadCourses()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="lg:ml-72 p-6 md:p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
            <h1 className="text-3xl font-bold gradient-text">My Courses</h1>
            <p className="text-muted-foreground mt-1">View your enrolled courses</p>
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

        {courses.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Courses Found</h3>
            <p className="text-muted-foreground">No courses have been added to the database yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl bg-card border border-border p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-500">
                    {course.credits} Credits
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-1">{course.course_name}</h3>
                <p className="text-sm text-muted-foreground mb-2">{course.course_code}</p>
                <p className="text-sm text-muted-foreground">Department: {course.department}</p>
                <p className="text-sm text-muted-foreground">Semester: {course.semester}</p>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}