"use client"

import { useState, useEffect } from "react"

export default function DebugStoragePage() {
  const [hostelApps, setHostelApps] = useState<any[]>([])
  const [transportApps, setTransportApps] = useState<any[]>([])

  useEffect(() => {
    const hostel = localStorage.getItem("hostel_applications")
    const transport = localStorage.getItem("transport_applications")
    
    if (hostel) setHostelApps(JSON.parse(hostel))
    if (transport) setTransportApps(JSON.parse(transport))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug: Shared Storage Data</h1>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Hostel Applications ({hostelApps.length})</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-64">
          {JSON.stringify(hostelApps, null, 2)}
        </pre>
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-2">Transport Applications ({transportApps.length})</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-64">
          {JSON.stringify(transportApps, null, 2)}
        </pre>
      </div>
      
      <div className="mt-4 flex gap-2">
        <button 
          onClick={() => { localStorage.removeItem("hostel_applications"); window.location.reload(); }}
          className="px-4 py-2 bg-red-500 text-white rounded"
        >
          Clear Hostel Apps
        </button>
        <button 
          onClick={() => { localStorage.removeItem("transport_applications"); window.location.reload(); }}
          className="px-4 py-2 bg-red-500 text-white rounded"
        >
          Clear Transport Apps
        </button>
      </div>
    </div>
  )
}