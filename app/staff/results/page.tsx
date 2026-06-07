"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "../components/StaffSidebar"
import { Award, Search, Loader2, RefreshCw, Save, AlertCircle } from "lucide-react"
import { studentAPI, courseAPI } from "@/lib/api"
import toast from "react-hot-toast"

interface Student {
  id: number
  student_id: string
  full_name: string
  program: string
  email: string
}

interface Course {
  id: number
  course_name: string
  course_code: string
  department: string
  credits: number
}

export default function StaffResultsPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedStudent, setSelectedStudent] = useState("")
  const [selectedCourse, setSelectedCourse] = useState("")
  const [selectedExamType, setSelectedExamType] = useState("Mid Term")
  const [marks, setMarks] = useState("")
  const [totalMarks, setTotalMarks] = useState("100")
  const [search, setSearch] = useState("")
  const [userRole, setUserRole] = useState("admin")
  const [error, setError] = useState<string>("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const role = localStorage.getItem("userRole") || "admin"
    setUserRole(role)
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const studentsData = await studentAPI.getAll()
      const coursesData = await courseAPI.getAll()
      
      if (studentsData.success && studentsData.students) {
        setStudents(studentsData.students)
      }
      if (coursesData.success && coursesData.courses) {
        setCourses(coursesData.courses)
      }
    } catch (err) {
      console.error("Error loading data:", err)
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const handleSaveMarks = async () => {
    setError("")
    
    if (!selectedStudent) {
      toast.error("Please select a student")
      return
    }
    if (!selectedCourse) {
      toast.error("Please select a course")
      return
    }
    if (!marks || marks === "") {
      toast.error("Please enter marks")
      return
    }
    
    const marksValue = parseInt(marks)
    const totalMarksValue = parseInt(totalMarks)
    
    if (isNaN(marksValue)) {
      toast.error("Please enter valid marks")
      return
    }
    if (isNaN(totalMarksValue) || totalMarksValue <= 0) {
      toast.error("Total marks must be greater than 0")
      return
    }
    if (marksValue < 0 || marksValue > totalMarksValue) {
      toast.error(`Marks must be between 0 and ${totalMarksValue}`)
      return
    }

    setSaving(true)

    try {
      const response = await fetch("http://localhost/university_erp/api.php?action=save_marks", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          student_id: parseInt(selectedStudent),
          course_id: parseInt(selectedCourse),
          exam_type: selectedExamType,
          marks_obtained: marksValue,
          total_marks: totalMarksValue
        })
      })
      
      const textResponse = await response.text()
      console.log("Raw response:", textResponse)
      
      let data
      try {
        data = JSON.parse(textResponse)
      } catch (e) {
        console.error("Failed to parse JSON:", textResponse)
        toast.error("Server returned invalid response")
        setError("Server error. Please check backend.")
        setSaving(false)
        return
      }
      
      if (data.success) {
        toast.success("Marks saved successfully!")
        setMarks("")
      } else {
        const errorMsg = data.message || "Failed to save marks"
        toast.error(errorMsg)
        setError(errorMsg)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error occurred"
      console.error("Error saving marks:", errorMsg)
      toast.error("Error saving marks: " + errorMsg)
      setError(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const filteredStudents = students.filter((s) => 
    s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id?.toLowerCase().includes(search.toLowerCase())
  )

  const examTypes = ["Mid Term", "Final Exam", "Quiz 1", "Quiz 2", "Assignment", "Project", "Lab"]
  const totalMarksOptions = [50, 100, 150, 200, 250, 300]

  // Calculate percentage safely
  const marksNum = parseInt(marks) || 0
  const totalMarksNum = parseInt(totalMarks) || 100
  const calculatedPercentage = totalMarksNum > 0 ? ((marksNum / totalMarksNum) * 100).toFixed(1) : 0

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
        <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Results Management</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Enter and manage student grades</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm text-red-500">Error: {error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Enter Marks */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" /> Enter Marks
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Select Student
                </label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.student_id} - {s.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Select Course
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.course_name} ({c.course_code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Exam Type
                </label>
                <select
                  value={selectedExamType}
                  onChange={(e) => setSelectedExamType(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {examTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Total Marks
                  </label>
                  <select
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {totalMarksOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                    <option value="custom">Custom Value</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Obtained Marks
                  </label>
                  <input
                    type="number"
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                    min="0"
                    max={totalMarksNum}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter marks"
                  />
                </div>
              </div>
              {totalMarks === "custom" && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Custom Total Marks
                  </label>
                  <input
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    min="1"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter total marks (e.g., 50, 100, 150)"
                  />
                </div>
              )}
              <div className="text-sm text-gray-500">
                Percentage: {calculatedPercentage}%
              </div>
              <button
                onClick={handleSaveMarks}
                disabled={saving}
                className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? "Saving..." : "Save Marks"}
              </button>
            </div>
          </div>

          {/* Right Panel - Student List */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Student Results</h2>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-2 text-left text-gray-700 dark:text-gray-300">Student ID</th>
                    <th className="px-4 py-2 text-left text-gray-700 dark:text-gray-300">Name</th>
                    <th className="px-4 py-2 text-left text-gray-700 dark:text-gray-300">Program</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="border-t border-gray-200 dark:border-gray-700">
                      <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{s.student_id}</td>
                      <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{s.full_name}</td>
                      <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{s.program}</td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr className="border-t border-gray-200 dark:border-gray-700">
                      <td colSpan={3} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}