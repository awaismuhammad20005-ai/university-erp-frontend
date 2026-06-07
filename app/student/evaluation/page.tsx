"use client"

import { useState, useEffect } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { ClipboardList, Star, Loader2, RefreshCw, CheckCircle, User, BookOpen, AlertCircle } from "lucide-react"
import { courseAPI } from "@/lib/api"
import toast from "react-hot-toast"

interface Evaluation {
  teacherRating: number
  courseRating: number
  teacherComment: string
  courseComment: string
  submitted: boolean
  courseName: string
  teacherName: string
  submittedAt?: string
}

export default function StudentEvaluationPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [courses, setCourses] = useState<any[]>([])
  const [evaluations, setEvaluations] = useState<Record<string, Evaluation>>({})
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({})
  const [studentId, setStudentId] = useState("")

  useEffect(() => {
    const id = localStorage.getItem("userId") || ""
    setStudentId(id)
    loadCourses()
    loadSavedEvaluations()
  }, [])

  const loadCourses = async () => {
    try {
      // Get enrolled courses from localStorage
      const localEnrollments = JSON.parse(localStorage.getItem("student_enrollments") || "[]")
      const myEnrollments = localEnrollments.filter((e: any) => e.studentId === studentId)
      
      console.log("Enrolled courses from localStorage:", myEnrollments)
      
      if (myEnrollments.length > 0) {
        // Convert localStorage enrollments to course format
        const enrolledCoursesList = myEnrollments.map((enrollment: any) => ({
          id: enrollment.courseId,
          course_name: enrollment.courseName,
          course_code: enrollment.courseCode || `CS${enrollment.courseId}`,
          department: enrollment.department || "Computer Science",
          credits: enrollment.credits || 3,
          semester: enrollment.semester || 3
        }))
        setCourses(enrolledCoursesList)
      } else {
        // Try to get from API as fallback
        const allCourses = await courseAPI.getAll()
        let available: any[] = []
        if (allCourses?.success && allCourses.courses) {
          available = allCourses.courses
        } else if (Array.isArray(allCourses)) {
          available = allCourses
        }
        setCourses(available.slice(0, 5)) // Show first 5 courses for demo
      }
    } catch (error) {
      console.error("Error loading courses:", error)
      toast.error("Failed to load courses")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const loadSavedEvaluations = () => {
    const saved = localStorage.getItem("course_evaluations")
    if (saved) {
      const parsed = JSON.parse(saved)
      setEvaluations(parsed)
      const submittedStatus: Record<string, boolean> = {}
      Object.keys(parsed).forEach(key => {
        submittedStatus[key] = parsed[key].submitted || false
      })
      setSubmitted(submittedStatus)
    }
  }

  const handleTeacherRatingChange = (courseId: string, value: number) => {
    setEvaluations(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        teacherRating: value,
        courseName: courses.find(c => c.id.toString() === courseId)?.course_name,
        teacherName: `Dr. ${courses.find(c => c.id.toString() === courseId)?.department || "University"} Faculty`,
        submitted: false
      }
    }))
  }

  const handleCourseRatingChange = (courseId: string, value: number) => {
    setEvaluations(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        courseRating: value,
        courseName: courses.find(c => c.id.toString() === courseId)?.course_name,
        teacherName: `Dr. ${courses.find(c => c.id.toString() === courseId)?.department || "University"} Faculty`,
        submitted: false
      }
    }))
  }

  const handleTeacherCommentChange = (courseId: string, comment: string) => {
    setEvaluations(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        teacherComment: comment,
        courseName: courses.find(c => c.id.toString() === courseId)?.course_name,
        submitted: false
      }
    }))
  }

  const handleCourseCommentChange = (courseId: string, comment: string) => {
    setEvaluations(prev => ({
      ...prev,
      [courseId]: {
        ...prev[courseId],
        courseComment: comment,
        courseName: courses.find(c => c.id.toString() === courseId)?.course_name,
        submitted: false
      }
    }))
  }

  const submitEvaluation = (courseId: string) => {
    const evaluation = evaluations[courseId]
    if (!evaluation || !evaluation.teacherRating || !evaluation.courseRating) {
      toast.error("Please rate both teacher and course before submitting")
      return
    }

    const updated = { 
      ...evaluations, 
      [courseId]: { 
        ...evaluation, 
        submitted: true,
        submittedAt: new Date().toLocaleString()
      } 
    }
    setEvaluations(updated)
    setSubmitted(prev => ({ ...prev, [courseId]: true }))
    localStorage.setItem("course_evaluations", JSON.stringify(updated))
    toast.success("Evaluation submitted successfully! Thank you for your feedback.")
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadCourses()
    loadSavedEvaluations()
  }

  const StarRating = ({ value, onChange, label }: { value: number, onChange: (val: number) => void, label?: string }) => (
    <div className="flex flex-col gap-1">
      {label && <span className="text-xs text-gray-500">{label}</span>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={`text-2xl transition-all hover:scale-110 ${star <= value ? "text-yellow-500" : "text-gray-300"}`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  )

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
            <h1 className="text-3xl font-bold gradient-text">QEC Evaluation</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Evaluate your teachers and courses</p>
            <p className="text-sm text-blue-600 mt-1">Your feedback helps improve quality of education</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {courses.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <ClipboardList className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Courses Available</h3>
            <p className="text-gray-500">You don't have any courses to evaluate yet.</p>
            <a href="/student/my-courses" className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Enroll in Courses
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {courses.map((course) => {
              const courseIdStr = course.id.toString()
              const evaluation = evaluations[courseIdStr] || {
                teacherRating: 0,
                courseRating: 0,
                teacherComment: "",
                courseComment: "",
                submitted: false,
                courseName: course.course_name,
                teacherName: `Dr. ${course.department || "University"} Faculty`
              }
              const isSubmitted = submitted[courseIdStr]

              return (
                <div key={course.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  {/* Course Header */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-semibold">{course.course_name}</h2>
                        <p className="text-sm text-gray-500">{course.course_code} | {course.credits} Credits | Semester {course.semester}</p>
                      </div>
                      {isSubmitted && (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          Submitted
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    {isSubmitted ? (
                      <div className="text-center py-8">
                        <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                        <p className="text-green-600 font-medium text-lg">Thank you for your feedback!</p>
                        <p className="text-sm text-gray-500 mt-1">Your evaluation has been submitted successfully.</p>
                        {evaluation.submittedAt && (
                          <p className="text-xs text-gray-400 mt-2">Submitted on: {evaluation.submittedAt}</p>
                        )}
                      </div>
                    ) : (
                      <>
                        {/* Teacher Evaluation Section */}
                        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                          <div className="flex items-center gap-2 mb-4">
                            <User className="w-5 h-5 text-blue-600" />
                            <h3 className="font-semibold text-lg">Teacher Evaluation</h3>
                            <span className="text-sm text-gray-500">({evaluation.teacherName})</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium mb-2">Rate the Teacher *</label>
                              <StarRating
                                value={evaluation.teacherRating}
                                onChange={(val) => handleTeacherRatingChange(courseIdStr, val)}
                              />
                              <div className="mt-2 text-xs text-gray-400">
                                {evaluation.teacherRating === 0 && "Click on stars to rate"}
                                {evaluation.teacherRating === 1 && "Poor - Needs significant improvement"}
                                {evaluation.teacherRating === 2 && "Fair - Below expectations"}
                                {evaluation.teacherRating === 3 && "Good - Meets expectations"}
                                {evaluation.teacherRating === 4 && "Very Good - Exceeds expectations"}
                                {evaluation.teacherRating === 5 && "Excellent - Outstanding performance"}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Comments for Teacher</label>
                              <textarea
                                rows={3}
                                value={evaluation.teacherComment || ""}
                                onChange={(e) => handleTeacherCommentChange(courseIdStr, e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Share your feedback about the teacher's teaching style, communication, and support..."
                              />
                            </div>
                          </div>
                        </div>

                        {/* Course Evaluation Section */}
                        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                          <div className="flex items-center gap-2 mb-4">
                            <BookOpen className="w-5 h-5 text-green-600" />
                            <h3 className="font-semibold text-lg">Course Evaluation</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium mb-2">Rate the Course Content *</label>
                              <StarRating
                                value={evaluation.courseRating}
                                onChange={(val) => handleCourseRatingChange(courseIdStr, val)}
                              />
                              <div className="mt-2 text-xs text-gray-400">
                                {evaluation.courseRating === 0 && "Click on stars to rate"}
                                {evaluation.courseRating === 1 && "Poor - Outdated content"}
                                {evaluation.courseRating === 2 && "Fair - Needs improvement"}
                                {evaluation.courseRating === 3 && "Good - Relevant content"}
                                {evaluation.courseRating === 4 && "Very Good - Well structured"}
                                {evaluation.courseRating === 5 && "Excellent - Highly valuable"}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Comments for Course</label>
                              <textarea
                                rows={3}
                                value={evaluation.courseComment || ""}
                                onChange={(e) => handleCourseCommentChange(courseIdStr, e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Share your feedback about the course content, workload, and learning outcomes..."
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            onClick={() => submitEvaluation(courseIdStr)}
                            className="px-6 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all flex items-center gap-2"
                          >
                            <ClipboardList className="w-4 h-4" />
                            Submit Evaluation
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}