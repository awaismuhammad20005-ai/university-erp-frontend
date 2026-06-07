"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { motion } from "framer-motion"
import { FileText, Download, Printer, Loader2, Users, BookOpen, Calendar, TrendingUp, Award } from "lucide-react"
import { studentAPI, courseAPI, teacherAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function ReportsPage() {
  const [generating, setGenerating] = useState(false)
  const [reportType, setReportType] = useState<string | null>(null)
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const studentsData = await studentAPI.getAll()
      const coursesData = await courseAPI.getAll()
      const teachersData = await teacherAPI.getAll()
      
      if (studentsData.success) setStudents(studentsData.students || [])
      if (coursesData.success) setCourses(coursesData.courses || [])
      if (teachersData.success) setTeachers(teachersData.teachers || [])
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateStudentReport = async () => {
    setGenerating(true)
    setReportType("student")
    
    const totalStudents = students.length
    const totalMarks = "N/A"
    
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Student Report - UniPro ERP</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .header h1 { color: #2563eb; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2563eb; color: white; }
          .footer { text-align: center; margin-top: 40px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>UNIVERSITY ERP SYSTEM</h1>
          <p>Student Report - Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        <h3>Student List</h3>
        <table>
          <thead><tr><th>Student ID</th><th>Name</th><th>Email</th><th>Program</th><th>Semester</th></tr></thead>
          <tbody>
            ${students.map(s => `<tr><td>${s.student_id}</td><td>${s.full_name}</td><td>${s.email}</td><td>${s.program}</td><td>${s.semester}</td></tr>`).join('')}
          </tbody>
        </table>
        <div class="footer"><p>Total Students: ${totalStudents}</p></div>
        <script>window.print();</script>
      </body>
      </html>
    `
    const win = window.open()
    win?.document.write(reportHtml)
    setGenerating(false)
    setReportType(null)
    toast.success("Report generated!")
  }

  const generateAttendanceReport = async () => {
    setGenerating(true)
    setReportType("attendance")
    
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Attendance Report - UniPro ERP</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .header h1 { color: #2563eb; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2563eb; color: white; }
          .footer { text-align: center; margin-top: 40px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>UNIVERSITY ERP SYSTEM</h1>
          <p>Attendance Report - Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        <h3>Student Attendance Summary</h3>
        <table>
          <thead><tr><th>Student ID</th><th>Name</th><th>Program</th><th>Status</th></tr></thead>
          <tbody>
            ${students.map(s => `<tr><td>${s.student_id}</td><td>${s.full_name}</td><td>${s.program}</td><td>Active</td></tr>`).join('')}
          </tbody>
        </table>
        <div class="footer"><p>Total Students: ${students.length}</p></div>
        <script>window.print();</script>
      </body>
      </html>
    `
    const win = window.open()
    win?.document.write(reportHtml)
    setGenerating(false)
    setReportType(null)
    toast.success("Report generated!")
  }

  const generateCourseReport = async () => {
    setGenerating(true)
    setReportType("course")
    
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Course Report - UniPro ERP</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .header h1 { color: #2563eb; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2563eb; color: white; }
          .footer { text-align: center; margin-top: 40px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>UNIVERSITY ERP SYSTEM</h1>
          <p>Course Report - Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        <h3>Course List</h3>
        <table>
          <thead><tr><th>Course Code</th><th>Course Name</th><th>Credits</th><th>Department</th><th>Semester</th></tr></thead>
          <tbody>
            ${courses.map(c => `<tr><td>${c.course_code}</td><td>${c.course_name}</td><td>${c.credits}</td><td>${c.department}</td><td>${c.semester}</td></tr>`).join('')}
          </tbody>
        </table>
        <div class="footer"><p>Total Courses: ${courses.length}</p></div>
        <script>window.print();</script>
      </body>
      </html>
    `
    const win = window.open()
    win?.document.write(reportHtml)
    setGenerating(false)
    setReportType(null)
    toast.success("Report generated!")
  }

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
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text">Reports & Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Generate institutional reports from real data</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Report */}
          <motion.div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border hover:shadow-lg transition-all">
            <Users className="w-10 h-10 text-blue-500 mb-3" />
            <h3 className="text-lg font-semibold">Student Report</h3>
            <p className="text-sm text-gray-500 mb-4">Complete list of all students ({students.length})</p>
            <button onClick={generateStudentReport} disabled={generating} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white">
              {generating && reportType === "student" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
              Generate Report
            </button>
          </motion.div>

          {/* Attendance Report */}
          <motion.div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border hover:shadow-lg transition-all">
            <Calendar className="w-10 h-10 text-green-500 mb-3" />
            <h3 className="text-lg font-semibold">Attendance Report</h3>
            <p className="text-sm text-gray-500 mb-4">Student attendance summary</p>
            <button onClick={generateAttendanceReport} disabled={generating} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white">
              {generating && reportType === "attendance" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Generate Report
            </button>
          </motion.div>

          {/* Course Report */}
          <motion.div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border hover:shadow-lg transition-all">
            <BookOpen className="w-10 h-10 text-purple-500 mb-3" />
            <h3 className="text-lg font-semibold">Course Report</h3>
            <p className="text-sm text-gray-500 mb-4">Complete course list ({courses.length})</p>
            <button onClick={generateCourseReport} disabled={generating} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white">
              {generating && reportType === "course" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              Generate Report
            </button>
          </motion.div>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center border"><p className="text-2xl font-bold text-blue-600">{students.length}</p><p className="text-xs text-gray-500">Students</p></div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center border"><p className="text-2xl font-bold text-green-600">{teachers.length}</p><p className="text-xs text-gray-500">Teachers</p></div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center border"><p className="text-2xl font-bold text-purple-600">{courses.length}</p><p className="text-xs text-gray-500">Courses</p></div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 text-center border"><p className="text-2xl font-bold text-yellow-600">--</p><p className="text-xs text-gray-500">Attendance</p></div>
        </div>
      </main>
    </div>
  )
}