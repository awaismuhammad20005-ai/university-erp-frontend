"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { FileText, Calendar, Clock, MapPin, User, Printer, Loader2, CheckCircle } from "lucide-react"
import { getStudentCourses } from "@/lib/api"
import toast from "react-hot-toast"

export default function StudentExamCardPage() {
  const [loading, setLoading] = useState(true)
  const [exams, setExams] = useState<any[]>([])
  const [examCardGenerated, setExamCardGenerated] = useState(false)

  useEffect(() => {
    loadExams()
  }, [])

  const loadExams = async () => {
    try {
      const studentId = localStorage.getItem("userId") || ""
      const data = await getStudentCourses(studentId)
      if (data?.success && data.courses) {
        const examSchedule = data.courses.map((course: any, index: number) => ({
          id: course.id,
          courseName: course.course_name,
          courseCode: course.course_code,
          examDate: new Date(2025, 4, 15 + index).toLocaleDateString(),
          examTime: ["09:00 AM", "02:00 PM"][index % 2],
          room: `Room ${100 + index}`,
          duration: "3 hours"
        }))
        setExams(examSchedule)
      }
    } catch (error) {
      console.error("Error loading exams:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateExamCard = () => {
    setExamCardGenerated(true)
    const examCardHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Exam Card - ${localStorage.getItem("userName") || "Student"}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .header h1 { color: #2563eb; margin: 0; }
          .student-info { background: #f3f4f6; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2563eb; color: white; }
          .footer { text-align: center; margin-top: 40px; }
          .signature { margin-top: 40px; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>UNIVERSITY ERP SYSTEM</h1>
          <p>Examination Admission Card</p>
          <p>Spring 2025 Semester Examinations</p>
        </div>
        <div class="student-info">
          <p><strong>Student Name:</strong> ${localStorage.getItem("userName") || "Student"}</p>
          <p><strong>Student ID:</strong> ${localStorage.getItem("userId") || "S001"}</p>
          <p><strong>Program:</strong> Computer Science</p>
          <p><strong>Semester:</strong> 3rd Semester</p>
        </div>
        <table>
          <thead><tr><th>Subject</th><th>Date</th><th>Time</th><th>Room</th><th>Duration</th></tr></thead>
          <tbody>
            ${exams.map(exam => `
              <tr>
                <td>${exam.courseName} (${exam.courseCode})</td>
                <td>${exam.examDate}</td>
                <td>${exam.examTime}</td>
                <td>${exam.room}</td>
                <td>${exam.duration}</td>
              </tr>
            `).join('')}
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
      </html>
    `
    const win = window.open()
    win?.document.write(examCardHtml)
    toast.success("Exam card generated!")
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
            <h1 className="text-3xl font-bold gradient-text">Exam Card</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">View and download your exam admission card</p>
          </div>
          <button
            onClick={generateExamCard}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all"
          >
            <Printer className="w-4 h-4" />
            Generate Exam Card
          </button>
        </div>

        {examCardGenerated && (
          <div className="mb-6 p-4 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-700 dark:text-green-400">Exam card generated successfully! Click Print to download.</p>
          </div>
        )}

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Spring 2025 Examination Schedule</h2>
            <p className="text-sm text-gray-500">Final Term Examinations</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left">Subject</th>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Time</th>
                  <th className="px-6 py-3 text-left">Room</th>
                  <th className="px-6 py-3 text-left">Duration</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam, idx) => (
                  <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium">{exam.courseName}</p>
                        <p className="text-xs text-gray-500">{exam.courseCode}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{exam.examDate}</td>
                    <td className="px-6 py-4">{exam.examTime}</td>
                    <td className="px-6 py-4">{exam.room}</td>
                    <td className="px-6 py-4">{exam.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 bg-yellow-50 dark:bg-yellow-900/20 border-t">
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              ⚠️ Important: Students must arrive 30 minutes before the exam start time. Bring your University ID card.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}