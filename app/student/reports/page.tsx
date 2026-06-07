"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { FileText, Loader2, Printer, RefreshCw, Award, Calendar, BookOpen, TrendingUp } from "lucide-react"
import { getStudentByStudentId, getStudentMarks, getStudentAttendanceRecords } from "@/lib/api"
import toast from "react-hot-toast"

export default function StudentReportsPage() {
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [studentData, setStudentData] = useState<any>(null)
  const [studentId, setStudentId] = useState("")
  const [marks, setMarks] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([])

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    loadData(id)
  }, [])

  const loadData = async (id: string) => {
    try {
      // Load student data
      const studentResult = await getStudentByStudentId(id)
      if (studentResult?.success && studentResult.student) {
        setStudentData(studentResult.student)
      }

      // Load marks
      const marksResult = await getStudentMarks(id)
      if (marksResult?.success && marksResult.marks) {
        setMarks(marksResult.marks)
      }

      // Load attendance
      const attendanceResult = await getStudentAttendanceRecords(id)
      if (attendanceResult?.success && attendanceResult.attendance) {
        setAttendance(attendanceResult.attendance)
      }

      // Load ENROLLED courses from database
      const enrollmentsRes = await fetch(`http://localhost/university_erp/api.php?action=get_enrollments&student_id=${id}`)
      const enrollmentsData = await enrollmentsRes.json()
      if (enrollmentsData.success && enrollmentsData.enrollments) {
        setEnrolledCourses(enrollmentsData.enrollments)
      }
    } catch (error) {
      console.error("Error loading data:", error)
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    setLoading(true)
    loadData(studentId)
  }

  // Calculate statistics
  const calculateStats = () => {
    let totalObtained = 0
    let totalMax = 0
    let totalPercentage = 0
    let subjectCount = 0
    
    marks.forEach((m: any) => {
      const obtained = typeof m.marks_obtained === 'number' ? m.marks_obtained : parseFloat(m.marks_obtained) || 0
      const max = typeof m.total_marks === 'number' ? m.total_marks : parseFloat(m.total_marks) || 100
      totalObtained += obtained
      totalMax += max
      totalPercentage += (obtained / max) * 100
      subjectCount++
    })
    
    const overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0
    const avgPercentage = subjectCount > 0 ? totalPercentage / subjectCount : 0
    const cgpa = (overallPercentage / 100) * 4
    const gpa = (avgPercentage / 100) * 4
    
    return {
      totalObtained,
      totalMax,
      overallPercentage: overallPercentage.toFixed(2),
      avgPercentage: avgPercentage.toFixed(2),
      cgpa: cgpa.toFixed(2),
      gpa: gpa.toFixed(2)
    }
  }

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: "A+", points: 4.0, color: "text-green-600" }
    if (percentage >= 80) return { grade: "A", points: 3.7, color: "text-green-500" }
    if (percentage >= 75) return { grade: "B+", points: 3.3, color: "text-blue-600" }
    if (percentage >= 70) return { grade: "B", points: 3.0, color: "text-blue-500" }
    if (percentage >= 65) return { grade: "C+", points: 2.7, color: "text-yellow-600" }
    if (percentage >= 60) return { grade: "C", points: 2.5, color: "text-yellow-500" }
    if (percentage >= 50) return { grade: "D", points: 2.0, color: "text-orange-500" }
    return { grade: "F", points: 0.0, color: "text-red-600" }
  }

  const generateReportCard = () => {
    setGenerating(true)
    
    const stats = calculateStats()
    const presentCount = attendance.filter((a: any) => a.status === "Present").length
    const totalAttendance = attendance.length
    const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance * 100).toFixed(1) : 0
    
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Student Report Card - ${studentData?.full_name || "Student"}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .header h1 { color: #2563eb; margin: 0; }
          .info-box { background: #f3f4f6; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
          .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2563eb; color: white; }
          .summary-box { margin-top: 20px; padding: 15px; background: #f0fdf4; border-radius: 10px; }
          .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 10px; }
          .footer { text-align: center; margin-top: 40px; color: #666; }
          .cgpa-box { background: #e0e7ff; padding: 10px; border-radius: 8px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>UNIVERSITY ERP SYSTEM</h1>
          <p>Student Report Card - ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="info-box">
          <h3>Student Information</h3>
          <div class="info-grid">
            <div><strong>Name:</strong> ${studentData?.full_name || "N/A"}</div>
            <div><strong>Student ID:</strong> ${studentData?.student_id || studentId}</div>
            <div><strong>Program:</strong> ${studentData?.program || "N/A"}</div>
            <div><strong>Semester:</strong> ${studentData?.semester || "N/A"}</div>
            <div><strong>Batch Year:</strong> ${studentData?.batch_year || "N/A"}</div>
            <div><strong>Email:</strong> ${studentData?.email || "N/A"}</div>
          </div>
        </div>
        
        <h3>Enrolled Courses (${enrolledCourses.length})</h3>
        <ul>
          ${enrolledCourses.map((c: any) => `<li>${c.course_name} (${c.course_code})</li>`).join('')}
        </ul>
        
        <h3>Academic Performance</h3>
        <table>
          <thead>
            <tr><th>Subject</th><th>Exam Type</th><th>Marks Obtained</th><th>Total Marks</th><th>Percentage</th><th>Grade</th><th>GPA</th></tr>
          </thead>
          <tbody>
            ${marks.map((m: any) => {
              const percent = (m.marks_obtained / m.total_marks) * 100
              const gradeInfo = getGrade(percent)
              const gpaValue = (percent / 100) * 4
              return `
                <tr>
                  <td>${m.subject_name}</td>
                  <td>${m.exam_type}</td>
                  <td>${m.marks_obtained}</td>
                  <td>${m.total_marks}</td>
                  <td>${percent.toFixed(1)}%</td>
                  <td style="color:${gradeInfo.color}; font-weight:bold;">${gradeInfo.grade}</td>
                  <td>${gpaValue.toFixed(2)}</td>
                </tr>
              `
            }).join('')}
          </tbody>
        </table>
        
        <div class="summary-box">
          <h3>Summary & GPA/CGPA</h3>
          <div class="summary-grid">
            <div>
              <strong>Total Marks:</strong><br>
              ${stats.totalObtained} / ${stats.totalMax}
            </div>
            <div>
              <strong>Overall Percentage:</strong><br>
              ${stats.overallPercentage}%
            </div>
            <div class="cgpa-box">
              <strong>CGPA (Cumulative):</strong><br>
              <span style="font-size: 24px; font-weight: bold; color: #2563eb;">${stats.cgpa}</span> / 4.00
            </div>
            <div>
              <strong>Semester GPA:</strong><br>
              ${stats.gpa} / 4.00
            </div>
            <div>
              <strong>Attendance Rate:</strong><br>
              ${attendanceRate}%
            </div>
            <div>
              <strong>Courses Enrolled:</strong><br>
              ${enrolledCourses.length}
            </div>
          </div>
        </div>
        
        <div class="footer">
          <p>This is an official report card from UniPro ERP System</p>
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `
    
    const win = window.open()
    win?.document.write(reportHtml)
    setGenerating(false)
    toast.success("Report generated!")
  }

  const stats = calculateStats()
  const presentCount = attendance.filter((a: any) => a.status === "Present").length
  const totalAttendance = attendance.length
  const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance * 100).toFixed(1) : 0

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
            <h1 className="text-3xl font-bold gradient-text">My Reports</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Download your academic reports</p>
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border">
            <div className="flex items-center gap-2 text-gray-500"><Award className="w-4 h-4" /> CGPA</div>
            <p className="text-2xl font-bold text-blue-600">{stats.cgpa}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border">
            <div className="flex items-center gap-2 text-gray-500"><TrendingUp className="w-4 h-4" /> Percentage</div>
            <p className="text-2xl font-bold text-green-600">{stats.overallPercentage}%</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border">
            <div className="flex items-center gap-2 text-gray-500"><Calendar className="w-4 h-4" /> Attendance</div>
            <p className="text-2xl font-bold text-yellow-600">{attendanceRate}%</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border">
            <div className="flex items-center gap-2 text-gray-500"><BookOpen className="w-4 h-4" /> Courses</div>
            <p className="text-2xl font-bold text-purple-600">{enrolledCourses.length}</p>
          </div>
        </div>

        {/* Enrolled Courses List */}
        <div className="mb-6 bg-white dark:bg-gray-900 rounded-2xl p-4 border">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> My Enrolled Courses ({enrolledCourses.length})
          </h3>
          {enrolledCourses.length === 0 ? (
            <p className="text-gray-500 text-sm">No courses enrolled yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {enrolledCourses.map((course: any, idx: number) => (
                <span key={idx} className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 text-xs">
                  {course.course_name} ({course.course_code})
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Report Card Button */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-500" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">Complete Report Card</h3>
              <p className="text-sm text-gray-500 mb-4">Download your semester report card with CGPA, GPA, grades and attendance</p>
              <button
                onClick={generateReportCard}
                disabled={generating}
                className="flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all disabled:opacity-50"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                Generate & Print Report Card
              </button>
            </div>
          </div>
        </div>

        {/* Marks Summary Table */}
        {marks.length > 0 && (
          <div className="mt-8 bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b">
              <h3 className="font-semibold">Marks Summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-2 text-left">Subject</th>
                    <th className="px-4 py-2 text-left">Exam</th>
                    <th className="px-4 py-2 text-left">Marks</th>
                    <th className="px-4 py-2 text-left">Grade</th>
                    <th className="px-4 py-2 text-left">GPA</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m: any, idx: number) => {
                    const percent = (m.marks_obtained / m.total_marks) * 100
                    const gradeInfo = getGrade(percent)
                    const gpaValue = (percent / 100) * 4
                    return (
                      <tr key={idx} className="border-t">
                        <td className="px-4 py-2">{m.subject_name}</td>
                        <td className="px-4 py-2">{m.exam_type}</td>
                        <td className="px-4 py-2">{m.marks_obtained}/{m.total_marks}</td>
                        <td className="px-4 py-2" style={{color: gradeInfo.color, fontWeight: 'bold'}}>{gradeInfo.grade}</td>
                        <td className="px-4 py-2">{gpaValue.toFixed(2)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}