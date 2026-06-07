"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/Sidebar"
import { motion } from "framer-motion"
import { Calendar, Loader2, RefreshCw, AlertCircle, CheckCircle, XCircle, Clock } from "lucide-react"

export default function MyAttendancePage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [attendance, setAttendance] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const loadAttendance = async () => {
    try {
      // This will fetch real attendance from your database via API
      // For now, it will show empty state until API is connected
      const response = await fetch("http://localhost/university_erp/api.php?action=get_attendance_records")
      const data = await response.json()
      
      if (data && data.success && data.attendance) {
        setAttendance(data.attendance)
      } else {
        setAttendance([])
      }
      setError(null)
    } catch (error) {
      console.error("Error loading attendance:", error)
      setError("No attendance records found in database")
      setAttendance([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadAttendance()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadAttendance()
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "Present":
        return <span className="flex items-center gap-1 text-green-500 bg-green-500/10 px-2 py-1 rounded-full text-xs"><CheckCircle className="w-3 h-3" /> Present</span>
      case "Absent":
        return <span className="flex items-center gap-1 text-red-500 bg-red-500/10 px-2 py-1 rounded-full text-xs"><XCircle className="w-3 h-3" /> Absent</span>
      case "Late":
        return <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded-full text-xs"><Clock className="w-3 h-3" /> Late</span>
      default:
        return <span className="text-muted-foreground">{status}</span>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="lg:ml-72 p-6 md:p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-72 p-6 md:p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">My Attendance</h1>
            <p className="text-muted-foreground mt-1">View your attendance records</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <p className="text-sm text-yellow-500">{error}</p>
          </div>
        )}

        {attendance.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border p-12 text-center">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Attendance Records</h3>
            <p className="text-muted-foreground">No attendance records have been added to the database yet.</p>
            <p className="text-xs text-muted-foreground mt-2">Teachers can mark attendance from the staff portal.</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-card border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">Attendance Records</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Subject</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record, index) => (
                    <motion.tr
                      key={record.id || index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-border hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 px-4">{record.attendance_date || record.date}</td>
                      <td className="py-3 px-4 font-medium">{record.subject_name || record.subject}</td>
                      <td className="py-3 px-4">{getStatusBadge(record.status)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}