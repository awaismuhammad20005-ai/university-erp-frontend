"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "../components/StaffSidebar"
import { CreditCard, Search, Eye, CheckCircle, Clock, Download, Loader2 } from "lucide-react"
import { studentAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function StaffFeeManagementPage() {
  const [students, setStudents] = useState<any[]>([])
  const [search, setSearch] = useState("")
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

  const updateFeeStatus = (studentId: number, feeType: string, status: string) => {
    if (userRole !== "admin") {
      toast.error("Only administrators can update fee status")
      return
    }
    const key = `fee_${studentId}_${feeType}`
    localStorage.setItem(key, status)
    toast.success(`${feeType} fee status updated to ${status}`)
    loadStudents()
  }

  const getFeeStatus = (studentId: number, feeType: string) => {
    return localStorage.getItem(`fee_${studentId}_${feeType}`) || "Pending"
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
          <h1 className="text-3xl font-bold gradient-text">Fee Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {userRole === "admin" ? "Manage student fee records" : "View student fee records"}
          </p>
          {userRole === "teacher" && (
            <p className="text-sm text-blue-600 mt-1">You are in view-only mode. Contact admin for updates.</p>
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
                  <th className="px-4 py-3 text-left">Tuition Fee</th>
                  <th className="px-4 py-3 text-left">Exam Fee</th>
                  <th className="px-4 py-3 text-left">Hostel Fee</th>
                  <th className="px-4 py-3 text-left">Transport Fee</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(s => {
                  const tuitionStatus = getFeeStatus(s.id, "Tuition")
                  const examStatus = getFeeStatus(s.id, "Examination")
                  return (
                    <tr key={s.id} className="border-t border-gray-200 dark:border-gray-800">
                      <td className="px-4 py-3">{s.student_id}</td>
                      <td className="px-4 py-3">{s.full_name}</td>
                      <td className="px-4 py-3">
                        {userRole === "admin" ? (
                          <button
                            onClick={() => updateFeeStatus(s.id, "Tuition", tuitionStatus === "Paid" ? "Pending" : "Paid")}
                            className={`px-3 py-1 rounded-full text-xs ${tuitionStatus === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                          >
                            {tuitionStatus}
                          </button>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs ${tuitionStatus === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                            {tuitionStatus}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {userRole === "admin" ? (
                          <button
                            onClick={() => updateFeeStatus(s.id, "Examination", examStatus === "Paid" ? "Pending" : "Paid")}
                            className={`px-3 py-1 rounded-full text-xs ${examStatus === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                          >
                            {examStatus}
                          </button>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs ${examStatus === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                            {examStatus}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">-</td>
                      <td className="px-4 py-3">-</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}