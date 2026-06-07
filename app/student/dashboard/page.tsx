"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { motion } from "framer-motion"
import { GraduationCap, BookOpen, Calendar, RefreshCw, Award, Users, TrendingUp, User, Mail, Phone } from "lucide-react"
import { dashboardAPI, getStudentByStudentId, getStudentAttendanceRecords, getStudentMarks } from "@/lib/api"
import toast from "react-hot-toast"

export default function StudentDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userName, setUserName] = useState("")
  const [studentId, setStudentId] = useState("")
  const [studentData, setStudentData] = useState<any>(null)
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [marks, setMarks] = useState<any[]>([])
  const [stats, setStats] = useState({
    total_students: 0,
    total_teachers: 0,
    total_courses: 0,
  })
  const [avgPercentage, setAvgPercentage] = useState(0)

  useEffect(() => {
    const name = localStorage.getItem("userName") || "Student"
    const id = localStorage.getItem("userId") || ""
    console.log("Student ID from localStorage:", id)
    setUserName(name)
    setStudentId(id)
    loadAllData(id)
  }, [])

  const loadAllData = async (id: string) => {
    try {
      // Load dashboard stats
      const data = await dashboardAPI.getStats()
      if (data && data.total_students !== undefined) {
        setStats({
          total_students: data.total_students || 0,
          total_teachers: data.total_teachers || 0,
          total_courses: data.total_courses || 0,
        })
      }

      // Load student data from database
      const studentResult = await getStudentByStudentId(id)
      console.log("Student data from API:", studentResult)
      if (studentResult?.success && studentResult.student) {
        setStudentData(studentResult.student)
        if (studentResult.student.full_name) {
          localStorage.setItem("userName", studentResult.student.full_name)
          setUserName(studentResult.student.full_name)
        }
      }

      // Load enrolled courses from DATABASE (not localStorage)
      const enrollmentsRes = await fetch(`http://localhost/university_erp/api.php?action=get_enrollments&student_id=${id}`)
      const enrollmentsData = await enrollmentsRes.json()
      console.log("Enrolled courses from database:", enrollmentsData)
      if (enrollmentsData.success && enrollmentsData.enrollments) {
        setEnrolledCourses(enrollmentsData.enrollments)
      } else {
        setEnrolledCourses([])
      }

      // Load student attendance from database
      const attendanceResult = await getStudentAttendanceRecords(id)
      console.log("Attendance records:", attendanceResult)
      if (attendanceResult?.success && attendanceResult.attendance) {
        setAttendance(attendanceResult.attendance)
      }

      // Load student marks from database
      const marksResult = await getStudentMarks(id)
      console.log("Marks records:", marksResult)
      if (marksResult?.success && marksResult.marks) {
        setMarks(marksResult.marks)
        let totalPercent = 0
        marksResult.marks.forEach((m: any) => {
          const percent = (m.marks_obtained / m.total_marks) * 100
          totalPercent += percent
        })
        const avg = marksResult.marks.length > 0 ? Math.round(totalPercent / marksResult.marks.length) : 0
        setAvgPercentage(avg)
      }
    } catch (error) {
      console.error("Error loading data:", error)
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadAllData(studentId)
  }

  const presentCount = attendance.filter(a => a.status === "Present").length
  const totalCount = attendance.length
  const attendancePercentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <StudentSidebar />
        <main className="ml-64 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Student Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {userName}!</p>
            {studentData && (
              <p className="text-sm text-blue-600 mt-1">
                ID: {studentData.student_id} | {studentData.program} | <strong>Semester: {studentData.semester}</strong>
              </p>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Student Profile Card */}
        {studentData && (
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 mb-8 text-white">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                {studentData.full_name?.charAt(0) || "S"}
              </div>
              <div>
                <h2 className="text-xl font-semibold">{studentData.full_name}</h2>
                <p className="text-white/80">{studentData.student_id}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2"><User className="w-4 h-4" /><span className="text-sm">{studentData.program}</span></div>
              <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4" /><span className="text-sm font-semibold">Semester {studentData.semester}</span></div>
              <div className="flex items-center gap-2"><Mail className="w-4 h-4" /><span className="text-sm">{studentData.email}</span></div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4" /><span className="text-sm">{studentData.phone || "Not provided"}</span></div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-blue-500/10 w-fit mb-4"><GraduationCap className="w-6 h-6 text-blue-500" /></div>
            <h3 className="text-3xl font-bold">{stats.total_students}</h3>
            <p className="text-gray-500 text-sm mt-1">Total Students</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-green-500/10 w-fit mb-4"><BookOpen className="w-6 h-6 text-green-500" /></div>
            <h3 className="text-3xl font-bold">{enrolledCourses.length}</h3>
            <p className="text-gray-500 text-sm mt-1">My Courses</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-yellow-500/10 w-fit mb-4"><Calendar className="w-6 h-6 text-yellow-500" /></div>
            <h3 className="text-3xl font-bold">{attendancePercentage}%</h3>
            <p className="text-gray-500 text-sm mt-1">Attendance</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="p-3 rounded-xl bg-purple-500/10 w-fit mb-4"><Award className="w-6 h-6 text-purple-500" /></div>
            <h3 className="text-3xl font-bold">{avgPercentage}%</h3>
            <p className="text-gray-500 text-sm mt-1">Avg Marks</p>
          </div>
        </div>

        {/* My Courses Section */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-green-600" /> My Enrolled Courses ({enrolledCourses.length})</h3>
          {enrolledCourses.length === 0 ? (
            <p className="text-gray-500">No courses enrolled yet. Go to "My Courses" to enroll.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrolledCourses.map((course, idx) => (
                <div key={idx} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <h4 className="font-semibold">{course.course_name}</h4>
                  <p className="text-sm text-gray-500">{course.course_code}</p>
                  <p className="text-sm text-gray-500 mt-1">{course.credits} Credits | Semester {course.semester}</p>
                  <p className="text-xs text-green-600 mt-2">Enrolled on: {course.enrolled_date}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Attendance */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-yellow-600" /> Recent Attendance</h3>
          {attendance.length === 0 ? (
            <p className="text-gray-500">No attendance records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr><th className="px-4 py-2 text-left">Date</th><th className="px-4 py-2 text-left">Subject</th><th className="px-4 py-2 text-left">Status</th></tr>
                </thead>
                <tbody>
                  {attendance.slice(0, 5).map((record, idx) => (
                    <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                      <td className="px-4 py-2">{record.attendance_date}</td>
                      <td className="px-4 py-2">{record.subject_name}</td>
                      <td className="px-4 py-2"><span className={`px-2 py-1 rounded-full text-xs ${record.status === "Present" ? "bg-green-100 text-green-700" : record.status === "Late" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>{record.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Academic Progress */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-purple-600" /> Academic Summary</h3>
          <div className="space-y-4">
            <div><div className="flex justify-between text-sm mb-1"><span>Enrolled Courses</span><span>{enrolledCourses.length} / {stats.total_courses}</span></div><div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-green-500 rounded-full h-2" style={{ width: `${enrolledCourses.length > 0 ? (enrolledCourses.length / (stats.total_courses || 1)) * 100 : 0}%` }} /></div></div>
            <div><div className="flex justify-between text-sm mb-1"><span>Attendance Progress</span><span>{attendancePercentage}%</span></div><div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-yellow-500 rounded-full h-2" style={{ width: `${attendancePercentage}%` }} /></div></div>
            <div><div className="flex justify-between text-sm mb-1"><span>Academic Performance</span><span>{avgPercentage}%</span></div><div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-purple-500 rounded-full h-2" style={{ width: `${avgPercentage}%` }} /></div></div>
          </div>
        </div>
      </main>
    </div>
  )
}