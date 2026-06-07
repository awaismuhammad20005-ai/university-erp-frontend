"use client"

import { useState, useEffect, useCallback } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { Calendar, Clock, MapPin, User, Loader2, RefreshCw, BookOpen } from "lucide-react"
import toast from "react-hot-toast"

interface TimetableEntry {
  id: number
  courseName: string
  courseCode: string
  day: string
  time: string
  room: string
  instructor: string
  department: string
}

interface EnrolledCourse {
  course_id?: number
  id?: number
  course_name: string
  course_code: string
  department?: string
  credits?: number
  semester?: number
  enrolled_date?: string
}

export default function StudentTimetablePage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [timetable, setTimetable] = useState<TimetableEntry[]>([])
  const [studentName, setStudentName] = useState("")
  const [studentId, setStudentId] = useState("")
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([])

  // Load student data first
  useEffect(() => {
    const name = localStorage.getItem("userName") || "Student"
    const id = localStorage.getItem("userId") || ""
    console.log("Student ID from localStorage:", id)
    setStudentName(name)
    setStudentId(id)
  }, [])

  // Load timetable when studentId is available
  useEffect(() => {
    if (studentId) {
      loadTimetable()
    }
  }, [studentId])

  const loadTimetable = async () => {
    if (!studentId) {
      console.log("No student ID found, skipping load")
      setLoading(false)
      return
    }

    try {
      console.log("Loading timetable for student:", studentId)
      
      // Fetch enrolled courses from database
      const enrollmentsRes = await fetch(`http://localhost/university_erp/api.php?action=get_enrollments&student_id=${studentId}`)
      const enrollmentsData = await enrollmentsRes.json()
      console.log("Enrolled courses from database:", enrollmentsData)
      
      let courses: EnrolledCourse[] = []
      if (enrollmentsData.success && enrollmentsData.enrollments) {
        courses = enrollmentsData.enrollments
        setEnrolledCourses(courses)
      } else {
        // Fallback to localStorage if no database records
        const localEnrollments = JSON.parse(localStorage.getItem("student_enrollments") || "[]")
        const myEnrollments = localEnrollments.filter((e: any) => e.studentId === studentId)
        courses = myEnrollments
        setEnrolledCourses(myEnrollments)
      }

      if (courses.length === 0) {
        setTimetable([])
        setLoading(false)
        return
      }

      // Define days and time slots
      const days: string[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
      const timeSlots: { time: string; period: number }[] = [
        { time: "09:00-10:30", period: 1 },
        { time: "10:45-12:15", period: 2 },
        { time: "13:00-14:30", period: 3 },
        { time: "14:45-16:15", period: 4 },
        { time: "16:30-18:00", period: 5 }
      ]

      // Generate timetable from enrolled courses
      const generatedTimetable: TimetableEntry[] = []
      
      courses.forEach((course: EnrolledCourse, idx: number) => {
        // Assign each course to a different day and time slot
        const dayIndex: number = idx % days.length
        const timeIndex: number = idx % timeSlots.length
        
        // Get instructor name
        const instructor: string = `Dr. ${course.department || "University"} Faculty`
        
        // Generate room number based on course
        const roomNumber: string = `${Math.floor(Math.random() * 200) + 100}`
        
        generatedTimetable.push({
          id: course.course_id || course.id || idx,
          courseName: course.course_name,
          courseCode: course.course_code,
          day: days[dayIndex],
          time: timeSlots[timeIndex].time,
          room: `Room ${roomNumber}`,
          instructor: instructor,
          department: course.department || "Computer Science"
        })
      })

      setTimetable(generatedTimetable)
      console.log("Generated timetable:", generatedTimetable)
      
    } catch (error) {
      console.error("Error loading timetable:", error)
      toast.error("Failed to load timetable")
      setTimetable([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    loadTimetable()
  }

  const days: string[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  const timeSlots: string[] = ["09:00-10:30", "10:45-12:15", "13:00-14:30", "14:45-16:15", "16:30-18:00"]

  const getCourseForTimeSlot = (day: string, time: string): TimetableEntry | undefined => {
    return timetable.find((t: TimetableEntry) => t.day === day && t.time === time)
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
        <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">My Timetable</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Spring 2025 Semester Schedule</p>
            <p className="text-sm text-gray-500 mt-1">Student: {studentName}</p>
            <p className="text-sm text-blue-600 mt-1">Enrolled Courses: {enrolledCourses.length}</p>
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

        {enrolledCourses.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
            <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Timetable Available</h3>
            <p className="text-gray-500">You don't have any courses enrolled yet.</p>
            <p className="text-sm text-gray-400 mt-2">Please enroll in courses from the "My Courses" page.</p>
            <a href="/student/my-courses" className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Go to My Courses
            </a>
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-blue-50 dark:bg-blue-900/20">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">Time / Day</th>
                      {days.map((day: string) => (
                        <th key={day} className="px-4 py-3 text-left text-sm font-medium">{day}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeSlots.map((time: string) => (
                      <tr key={time} className="border-t border-gray-200 dark:border-gray-800">
                        <td className="px-4 py-3 font-medium bg-gray-50 dark:bg-gray-800 text-sm">{time}</td>
                        {days.map((day: string) => {
                          const course = getCourseForTimeSlot(day, time)
                          return (
                            <td key={`${day}-${time}`} className="px-4 py-3 align-top">
                              {course ? (
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2">
                                  <p className="font-medium text-sm">{course.courseName}</p>
                                  <p className="text-xs text-gray-500">{course.courseCode}</p>
                                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                                    <MapPin className="w-3 h-3" />
                                    <span>{course.room}</span>
                                  </div>
                                  <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-400">
                                    <User className="w-3 h-3" />
                                    <span>{course.instructor}</span>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-300 text-sm">-</span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Course List Summary */}
            <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> Your Enrolled Courses</h3>
              <div className="flex flex-wrap gap-2">
                {enrolledCourses.map((course: EnrolledCourse, idx: number) => (
                  <span key={idx} className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 text-xs">
                    {course.course_name}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
                <h3 className="font-semibold mb-2 flex items-center gap-2"><Clock className="w-4 h-4" /> Class Timings</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>09:00 - 10:30: First Period</li>
                  <li>10:45 - 12:15: Second Period</li>
                  <li>13:00 - 14:30: Third Period</li>
                  <li>14:45 - 16:15: Fourth Period</li>
                  <li>16:30 - 18:00: Fifth Period</li>
                </ul>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
                <h3 className="font-semibold mb-2 flex items-center gap-2"><Calendar className="w-4 h-4" /> Semester Information</h3>
                <p className="text-sm text-gray-600">Spring 2025 Semester runs from January to May 2025</p>
                <p className="text-sm text-gray-600 mt-1">Mid-term exams: March 2025</p>
                <p className="text-sm text-gray-600">Final exams: May 2025</p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}