"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { Award, Loader2, RefreshCw, TrendingUp, TrendingDown, AlertCircle } from "lucide-react"
import { getStudentMarks } from "@/lib/api"
import toast from "react-hot-toast"

interface Mark {
  id: number
  subject_name: string
  exam_type: string
  marks_obtained: number
  total_marks: number
  percentage: number
  grade: string
  exam_date?: string
  semester?: number
}

export default function StudentResultsPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [results, setResults] = useState<Mark[]>([])
  const [error, setError] = useState<string | null>(null)
  const [studentId, setStudentId] = useState("")
  const [summary, setSummary] = useState({ totalMarks: 0, obtainedMarks: 0, percentage: 0, cgpa: 0 })

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    console.log("Student ID from localStorage:", id)
    setStudentId(id)
    loadResults(id)
  }, [])

  const loadResults = async (id: string) => {
    if (!id) {
      console.log("No student ID found")
      setLoading(false)
      return
    }

    try {
      console.log("Loading results for student:", id)
      const data = await getStudentMarks(id)
      console.log("Marks data received:", data)
      
      if (data?.success && data.marks && data.marks.length > 0) {
        setResults(data.marks)
        calculateSummary(data.marks)
        setError(null)
      } else {
        setResults([])
        setError("No marks found for this student")
        setSummary({ totalMarks: 0, obtainedMarks: 0, percentage: 0, cgpa: 0 })
      }
    } catch (error) {
      console.error("Error loading results:", error)
      setError("Failed to load results")
      toast.error("Failed to load results")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const calculateSummary = (marks: Mark[]) => {
    let total = 0
    let obtained = 0
    
    marks.forEach(m => {
      const obtainedMark = typeof m.marks_obtained === 'number' ? m.marks_obtained : parseFloat(m.marks_obtained as any) || 0
      const totalMark = typeof m.total_marks === 'number' ? m.total_marks : parseFloat(m.total_marks as any) || 100
      
      total += totalMark
      obtained += obtainedMark
    })
    
    const percentage = total > 0 ? (obtained / total) * 100 : 0
    const cgpa = (percentage / 100) * 4
    
    setSummary({ 
      totalMarks: total, 
      obtainedMarks: obtained, 
      percentage: parseFloat(percentage.toFixed(2)), 
      cgpa: parseFloat(cgpa.toFixed(2)) 
    })
  }

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: "A+", points: 4.0, color: "text-green-600" }
    if (percentage >= 80) return { grade: "A", points: 3.7, color: "text-green-500" }
    if (percentage >= 75) return { grade: "B+", points: 3.3, color: "text-blue-600" }
    if (percentage >= 70) return { grade: "B", points: 3.0, color: "text-blue-500" }
    if (percentage >= 65) return { grade: "C+", points: 2.7, color: "text-yellow-600" }
    if (percentage >= 60) return { grade: "C", points: 2.5, color: "text-yellow-500" }
    if (percentage >= 50) return { grade: "D", points: 2.0, color: "text-orange-500" }
    return { grade: "F", points: 0.0, color: "text-red-600" }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadResults(studentId)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <StudentSidebar />
        <main className="ml-64 p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">My Results</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">View your academic results and grades</p>
            <p className="text-sm text-gray-500 mt-1">Student ID: {studentId}</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <p className="text-sm text-yellow-600 dark:text-yellow-400">{error}</p>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-500">CGPA</span>
            </div>
            <p className="text-3xl font-bold">{summary.cgpa.toFixed(2)}</p>
            <p className="text-sm text-gray-500">out of 4.00</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-500">Percentage</span>
            </div>
            <p className="text-3xl font-bold">{summary.percentage.toFixed(2)}%</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-500">Total Marks</span>
            </div>
            <p className="text-3xl font-bold">{summary.obtainedMarks}</p>
            <p className="text-sm text-gray-500">out of {summary.totalMarks}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-2">
              <TrendingDown className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-gray-500">Records</span>
            </div>
            <p className="text-3xl font-bold">{results.length}</p>
            <p className="text-sm text-gray-500">Total Results</p>
          </div>
        </div>

        {/* Results Table */}
        {results.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Results Found</h3>
            <p className="text-gray-500">No results have been published yet.</p>
            <p className="text-sm text-gray-400 mt-2">Marks will appear here once entered by teachers.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-medium">Subject</th>
                    <th className="px-6 py-3 text-left text-sm font-medium">Exam Type</th>
                    <th className="px-6 py-3 text-left text-sm font-medium">Marks</th>
                    <th className="px-6 py-3 text-left text-sm font-medium">Percentage</th>
                    <th className="px-6 py-3 text-left text-sm font-medium">Grade</th>
                    <th className="px-6 py-3 text-left text-sm font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, idx) => {
                    const percent = (result.marks_obtained / result.total_marks) * 100
                    const gradeInfo = getGrade(percent)
                    return (
                      <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                        <td className="px-6 py-4 font-medium">{result.subject_name}</td>
                        <td className="px-6 py-4">{result.exam_type}</td>
                        <td className="px-6 py-4">{result.marks_obtained} / {result.total_marks}</td>
                        <td className="px-6 py-4">{percent.toFixed(1)}%</td>
                        <td className={`px-6 py-4 font-bold ${gradeInfo.color}`}>{gradeInfo.grade}</td>
                        <td className="px-6 py-4">
                          {percent >= 50 ? (
                            <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs">Pass</span>
                          ) : (
                            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs">Fail</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Debug Info - Remove after testing */}
        {results.length === 0 && (
          <div className="mt-4 p-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs">
            <p className="font-semibold mb-2">Debug Info:</p>
            <p>Student ID: {studentId || "Not found"}</p>
            <p>API URL: http://localhost/university_erp/api.php?action=get_student_marks&student_id={studentId}</p>
            <p>Try opening this URL in your browser to see if marks exist.</p>
          </div>
        )}
      </main>
    </div>
  )
}