"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "../components/StaffSidebar"
import { FileText, Printer, Search, Eye, Download, Loader2 } from "lucide-react"
import { studentAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function StaffExamCardsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState("admin")

  useEffect(() => {
    setUserRole(localStorage.getItem("userRole") || "admin")
    loadStudents()
  }, [])

  const loadStudents = async () => {
    try {
      const data = await studentAPI.getAll()
      if (data.success) setStudents(data.students || [])
    } catch (error) {
      console.error("Error loading students:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateExamCard = (student: any) => {
    setGenerating(true)
    setTimeout(() => {
      const studentName = student.full_name || "Student"
      const studentId = student.student_id || "S001"
      const studentProgram = student.program || "Computer Science"
      const studentSemester = student.semester || "3"
      
      const examCardHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>Exam Card - ${studentName}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; }
    .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; }
    .header h1 { color: #2563eb; margin: 0; }
    .student-info { background: #f3f4f6; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    th { background: #2563eb; color: white; }
    .footer { text-align: center; margin-top: 40px; color: #666; }
    .signature { margin-top: 40px; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <h1>UNIVERSITY ERP SYSTEM</h1>
    <p>Examination Admission Card - Spring 2025</p>
  </div>
  <div class="student-info">
    <p><strong>Student Name:</strong> ${studentName}</p>
    <p><strong>Student ID:</strong> ${studentId}</p>
    <p><strong>Program:</strong> ${studentProgram}</p>
    <p><strong>Semester:</strong> ${studentSemester}rd Semester</p>
  </div>
  <table>
    <thead>
      <tr><th>Course Code</th><th>Course Name</th><th>Date</th><th>Time</th><th>Room</th></tr>
    </thead>
    <tbody>
      <tr><td>CS301</td><td>Web Development</td><td>May 20, 2025</td><td>09:00 AM</td><td>Room 101</td></tr>
      <tr><td>CS302</td><td>Database Systems</td><td>May 22, 2025</td><td>02:00 PM</td><td>Room 102</td></tr>
      <tr><td>CS303</td><td>Data Structures</td><td>May 24, 2025</td><td>11:00 AM</td><td>Room 103</td></tr>
    </tbody>
  </table>
  <div class="footer">
    <p>Note: Students must bring their University ID card and this exam card to the examination hall.</p>
  </div>
  <div class="signature">
    <div>_____________________<br>Controller of Examinations</div>
    <div>_____________________<br>Student Signature</div>
  </div>
  <script>window.print();</script>
</body>
</html>`
      const win = window.open()
      win?.document.write(examCardHtml)
      setGenerating(false)
      toast.success(`Exam card generated for ${studentName}`)
    }, 500)
  }

  const filteredStudents = students.filter(s => 
    s.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    s.student_id?.toLowerCase().includes(search.toLowerCase())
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text">Exam Cards</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Generate and manage student exam cards</p>
          {userRole === "teacher" && (
            <p className="text-sm text-blue-600 mt-1">You can generate exam cards for students</p>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left">Student ID</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Program</th>
                  <th className="px-4 py-3 text-left">Semester</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="border-t border-gray-200 dark:border-gray-800">
                    <td className="px-4 py-3">{student.student_id}</td>
                    <td className="px-4 py-3">{student.full_name}</td>
                    <td className="px-4 py-3">{student.program}</td>
                    <td className="px-4 py-3">Semester {student.semester}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => generateExamCard(student)}
                        disabled={generating}
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-all disabled:opacity-50"
                      >
                        {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Printer className="w-3 h-3" />}
                        Generate
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}