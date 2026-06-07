"use client"

import { useState, useEffect } from "react"

export default function DebugEnrollPage() {
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [studentId, setStudentId] = useState("")

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    
    const stored = localStorage.getItem("student_enrollments")
    if (stored) {
      setEnrollments(JSON.parse(stored))
    }
  }, [])

  const clearEnrollments = () => {
    localStorage.removeItem("student_enrollments")
    window.location.reload()
  }

  const addSampleEnrollment = () => {
    const stored = localStorage.getItem("student_enrollments")
    let enrollments = stored ? JSON.parse(stored) : []
    
    enrollments.push({
      id: Date.now(),
      studentId: studentId,
      courseId: 999,
      courseName: "Sample Course",
      courseCode: "SAMP101",
      department: "Computer Science",
      semester: 3,
      enrolledDate: new Date().toLocaleDateString(),
      status: "Active"
    })
    
    localStorage.setItem("student_enrollments", JSON.stringify(enrollments))
    window.location.reload()
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Enrollments</h1>
      <p className="mb-2">Student ID: <strong>{studentId || "Not logged in"}</strong></p>
      
      <div className="mb-4 flex gap-2">
        <button onClick={addSampleEnrollment} className="px-4 py-2 bg-blue-500 text-white rounded">Add Sample Enrollment</button>
        <button onClick={clearEnrollments} className="px-4 py-2 bg-red-500 text-white rounded">Clear All Enrollments</button>
      </div>
      
      <div className="bg-gray-100 p-4 rounded overflow-auto">
        <pre>{JSON.stringify(enrollments, null, 2)}</pre>
      </div>
    </div>
  )
}