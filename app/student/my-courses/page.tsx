"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { BookOpen, Loader2, RefreshCw, CheckCircle, Plus, X, Search, AlertCircle, User } from "lucide-react"
import toast from "react-hot-toast"

export default function StudentMyCoursesPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([])
  const [availableCourses, setAvailableCourses] = useState<any[]>([])
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false)
  const [search, setSearch] = useState("")
  const [studentId, setStudentId] = useState("")
  const [studentData, setStudentData] = useState<any>(null)
  const [debugInfo, setDebugInfo] = useState("")

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    if (id) {
      loadData()
    } else {
      setLoading(false)
      setDebugInfo("No student ID found. Please login again.")
    }
  }, [])

  const loadData = async () => {
    if (!studentId) {
      setLoading(false)
      return
    }

    setDebugInfo("Loading courses...")
    
    try {
      // Get student data
      const studentRes = await fetch(`http://localhost/university_erp/api.php?action=get_student_by_id&student_id=${studentId}`)
      const studentDataRes = await studentRes.json()
      if (studentDataRes.success && studentDataRes.student) {
        setStudentData(studentDataRes.student)
        setDebugInfo(`Student: ${studentDataRes.student.program} - Semester ${studentDataRes.student.semester}`)
      }

      // Get enrolled courses
      const enrolledRes = await fetch(`http://localhost/university_erp/api.php?action=get_my_enrolled_courses&student_id=${studentId}`)
      const enrolledData = await enrolledRes.json()
      if (enrolledData.success && enrolledData.enrollments) {
        setEnrolledCourses(enrolledData.enrollments)
      }

      // Get available courses
      const availableRes = await fetch(`http://localhost/university_erp/api.php?action=get_available_courses&student_id=${studentId}`)
      const availableData = await availableRes.json()
      
      console.log("Available courses response:", availableData)
      
      if (availableData.success && availableData.courses) {
        const enrolledIds = enrolledData.enrollments?.map((e: any) => e.course_id) || []
        const available = availableData.courses.filter((c: any) => !enrolledIds.includes(c.id))
        setAvailableCourses(available)
        setDebugInfo(`${available.length} courses available to enroll`)
      } else {
        setDebugInfo(availableData.message || "No courses available")
      }
    } catch (error) {
      console.error("Error:", error)
      setDebugInfo("Error loading data")
      toast.error("Failed to load courses")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const enrollInCourse = async (course: any) => {
    try {
      const response = await fetch("http://localhost/university_erp/api.php?action=enroll_student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: studentId,
          course_id: course.id
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast.success(`Enrolled in ${course.subject_name}`)
        setShowEnrollmentModal(false)
        loadData()
      } else {
        toast.error(result.message || "Failed to enroll")
      }
    } catch (error) {
      toast.error("Failed to enroll")
    }
  }

  const dropCourse = async (courseId: number, courseName: string) => {
    if (confirm(`Are you sure you want to drop ${courseName}?`)) {
      const response = await fetch(`http://localhost/university_erp/api.php?action=drop_course&student_id=${studentId}&course_id=${courseId}`)
      const result = await response.json()
      if (result.success) {
        toast.success(`Dropped ${courseName}`)
        loadData()
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <StudentSidebar />
        <main className="ml-64 p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">My Courses</h1>
            <p className="text-gray-500 text-sm mt-1">{debugInfo}</p>
            {studentData && (
              <p className="text-sm text-blue-600 mt-1">
                Program: {studentData.program} | Semester: {studentData.semester}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowEnrollmentModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700"
            >
              <Plus className="w-4 h-4" />
              Enroll in Course
            </button>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Enrolled Courses */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Currently Enrolled ({enrolledCourses.length})
          </h2>
          {enrolledCourses.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border">
              <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Courses Enrolled</h3>
              <p className="text-gray-500">Click "Enroll in Course" to add courses.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((course, index) => (
                <div key={index} className="bg-white dark:bg-gray-900 rounded-2xl p-6 border relative">
                  <div className="p-3 rounded-xl bg-green-500/10 w-fit mb-4">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  <h3 className="text-lg font-semibold">{course.course_name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{course.course_code}</p>
                  {course.teacher_name && (
                    <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                      <User className="w-4 h-4" /> Instructor: {course.teacher_name}
                    </p>
                  )}
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-500">Semester {course.semester}</p>
                    <p className="text-xs text-green-600 mt-2">Enrolled on: {course.enrolled_date}</p>
                  </div>
                  <button
                    onClick={() => dropCourse(course.course_id, course.course_name)}
                    className="absolute top-4 right-4 p-1 rounded-full text-red-500 hover:bg-red-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Enrollment Modal */}
        {showEnrollmentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold gradient-text">Available Courses</h2>
                <button onClick={() => setShowEnrollmentModal(false)} className="text-gray-500">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-4 border-b">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border"
                  />
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[50vh]">
                {availableCourses.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500">No courses available for enrollment</p>
                    <p className="text-xs text-gray-400 mt-2">
                      Make sure teachers have created courses for your program and semester.
                    </p>
                    <p className="text-xs text-gray-400">
                      Your Program: {studentData?.program} | Semester: {studentData?.semester}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availableCourses
                      .filter(course => 
                        course.subject_name?.toLowerCase().includes(search.toLowerCase()) ||
                        course.subject_code?.toLowerCase().includes(search.toLowerCase())
                      )
                      .map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-4 rounded-xl border hover:bg-gray-50 transition-all">
                          <div>
                            <h3 className="font-semibold">{course.subject_name}</h3>
                            <p className="text-sm text-gray-500">{course.subject_code}</p>
                            <p className="text-xs text-gray-400">{course.program} | Semester {course.semester}</p>
                            <p className="text-xs text-blue-600 flex items-center gap-1 mt-1">
                              <User className="w-3 h-3" /> Instructor: {course.teacher_name}
                            </p>
                            {course.class_timing && (
                              <p className="text-xs text-gray-400">{course.class_timing} | Room: {course.room_number}</p>
                            )}
                          </div>
                          <button
                            onClick={() => enrollInCourse(course)}
                            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700"
                          >
                            Enroll
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}