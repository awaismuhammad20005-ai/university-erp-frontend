"use client"

import { useState, useEffect } from "react"

export default function DebugEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [studentId, setStudentId] = useState("")

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    
    const stored = localStorage.getItem("student_enrollments")
    if (stored) {
      const all = JSON.parse(stored)
      const myEnrollments = all.filter((e: any) => e.studentId === id)
      setEnrollments(myEnrollments)
    }
  }, [])

  const clearEnrollments = () => {
    const stored = JSON.parse(localStorage.getItem("student_enrollments") || "[]")
    const filtered = stored.filter((e: any) => e.studentId !== studentId)
    localStorage.setItem("student_enrollments", JSON.stringify(filtered))
    window.location.reload()
  }

  const addTestEnrollment = () => {
    const stored = JSON.parse(localStorage.getItem("student_enrollments") || "[]")
    const testCourse = {
      id: Date.now(),
      studentId: studentId,
      courseId: 999,
      courseName: "Test Course",
      courseCode: "TEST101",
      department: "Computer Science",
      credits: 3,
      semester: 3,
      enrolledDate: new Date().toLocaleDateString(),
      status: "Active"
    }
    stored.push(testCourse)
    localStorage.setItem("student_enrollments", JSON.stringify(stored))
    window.location.reload()
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug: Enrollments</h1>
      <p className="mb-2">Student ID: <strong>{studentId || "Not logged in"}</strong></p>
      
      <div className="mb-4 flex gap-2">
        <button onClick={addTestEnrollment} className="px-4 py-2 bg-blue-500 text-white rounded">Add Test Enrollment</button>
        <button onClick={clearEnrollments} className="px-4 py-2 bg-red-500 text-white rounded">Clear My Enrollments</button>
      </div>
      
      <div className="bg-gray-100 p-4 rounded overflow-auto">
        <pre>{JSON.stringify(enrollments, null, 2)}</pre>
      </div>
      
      <div className="mt-4">
        <h2 className="text-lg font-semibold mb-2">Raw localStorage:</h2>
        <pre className="bg-gray-100 p-4 rounded overflow-auto">
          {localStorage.getItem("student_enrollments") || "Empty"}
        </pre>
      </div>
    </div>
  )
}