"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { motion } from "framer-motion"
import { Search, UserPlus, Loader2, RefreshCw, Mail, Phone, BookOpen, Edit, Trash2 } from "lucide-react"
import { teacherAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function TeachersPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [teachers, setTeachers] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [userRole, setUserRole] = useState<string>("admin")

  useEffect(() => {
    const role = localStorage.getItem("userRole") || "admin"
    setUserRole(role)
    loadTeachers()
  }, [])

  const loadTeachers = async () => {
    try {
      const data = await teacherAPI.getAll()
      if (data && data.success && data.teachers) {
        setTeachers(data.teachers)
      } else if (data && Array.isArray(data)) {
        setTeachers(data)
      } else {
        setTeachers([])
      }
    } catch (error) {
      console.error("Error loading teachers:", error)
      toast.error("Failed to load teachers")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadTeachers()
  }

  const filteredTeachers = teachers.filter(teacher =>
    teacher.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    teacher.teacher_id?.toLowerCase().includes(search.toLowerCase()) ||
    teacher.email?.toLowerCase().includes(search.toLowerCase()) ||
    teacher.department?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <StaffSidebar />
        <main className="ml-64 p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StaffSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Teachers</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {userRole === "admin" ? "Manage all faculty members" : "View faculty members"}
            </p>
          </div>
          <div className="flex gap-3">
            {userRole === "admin" && (
              <button
                onClick={() => window.location.href = "/admin_teacher_signup.php"}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                Add Teacher
              </button>
            )}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, ID, email or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Teachers Grid */}
        {filteredTeachers.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <UserPlus className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Teachers Found</h3>
            <p className="text-gray-500">
              {search ? "No teachers match your search criteria." : "No teachers have been added yet."}
            </p>
            {userRole === "admin" && (
              <button
                onClick={() => window.location.href = "/admin_teacher_signup.php"}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700"
              >
                <UserPlus className="w-4 h-4" />
                Add Your First Teacher
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher, index) => (
              <motion.div
                key={teacher.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                      {teacher.full_name?.charAt(0) || "T"}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{teacher.full_name}</h3>
                      <p className="text-sm text-gray-500">{teacher.teacher_id}</p>
                    </div>
                  </div>
                  {userRole === "admin" && (
                    <button
                      className="p-2 rounded-lg text-red-500 hover:bg-red-100 transition-all"
                      title="Delete Teacher"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4" />
                    <span>{teacher.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <BookOpen className="w-4 h-4" />
                    <span>{teacher.department}</span>
                  </div>
                  {teacher.specialization && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="w-4" />
                      <span>Specialization: {teacher.specialization}</span>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500">
                    Joined: {teacher.joining_date || "N/A"}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Showing {filteredTeachers.length} of {teachers.length} teachers
        </div>
      </main>
    </div>
  )
}