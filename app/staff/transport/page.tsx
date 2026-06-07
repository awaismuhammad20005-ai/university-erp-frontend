"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "../components/StaffSidebar"
import { Bus, MapPin, Clock, User, CheckCircle, Clock as ClockIcon, Search, RefreshCw, Loader2 } from "lucide-react"
import { studentAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function StaffTransportPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userRole, setUserRole] = useState("admin")

  const routes = [
    { id: 1, name: "Route A - North Campus", capacity: 40, assigned: 0 },
    { id: 2, name: "Route B - South Campus", capacity: 35, assigned: 0 },
    { id: 3, name: "Route C - East Campus", capacity: 40, assigned: 0 },
    { id: 4, name: "Route D - West Campus", capacity: 30, assigned: 0 },
  ]

  useEffect(() => {
    setUserRole(localStorage.getItem("userRole") || "admin")
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Load students
      const data = await studentAPI.getAll()
      if (data.success) setStudents(data.students || [])
      
      // Load applications from localStorage (shared storage)
      const saved = localStorage.getItem("transport_applications")
      if (saved) {
        const parsed = JSON.parse(saved)
        setApplications(parsed)
      } else {
        setApplications([])
      }
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const updateApplicationStatus = (studentId: string, status: string) => {
    const existing = JSON.parse(localStorage.getItem("transport_applications") || "[]")
    const updated = existing.map((app: any) => 
      app.studentId === studentId ? { ...app, status, updatedAt: new Date().toLocaleDateString() } : app
    )
    localStorage.setItem("transport_applications", JSON.stringify(updated))
    setApplications(updated)
    toast.success(`Application ${status}`)
  }

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id.toString() === studentId || s.student_id === studentId)
    return student ? student.full_name : studentId
  }

  const getStudentId = (studentId: string) => {
    const student = students.find(s => s.id.toString() === studentId || s.student_id === studentId)
    return student ? student.student_id : studentId
  }

  const filteredApplications = applications.filter(app => {
    const studentName = getStudentName(app.studentId).toLowerCase()
    const studentIdNum = getStudentId(app.studentId).toLowerCase()
    return studentName.includes(search.toLowerCase()) || studentIdNum.includes(search.toLowerCase())
  })

  // Update route assignments count
  const getRouteAssignedCount = (routeId: number) => {
    return applications.filter(app => app.routeId === routeId && app.status === "Approved").length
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Transport Management</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Manage transport applications and routes</p>
            {userRole === "teacher" && (
              <p className="text-sm text-blue-600 mt-1">You can view and process applications</p>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-600 hover:bg-purple-500/20"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Routes Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {routes.map(route => (
            <div key={route.id} className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
              <Bus className="w-8 h-8 text-blue-600 mb-2" />
              <p className="font-semibold">{route.name}</p>
              <p className="text-sm text-gray-500">Capacity: {route.capacity}</p>
              <p className="text-sm">Assigned: {getRouteAssignedCount(route.id)}</p>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by student name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            />
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <Bus className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Applications Yet</h3>
            <p className="text-gray-500">No students have applied for transport service yet.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left">Student ID</th>
                    <th className="px-4 py-3 text-left">Student Name</th>
                    <th className="px-4 py-3 text-left">Route</th>
                    <th className="px-4 py-3 text-left">Pickup Point</th>
                    <th className="px-4 py-3 text-left">Pickup Time</th>
                    <th className="px-4 py-3 text-left">Applied On</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => {
                    const studentName = getStudentName(app.studentId)
                    const studentIdNum = getStudentId(app.studentId)
                    const route = routes.find(r => r.id === app.routeId)
                    return (
                      <tr key={app.studentId} className="border-t border-gray-200 dark:border-gray-800">
                        <td className="px-4 py-3">{studentIdNum}</td>
                        <td className="px-4 py-3 font-medium">{studentName}</td>
                        <td className="px-4 py-3">{app.routeName || route?.name}</td>
                        <td className="px-4 py-3">{app.pickupPoint}</td>
                        <td className="px-4 py-3">{app.pickupTime}</td>
                        <td className="px-4 py-3">{app.appliedDate}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            app.status === "Approved" ? "bg-green-100 text-green-700" : 
                            app.status === "Rejected" ? "bg-red-100 text-red-700" : 
                            "bg-yellow-100 text-yellow-700"
                          }`}>
                            {app.status || "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {(!app.status || app.status === "Pending") && (
                            <>
                              <button
                                onClick={() => updateApplicationStatus(app.studentId, "Approved")}
                                className="px-3 py-1 rounded-lg bg-green-600 text-white text-sm mr-2 hover:bg-green-700"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateApplicationStatus(app.studentId, "Rejected")}
                                className="px-3 py-1 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {app.status === "Approved" && (
                            <span className="text-green-600 text-sm">Approved</span>
                          )}
                          {app.status === "Rejected" && (
                            <span className="text-red-600 text-sm">Rejected</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-500">
              Total Applications: {applications.length} | Pending: {applications.filter(a => a.status === "Pending" || !a.status).length} | Approved: {applications.filter(a => a.status === "Approved").length}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}