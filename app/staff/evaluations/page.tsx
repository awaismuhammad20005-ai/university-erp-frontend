"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "../components/StaffSidebar"
import { ClipboardList, Star, Search, Loader2 } from "lucide-react"

export default function StaffEvaluationsPage() {
  const [evaluations, setEvaluations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [userRole, setUserRole] = useState("admin")
  const [avgTeacherRating, setAvgTeacherRating] = useState(0)
  const [avgCourseRating, setAvgCourseRating] = useState(0)

  useEffect(() => {
    setUserRole(localStorage.getItem("userRole") || "admin")
    loadEvaluations()
  }, [])

  const loadEvaluations = () => {
    const saved = localStorage.getItem("course_evaluations")
    if (saved) {
      const evals = Object.entries(JSON.parse(saved)).map(([courseId, data]: [string, any]) => ({
        courseId,
        courseName: data.courseName,
        teacherRating: data.teacherRating || 0,
        courseRating: data.courseRating || 0,
        comment: data.comment,
        submittedAt: new Date().toLocaleDateString()
      }))
      setEvaluations(evals)
      
      // Calculate averages
      if (evals.length > 0) {
        const totalTeacher = evals.reduce((sum, e) => sum + (e.teacherRating || 0), 0)
        const totalCourse = evals.reduce((sum, e) => sum + (e.courseRating || 0), 0)
        setAvgTeacherRating(parseFloat((totalTeacher / evals.length).toFixed(1)))
        setAvgCourseRating(parseFloat((totalCourse / evals.length).toFixed(1)))
      } else {
        setAvgTeacherRating(0)
        setAvgCourseRating(0)
      }
    } else {
      setEvaluations([])
      setAvgTeacherRating(0)
      setAvgCourseRating(0)
    }
    setLoading(false)
  }

  const filteredEvals = evaluations.filter(e => 
    e.courseName?.toLowerCase().includes(search.toLowerCase())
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
          <h1 className="text-3xl font-bold gradient-text">Course Evaluations</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View student feedback and ratings</p>
          {userRole === "teacher" && (
            <p className="text-sm text-blue-600 mt-1">You can view evaluation results for your courses</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-800">
            <ClipboardList className="w-8 h-8 mx-auto text-blue-600 mb-2" />
            <p className="text-2xl font-bold text-blue-600">{evaluations.length}</p>
            <p className="text-gray-500">Total Evaluations</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-800">
            <div className="flex justify-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={`w-5 h-5 ${i <= Math.round(avgTeacherRating) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} />
              ))}
            </div>
            <p className="text-2xl font-bold text-blue-600">{avgTeacherRating}</p>
            <p className="text-gray-500">Avg Teacher Rating</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-800">
            <div className="flex justify-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={`w-5 h-5 ${i <= Math.round(avgCourseRating) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} />
              ))}
            </div>
            <p className="text-2xl font-bold text-blue-600">{avgCourseRating}</p>
            <p className="text-gray-500">Avg Course Rating</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium">Course</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Teacher Rating</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Course Rating</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Feedback</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">
                      No evaluations found
                    </td>
                  </tr>
                ) : (
                  filteredEvals.map((e, idx) => (
                    <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                      <td className="px-6 py-4 font-medium">{e.courseName}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className={`w-4 h-4 ${i <= (e.teacherRating || 0) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className={`w-4 h-4 ${i <= (e.courseRating || 0) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-md truncate">{e.comment || "-"}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{e.submittedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}