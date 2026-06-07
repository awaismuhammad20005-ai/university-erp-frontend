"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { Bus, MapPin, Clock, Calendar, Loader2, CheckCircle } from "lucide-react"
import toast from "react-hot-toast"

export default function StudentTransportPage() {
  const [applying, setApplying] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState("")
  const [applicationStatus, setApplicationStatus] = useState<string>("Not Applied")
  const [existingApplication, setExistingApplication] = useState<any>(null)

  const studentId = typeof window !== 'undefined' ? localStorage.getItem("userId") || "" : ""
  const studentName = typeof window !== 'undefined' ? localStorage.getItem("userName") || "Student" : ""

  const routes = [
    { id: 1, name: "Route A - North Campus", stops: ["Main Gate", "Liberty Chowk", "Gulberg", "Model Town"], timing: "08:00 AM", pickup: "Main Gate", fee: 15000 },
    { id: 2, name: "Route B - South Campus", stops: ["Johar Town", "Wapda Town", "Garden Town", "Faisal Town"], timing: "08:15 AM", pickup: "Johar Town", fee: 12000 },
    { id: 3, name: "Route C - East Campus", stops: ["Defence", "Phase 2", "Phase 4", "Askari"], timing: "08:30 AM", pickup: "Defence", fee: 18000 },
    { id: 4, name: "Route D - West Campus", stops: ["Canal Road", "Shadman", "Gulshan Ravi", "Mall Road"], timing: "08:45 AM", pickup: "Canal Road", fee: 14000 },
  ]

  useEffect(() => {
    checkExistingApplication()
  }, [])

  const checkExistingApplication = () => {
    const allApplications = JSON.parse(localStorage.getItem("transport_applications") || "[]")
    const existing = allApplications.find((app: any) => app.studentId === studentId)
    if (existing) {
      setExistingApplication(existing)
      setApplicationStatus(existing.status)
      setSelectedRoute(existing.routeId?.toString() || "")
    }
  }

  const applyForTransport = () => {
    if (!selectedRoute) {
      toast.error("Please select a route first")
      return
    }
    if (!studentId) {
      toast.error("Please login again")
      return
    }

    setApplying(true)
    
    const selectedRouteDetails = routes.find(r => r.id.toString() === selectedRoute)
    
    const application = {
      studentId: studentId,
      studentName: studentName,
      routeId: parseInt(selectedRoute),
      routeName: selectedRouteDetails?.name,
      pickupPoint: selectedRouteDetails?.pickup,
      pickupTime: selectedRouteDetails?.timing,
      fee: selectedRouteDetails?.fee,
      status: "Pending",
      appliedDate: new Date().toLocaleDateString(),
      updatedAt: new Date().toLocaleDateString()
    }

    // Get existing applications
    const existingApps = JSON.parse(localStorage.getItem("transport_applications") || "[]")
    
    // Check if already applied
    const alreadyApplied = existingApps.find((app: any) => app.studentId === studentId)
    
    if (alreadyApplied) {
      toast.error("You have already submitted an application")
      setApplying(false)
      return
    }
    
    // Add new application
    existingApps.push(application)
    localStorage.setItem("transport_applications", JSON.stringify(existingApps))
    
    setApplicationStatus("Pending")
    setExistingApplication(application)
    toast.success("Transport service application submitted!")
    setApplying(false)
  }

  const selectedRouteDetails = routes.find(r => r.id.toString() === selectedRoute)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text">Transport Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Apply for university transport service</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-4 border-b">
                <h2 className="text-xl font-semibold flex items-center gap-2"><Bus className="w-5 h-5" /> Available Routes</h2>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-800">
                {routes.map((route) => (
                  <div key={route.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="route"
                            value={route.id}
                            checked={selectedRoute === route.id.toString()}
                            onChange={(e) => setSelectedRoute(e.target.value)}
                            className="w-4 h-4 text-blue-600"
                            disabled={applicationStatus !== "Not Applied"}
                          />
                          <h3 className="font-semibold">{route.name}</h3>
                        </div>
                        <div className="mt-2 ml-6 space-y-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>Pickup Time: {route.timing}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>Pickup Point: {route.pickup}</span>
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            <span className="font-medium">Stops:</span> {route.stops.join(" → ")}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-600">PKR {route.fee.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">per semester</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Calendar className="w-4 h-4" /> Transport Application</h3>
              
              {applicationStatus === "Approved" ? (
                <div className="text-center py-4">
                  <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                  <p className="font-semibold">Transport Approved!</p>
                  <p className="text-sm text-gray-500">Your transport service has been confirmed</p>
                  {existingApplication && (
                    <div className="mt-3 p-3 bg-green-50 rounded-lg text-sm">
                      <p><strong>Route:</strong> {existingApplication.routeName}</p>
                      <p><strong>Pickup:</strong> {existingApplication.pickupPoint} at {existingApplication.pickupTime}</p>
                    </div>
                  )}
                </div>
              ) : applicationStatus === "Pending" ? (
                <div className="text-center py-4">
                  <Clock className="w-12 h-12 text-yellow-600 mx-auto mb-2" />
                  <p className="font-semibold">Application Pending</p>
                  <p className="text-sm text-gray-500">Your application is being processed</p>
                </div>
              ) : applicationStatus === "Rejected" ? (
                <div className="text-center py-4">
                  <Clock className="w-12 h-12 text-red-600 mx-auto mb-2" />
                  <p className="font-semibold">Application Rejected</p>
                  <p className="text-sm text-gray-500">Your application has been rejected</p>
                </div>
              ) : (
                <>
                  {selectedRouteDetails && (
                    <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                      <p className="text-sm font-medium">Selected Route: {selectedRouteDetails.name}</p>
                      <p className="text-sm">Fee: PKR {selectedRouteDetails.fee.toLocaleString()}/semester</p>
                      <p className="text-sm">Pickup: {selectedRouteDetails.pickup} at {selectedRouteDetails.timing}</p>
                    </div>
                  )}
                  <button
                    onClick={applyForTransport}
                    disabled={applying || !selectedRoute}
                    className="w-full px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all disabled:opacity-50"
                  >
                    {applying ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Submit Application"}
                  </button>
                </>
              )}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold mb-3">Transport Guidelines</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Bus passes must be displayed at all times</li>
                <li>• Report to designated pickup point on time</li>
                <li>• No food or drinks on the bus</li>
                <li>• Maintain discipline during travel</li>
                <li>• Contact transport office for route changes</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}