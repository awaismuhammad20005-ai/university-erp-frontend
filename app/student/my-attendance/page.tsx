"use client"

import { useState, useEffect } from "react"
import { Calendar, Loader2, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react"
import { StudentSidebar } from "../components/StudentSidebar"
import { getStudentAttendanceRecords } from "@/lib/api"

export default function StudentMyAttendancePage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [attendance, setAttendance] = useState<any[]>([])
  const [studentId, setStudentId] = useState("")

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    loadAttendance(id)
  }, [])

  const loadAttendance = async (id: string) => {
    try {
      const data = await getStudentAttendanceRecords(id)
      if (data?.success && data.attendance) {
        setAttendance(data.attendance)
      }
    } catch (error) {
      console.error("Error loading attendance:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadAttendance(studentId)
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "Present": return <span className="flex items-center gap-1 text-green-600"><CheckCircle className="w-4 h-4" /> Present</span>
      case "Absent": return <span className="flex items-center gap-1 text-red-600"><XCircle className="w-4 h-4" /> Absent</span>
      case "Late": return <span className="flex items-center gap-1 text-yellow-600"><Clock className="w-4 h-4" /> Late</span>
      default: return <span>{status}</span>
    }
  }

  const presentCount = attendance.filter(a => a.status === "Present").length
  const totalCount = attendance.length
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <div className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div><h1 className="text-3xl font-bold gradient-text">My Attendance</h1><p className="text-gray-500 mt-1">View your attendance records</p></div>
          <button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"><RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh</button>
        </div>

        {totalCount > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 rounded-xl p-4 border border-green-200"><p className="text-sm text-gray-500">Present</p><p className="text-2xl font-bold text-green-600">{presentCount}</p></div>
            <div className="bg-red-50 rounded-xl p-4 border border-red-200"><p className="text-sm text-gray-500">Absent</p><p className="text-2xl font-bold text-red-600">{attendance.filter(a => a.status === "Absent").length}</p></div>
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200"><p className="text-sm text-gray-500">Percentage</p><p className="text-2xl font-bold text-blue-600">{percentage}%</p></div>
          </div>
        )}

        {attendance.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border"><Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" /><h3 className="text-xl font-semibold mb-2">No Attendance Records</h3><p className="text-gray-500">No attendance records found.</p></div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border">
            <table className="w-full">
              <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left">Date</th><th className="px-6 py-3 text-left">Subject</th><th className="px-6 py-3 text-left">Status</th></tr></thead>
              <tbody>
                {attendance.map((record, index) => (
                  <tr key={index} className="border-t"><td className="px-6 py-4">{record.attendance_date}</td><td className="px-6 py-4">{record.subject_name}</td><td className="px-6 py-4">{getStatusBadge(record.status)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}