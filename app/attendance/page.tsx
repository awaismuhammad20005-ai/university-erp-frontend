"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { Calendar, Search, Loader2, RefreshCw, CheckCircle, XCircle, Clock, Save, Users, BookOpen } from "lucide-react"
import { attendanceAPI } from "@/lib/api"
import toast from "react-hot-toast"

export default function AttendancePage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [attendance, setAttendance] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [attendanceData, setAttendanceData] = useState<Record<number, string>>({})
  const [viewMode, setViewMode] = useState<"mark" | "view">("mark")
  const [search, setSearch] = useState("")
  const [filterStudent, setFilterStudent] = useState("")
  const [filterSubject, setFilterSubject] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Load attendance records
      const data = await attendanceAPI.getAll()
      if (data && data.success && data.attendance) {
        setAttendance(data.attendance)
      }

      // Load students for filters
      const studentsRes = await fetch("http://localhost/university_erp/api.php?action=students")
      const studentsData = await studentsRes.json()
      if (studentsData.success && studentsData.students) {
        setStudents(studentsData.students)
      }

      // Get teacher ID from localStorage
      const teacherId = localStorage.getItem("teacherId") || "1"
      
      // Load subjects from teacher_subjects (subjects assigned to this teacher)
      console.log("Loading subjects for teacher ID:", teacherId)
      const subjectsRes = await fetch(`http://localhost/university_erp/api.php?action=get_teacher_subjects&teacher_id=${teacherId}`)
      const subjectsData = await subjectsRes.json()
      console.log("Teacher subjects response:", subjectsData)
      
      if (subjectsData.success && subjectsData.subjects && subjectsData.subjects.length > 0) {
        setSubjects(subjectsData.subjects)
      } else {
        // Fallback: try to load from courses
        const coursesRes = await fetch("http://localhost/university_erp/api.php?action=courses")
        const coursesData = await coursesRes.json()
        if (coursesData.success && coursesData.courses) {
          setSubjects(coursesData.courses)
        }
      }
    } catch (error) {
      console.error("Error loading data:", error)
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

  const loadStudentsForAttendance = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject first")
      return
    }

    setLoading(true)
    try {
      // Get students using the API endpoint
      const response = await fetch(`http://localhost/university_erp/api.php?action=get_subject_students&subject_id=${selectedSubject}&date=${selectedDate}`)
      const data = await response.json()
      console.log("Students loaded:", data)
      
      if (data.success && data.students) {
        const initialStatus: Record<number, string> = {}
        data.students.forEach((s: any) => {
          initialStatus[s.id] = s.status || "Present"
        })
        setAttendanceData(initialStatus)
        setStudents(data.students)
        
        if (data.students.length === 0) {
          toast.error("No students found for this subject.")
        }
      } else {
        toast.error(data.message || "Failed to load students")
        setStudents([])
      }
    } catch (error) {
      console.error("Error loading students:", error)
      toast.error("Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  const updateAttendanceStatus = (studentId: number, status: string) => {
    setAttendanceData(prev => ({ ...prev, [studentId]: status }))
  }

  const saveAttendance = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject")
      return
    }

    setSaving(true)
    try {
      const attendanceList = Object.entries(attendanceData).map(([studentId, status]) => ({
        student_id: parseInt(studentId),
        status: status
      }))

      const response = await fetch("http://localhost/university_erp/api.php?action=save_attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject_id: parseInt(selectedSubject),
          date: selectedDate,
          attendance: attendanceList
        })
      })
      
      const result = await response.json()
      if (result.success) {
        toast.success("Attendance saved successfully!")
        loadStudentsForAttendance()
        loadData()
      } else {
        toast.error(result.message || "Failed to save attendance")
      }
    } catch (error) {
      console.error("Error saving attendance:", error)
      toast.error("Error saving attendance")
    } finally {
      setSaving(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "Present":
        return <span className="flex items-center gap-1 text-green-500"><CheckCircle className="w-4 h-4" /> Present</span>
      case "Absent":
        return <span className="flex items-center gap-1 text-red-500"><XCircle className="w-4 h-4" /> Absent</span>
      case "Late":
        return <span className="flex items-center gap-1 text-yellow-500"><Clock className="w-4 h-4" /> Late</span>
      default:
        return <span>{status}</span>
    }
  }

  const filteredAttendance = attendance.filter(record => {
    const matchesStudent = !filterStudent || record.student_id === filterStudent
    const matchesSubject = !filterSubject || record.subject_name === filterSubject
    const matchesSearch = !search || 
      record.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      record.subject_name?.toLowerCase().includes(search.toLowerCase())
    return matchesStudent && matchesSubject && matchesSearch
  })

  const totalPresent = attendance.filter(a => a.status === "Present").length
  const totalAbsent = attendance.filter(a => a.status === "Absent").length
  const totalLate = attendance.filter(a => a.status === "Late").length
  const totalRecords = attendance.length
  const attendanceRate = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 0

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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Attendance Management</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Mark and view student attendance</p>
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

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setViewMode("mark")}
            className={`px-6 py-2 rounded-xl font-medium transition-all ${viewMode === "mark" ? "bg-purple-600 text-white" : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Mark Attendance
          </button>
          <button
            onClick={() => setViewMode("view")}
            className={`px-6 py-2 rounded-xl font-medium transition-all ${viewMode === "view" ? "bg-purple-600 text-white" : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            View Records
          </button>
        </div>

        {viewMode === "mark" ? (
          // Mark Attendance Section
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Mark Attendance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Select Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  <option value="">-- Select Subject --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subject_name || s.course_name} ({s.subject_code || s.course_code}) - {s.program || s.department} - Semester {s.semester}
                    </option>
                  ))}
                </select>
                {subjects.length === 0 && (
                  <p className="text-sm text-red-500 mt-1">
                    No subjects found. Please add subjects in "My Subjects" page first.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={loadStudentsForAttendance}
                  className="w-full px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all"
                >
                  Load Students
                </button>
              </div>
            </div>

            {/* Students List for Attendance Marking */}
            {students.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold mb-3">Student List</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-3 text-left">Student ID</th>
                        <th className="px-4 py-3 text-left">Student Name</th>
                        <th className="px-4 py-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id} className="border-t border-gray-200 dark:border-gray-700">
                          <td className="px-4 py-3">{student.student_id}</td>
                          <td className="px-4 py-3">{student.full_name}</td>
                          <td className="px-4 py-3">
                            <select
                              value={attendanceData[student.id] || "Present"}
                              onChange={(e) => updateAttendanceStatus(student.id, e.target.value)}
                              className="px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                            >
                              <option value="Present">✅ Present</option>
                              <option value="Absent">❌ Absent</option>
                              <option value="Late">⏰ Late</option>
                              <option value="Excused">📝 Excused</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={saveAttendance}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 transition-all disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? "Saving..." : "Save Attendance"}
                  </button>
                </div>
              </div>
            )}
            
            {selectedSubject && students.length === 0 && !loading && (
              <div className="mt-6 p-4 bg-yellow-50 rounded-xl text-center">
                <p className="text-yellow-700">No students found for this subject.</p>
                <p className="text-sm text-yellow-600 mt-1">Make sure there are students enrolled in this program and semester.</p>
              </div>
            )}
          </div>
        ) : (
          // View Attendance Records Section
          <div>
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                <p className="text-sm text-gray-500">Present</p>
                <p className="text-2xl font-bold text-green-600">{totalPresent}</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
                <p className="text-sm text-gray-500">Absent</p>
                <p className="text-2xl font-bold text-red-600">{totalAbsent}</p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-gray-500">Late</p>
                <p className="text-2xl font-bold text-yellow-600">{totalLate}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-gray-500">Attendance Rate</p>
                <p className="text-2xl font-bold text-blue-600">{attendanceRate}%</p>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  />
                </div>
                <select
                  value={filterStudent}
                  onChange={(e) => setFilterStudent(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                >
                  <option value="">All Students</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.student_id}>{student.full_name}</option>
                  ))}
                </select>
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.subject_name || subject.course_name}>
                      {subject.subject_name || subject.course_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attendance Records Table */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left">Date</th>
                      <th className="px-6 py-3 text-left">Student</th>
                      <th className="px-6 py-3 text-left">Subject</th>
                      <th className="px-6 py-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttendance.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-gray-500">No records found</td>
                      </tr>
                    ) : (
                      filteredAttendance.map((record, index) => (
                        <tr key={index} className="border-t border-gray-200 dark:border-gray-800">
                          <td className="px-6 py-4">{record.attendance_date}</td>
                          <td className="px-6 py-4">{record.student_name} ({record.student_id})</td>
                          <td className="px-6 py-4">{record.subject_name}</td>
                          <td className="px-6 py-4">{getStatusBadge(record.status)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 border-t text-sm text-gray-500">
                Showing {filteredAttendance.length} of {attendance.length} records
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}