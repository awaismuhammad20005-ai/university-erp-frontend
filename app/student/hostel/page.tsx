"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { Home, Building, Bed, User, Calendar, CheckCircle, Clock, Loader2 } from "lucide-react"
import toast from "react-hot-toast"

export default function StudentHostelPage() {
  const [applying, setApplying] = useState(false)
  const [applicationStatus, setApplicationStatus] = useState<string>("Not Applied")
  const [existingApplication, setExistingApplication] = useState<any>(null)
  const [formData, setFormData] = useState({
    hostelType: "Boys Hostel",
    roomType: "Shared (2 Seater)",
    duration: "Full Semester",
    specialRequest: ""
  })

  const studentId = typeof window !== 'undefined' ? localStorage.getItem("userId") || "" : ""
  const studentName = typeof window !== 'undefined' ? localStorage.getItem("userName") || "Student" : ""

  useEffect(() => {
    checkExistingApplication()
  }, [])

  const checkExistingApplication = () => {
    const allApplications = JSON.parse(localStorage.getItem("hostel_applications") || "[]")
    const existing = allApplications.find((app: any) => app.studentId === studentId)
    if (existing) {
      setExistingApplication(existing)
      setApplicationStatus(existing.status)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const applyForHostel = () => {
    if (!studentId) {
      toast.error("Please login again")
      return
    }

    setApplying(true)
    
    const application = {
      studentId: studentId,
      studentName: studentName,
      hostelType: formData.hostelType,
      roomType: formData.roomType,
      duration: formData.duration,
      specialRequest: formData.specialRequest,
      status: "Pending",
      appliedDate: new Date().toLocaleDateString(),
      roomAllocated: null
    }

    // Get existing applications
    const existingApps = JSON.parse(localStorage.getItem("hostel_applications") || "[]")
    
    // Check if already applied
    const alreadyApplied = existingApps.find((app: any) => app.studentId === studentId)
    
    if (alreadyApplied) {
      toast.error("You have already submitted an application")
      setApplying(false)
      return
    }
    
    // Add new application
    existingApps.push(application)
    localStorage.setItem("hostel_applications", JSON.stringify(existingApps))
    
    setApplicationStatus("Pending")
    setExistingApplication(application)
    toast.success("Hostel application submitted successfully!")
    setApplying(false)
  }

  if (!studentId) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <StudentSidebar />
        <main className="ml-64 p-8">
          <div className="bg-yellow-50 rounded-2xl p-8 text-center">
            <p>Please login to access this page</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text">Hostel Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Apply for hostel accommodation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Home className="w-5 h-5" /> Hostel Application</h2>
              
              {applicationStatus === "Approved" && existingApplication?.roomAllocated ? (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-center font-semibold">Application Approved!</p>
                  <p className="text-center text-sm">You have been allocated Room: {existingApplication.roomAllocated}</p>
                </div>
              ) : applicationStatus === "Pending" ? (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 mb-4">
                  <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <p className="text-center font-semibold">Application Under Review</p>
                  <p className="text-center text-sm">Your hostel application is being processed</p>
                </div>
              ) : applicationStatus === "Rejected" ? (
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 mb-4">
                  <Clock className="w-8 h-8 text-red-600 mx-auto mb-2" />
                  <p className="text-center font-semibold">Application Rejected</p>
                  <p className="text-center text-sm">Your application has been rejected. Please contact administration.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Hostel Type</label>
                      <select
                        name="hostelType"
                        value={formData.hostelType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                      >
                        <option>Boys Hostel</option>
                        <option>Girls Hostel</option>
                        <option>International Hostel</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Room Type</label>
                      <select
                        name="roomType"
                        value={formData.roomType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                      >
                        <option>Single Seater</option>
                        <option>Shared (2 Seater)</option>
                        <option>Shared (3 Seater)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Duration</label>
                      <select
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                      >
                        <option>Full Semester</option>
                        <option>Monthly</option>
                        <option>Yearly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Special Request</label>
                      <textarea
                        name="specialRequest"
                        rows={3}
                        value={formData.specialRequest}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                        placeholder="Any special requirements or medical conditions..."
                      />
                    </div>
                    <button
                      onClick={applyForHostel}
                      disabled={applying}
                      className="w-full px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all disabled:opacity-50"
                    >
                      {applying ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Submit Application"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Building className="w-4 h-4" /> Hostel Facilities</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ 24/7 Security</li>
                <li>✓ High-Speed WiFi</li>
                <li>✓ Mess Facility</li>
                <li>✓ Common Room</li>
                <li>✓ Laundry Service</li>
                <li>✓ Study Areas</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Bed className="w-4 h-4" /> Hostel Fee Structure</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Single Seater:</span><span className="font-medium">PKR 45,000/semester</span></div>
                <div className="flex justify-between"><span>Shared (2 Seater):</span><span className="font-medium">PKR 30,000/semester</span></div>
                <div className="flex justify-between"><span>Shared (3 Seater):</span><span className="font-medium">PKR 25,000/semester</span></div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}