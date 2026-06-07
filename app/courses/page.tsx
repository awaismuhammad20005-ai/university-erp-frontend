"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { motion } from "framer-motion"
import { BookOpen, Loader2, RefreshCw, Search, Plus, X, Edit, Trash2 } from "lucide-react"
import { courseAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function CoursesPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [courses, setCourses] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [userRole, setUserRole] = useState<string>("admin")
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState<any>(null)
  const [formData, setFormData] = useState({
    course_code: "",
    course_name: "",
    credits: "3",
    department: "Computer Science",
    semester: "1"
  })

  useEffect(() => {
    const role = localStorage.getItem("userRole") || "admin"
    setUserRole(role)
    loadCourses()
  }, [])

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
    } catch (error) {
      console.error("Error loading courses:", error)
      toast.error("Failed to load courses")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadCourses()
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.course_code || !formData.course_name) {
      toast.error("Please fill all required fields")
      return
    }

    try {
      const response = await fetch("http://localhost/university_erp/api.php?action=add_course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast.success("Course added successfully!")
        setShowAddModal(false)
        setFormData({
          course_code: "",
          course_name: "",
          credits: "3",
          department: "Computer Science",
          semester: "1"
        })
        loadCourses()
      } else {
        toast.error(result.message || "Failed to add course")
      }
    } catch (error) {
      console.error("Error adding course:", error)
      toast.error("Failed to add course")
    }
  }

  const handleDeleteCourse = async (courseId: number, courseName: string) => {
    if (confirm(`Are you sure you want to delete "${courseName}"? This action cannot be undone.`)) {
      try {
        const response = await fetch(`http://localhost/university_erp/api.php?action=delete_course&id=${courseId}`)
        const result = await response.json()
        
        if (result.success) {
          toast.success("Course deleted successfully!")
          loadCourses()
        } else {
          toast.error(result.message || "Failed to delete course")
        }
      } catch (error) {
        console.error("Error deleting course:", error)
        toast.error("Failed to delete course")
      }
    }
  }

  const filteredCourses = courses.filter(course =>
    course.course_name?.toLowerCase().includes(search.toLowerCase()) ||
    course.course_code?.toLowerCase().includes(search.toLowerCase()) ||
    course.department?.toLowerCase().includes(search.toLowerCase())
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
            <h1 className="text-3xl font-bold gradient-text">Courses</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {userRole === "admin" ? "Manage all courses" : "View and manage courses"}
            </p>
          </div>
          <div className="flex gap-3">
            {(userRole === "admin" || userRole === "teacher") && (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Course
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
              placeholder="Search by course name, code or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Courses Found</h3>
            <p className="text-gray-500">
              {search ? "No courses match your search criteria." : "No courses have been added yet."}
            </p>
            {(userRole === "admin" || userRole === "teacher") && (
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700"
              >
                <Plus className="w-4 h-4" />
                Add Your First Course
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all relative"
              >
                <div className="p-3 rounded-xl bg-purple-500/10 w-fit mb-4">
                  <BookOpen className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-lg font-semibold mb-1">{course.course_name}</h3>
                <p className="text-sm text-gray-500">{course.course_code}</p>
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500">Department: {course.department}</p>
                  <p className="text-sm text-gray-500">Semester: {course.semester}</p>
                  <p className="text-sm text-gray-500">Credits: {course.credits}</p>
                </div>
                {(userRole === "admin" || userRole === "teacher") && (
                  <button
                    onClick={() => handleDeleteCourse(course.id, course.course_name)}
                    className="absolute top-4 right-4 p-1 rounded-full text-red-500 hover:bg-red-100 transition-all"
                    title="Delete Course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Add Course Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <h2 className="text-xl font-bold gradient-text">Add New Course</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddCourse} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Course Code *</label>
                  <input
                    type="text"
                    name="course_code"
                    value={formData.course_code}
                    onChange={handleInputChange}
                    placeholder="e.g., CS401"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Course Name *</label>
                  <input
                    type="text"
                    name="course_name"
                    value={formData.course_name}
                    onChange={handleInputChange}
                    placeholder="e.g., Advanced Web Development"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Credits</label>
                  <select
                    name="credits"
                    value={formData.credits}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="1">1 Credit</option>
                    <option value="2">2 Credits</option>
                    <option value="3">3 Credits</option>
                    <option value="4">4 Credits</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option>Computer Science</option>
                    <option>Business Administration</option>
                    <option>Engineering</option>
                    <option>Medicine</option>
                    <option>Law</option>
                    <option>Arts</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Semester</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                    <option value="4">Semester 4</option>
                    <option value="5">Semester 5</option>
                    <option value="6">Semester 6</option>
                    <option value="7">Semester 7</option>
                    <option value="8">Semester 8</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium hover:shadow-lg transition-all"
                  >
                    Add Course
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}