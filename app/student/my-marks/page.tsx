"use client"

import { useState, useEffect } from "react"
import { Award, Loader2, RefreshCw } from "lucide-react"
import { StudentSidebar } from "../components/StudentSidebar"

export default function StudentMyMarksPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [marks, setMarks] = useState<any[]>([])

  useEffect(() => {
    loadMarks()
  }, [])

  const loadMarks = async () => {
    try {
      const studentId = localStorage.getItem("userId") || ""
      const response = await fetch(`http://localhost/university_erp/api.php?action=get_student_marks&student_id=${studentId}`)
      const data = await response.json()
      if (data.success && data.marks) {
        setMarks(data.marks)
      }
    } catch (error) {
      console.error("Error loading marks:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadMarks()
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <div className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div><h1 className="text-3xl font-bold gradient-text">My Marks</h1><p className="text-gray-500 mt-1">View your grades and marks</p></div>
          <button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"><RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh</button>
        </div>

        {marks.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border"><Award className="w-16 h-16 mx-auto text-gray-400 mb-4" /><h3 className="text-xl font-semibold mb-2">No Marks Found</h3><p className="text-gray-500">No marks have been recorded yet.</p></div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border">
            <table className="w-full">
              <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left">Subject</th><th className="px-6 py-3 text-left">Exam Type</th><th className="px-6 py-3 text-left">Marks</th><th className="px-6 py-3 text-left">Grade</th></tr></thead>
              <tbody>
                {marks.map((mark, index) => (
                  <tr key={index} className="border-t"><td className="px-6 py-4">{mark.subject_name}</td><td className="px-6 py-4">{mark.exam_type}</td><td className="px-6 py-4">{mark.marks_obtained}/{mark.total_marks}</td><td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700">{mark.grade}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}