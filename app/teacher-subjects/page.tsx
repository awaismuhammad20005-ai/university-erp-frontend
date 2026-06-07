"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { BookOpen, Loader2, RefreshCw, Plus, Trash2, X, GraduationCap, Clock } from "lucide-react"
import toast from "react-hot-toast"

interface TeacherSubject {
  id: number
  subject_code: string
  subject_name: string
  program: string
  semester: number
  teacher_id: number
  class_timing?: string
  room_number?: string
  days_of_week?: string
}

export default function TeacherSubjectsPage() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [subjects, setSubjects] = useState<TeacherSubject[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [teacherId, setTeacherId] = useState("")
  const [formData, setFormData] = useState({
    subject_code: "",
    subject_name: "",
    program: "Computer Science",
    semester: "1",
    class_timing: "",
    room_number: "",
    days_of_week: ""
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Get teacher ID from localStorage
      let storedTeacherId = localStorage.getItem("teacherId") || "1"
      
      // Try to get teacher ID from user ID if needed
      const userId = localStorage.getItem("userId")
      if (userId && storedTeacherId === "1") {
        const teacherRes = await fetch(`http://localhost/university_erp/api.php?action=get_teacher_by_user_id&user_id=${userId}`)
        const teacherData = await teacherRes.json()
        if (teacherData.success && teacherData.teacher) {
          storedTeacherId = teacherData.teacher.id.toString()
          localStorage.setItem("teacherId", storedTeacherId)
        }
      }
      
      setTeacherId(storedTeacherId)

      const subjectsRes = await fetch(`http://localhost/university_erp/api.php?action=get_teacher_subjects&teacher_id=${storedTeacherId}`)
      const subjectsData = await subjectsRes.json()
      console.log("Subjects response:", subjectsData)
      
      if (subjectsData.success && subjectsData.subjects) {
        setSubjects(subjectsData.subjects)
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const addSubject = async () => {
    if (!formData.subject_code || !formData.subject_name || !formData.program || !formData.semester) {
      toast.error("Please fill all required fields")
      return
    }

    // Show loading state
    const loadingToast = toast.loading("Creating subject...")

    try {
      const requestData = {
        teacher_id: parseInt(teacherId),
        subject_code: formData.subject_code,
        subject_name: formData.subject_name,
        program: formData.program,
        semester: parseInt(formData.semester),
        class_timing: formData.class_timing,
        room_number: formData.room_number,
        days_of_week: formData.days_of_week
      }

      console.log("Sending request:", requestData)

      const response = await fetch("http://localhost/university_erp/api.php?action=add_teacher_subject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData)
      })
      
      const result = await response.json()
      console.log("Add subject response:", result)
      
      toast.dismiss(loadingToast)
      
      if (result.success) {
        toast.success("Subject created successfully!")
        setShowAddModal(false)
        setFormData({
          subject_code: "",
          subject_name: "",
          program: "Computer Science",
          semester: "1",
          class_timing: "",
          room_number: "",
          days_of_week: ""
        })
        loadData()
      } else {
        toast.error(result.message || "Failed to add subject")
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      console.error("Error adding subject:", error)
      toast.error("Error adding subject. Please check console.")
    }
  }

  const deleteSubject = async (subjectId: number, subjectName: string) => {
    if (confirm(`Delete "${subjectName}"? This will also remove this subject from students.`)) {
      try {
        const response = await fetch(`http://localhost/university_erp/api.php?action=delete_teacher_subject&id=${subjectId}`)
        const result = await response.json()
        if (result.success) {
          toast.success("Subject deleted successfully")
          loadData()
        } else {
          toast.error("Failed to delete subject")
        }
      } catch (error) {
        toast.error("Error deleting subject")
      }
    }
  }

  const programs = ["Computer Science", "Business Administration", "Engineering", "Medicine", "Law", "Arts", "Economics"]
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8]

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
            <h1 className="text-3xl font-bold gradient-text">My Teaching Subjects</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Create and manage the subjects you teach</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 text-purple-600 hover:bg-purple-500/20"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">My Subjects ({subjects.length})</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700"
            >
              <Plus className="w-4 h-4" />
              Create New Subject
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Subjects Created</h3>
              <p className="text-gray-500">Click "Create New Subject" to add a course you teach.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subject) => (
                <div key={subject.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <GraduationCap className="w-4 h-4 text-purple-600" />
                        <h3 className="font-semibold text-lg">{subject.subject_name}</h3>
                      </div>
                      <p className="text-sm text-gray-500">{subject.subject_code}</p>
                      <div className="mt-2 space-y-1 text-sm">
                        <p><span className="text-gray-500">Program:</span> {subject.program}</p>
                        <p><span className="text-gray-500">Semester:</span> {subject.semester}</p>
                        {subject.class_timing && (
                          <p className="flex items-center gap-1"><Clock className="w-3 h-3" /> {subject.class_timing}</p>
                        )}
                        {subject.room_number && (
                          <p className="text-gray-500">Room: {subject.room_number}</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteSubject(subject.id, subject.subject_name)}
                      className="p-1 rounded-full text-red-500 hover:bg-red-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create Subject Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold gradient-text">Create New Subject</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Subject Code *</label>
                  <input
                    type="text"
                    name="subject_code"
                    value={formData.subject_code}
                    onChange={handleInputChange}
                    placeholder="e.g., CS401"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject Name *</label>
                  <input
                    type="text"
                    name="subject_name"
                    value={formData.subject_name}
                    onChange={handleInputChange}
                    placeholder="e.g., Advanced Web Development"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Program *</label>
                  <select
                    name="program"
                    value={formData.program}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  >
                    {programs.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Semester *</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  >
                    {semesters.map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Class Timing</label>
                  <input
                    type="text"
                    name="class_timing"
                    value={formData.class_timing}
                    onChange={handleInputChange}
                    placeholder="e.g., 10:00 AM - 11:30 AM"
                    className="w-full px-4 py-2 rounded-xl border"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Room Number</label>
                  <input
                    type="text"
                    name="room_number"
                    value={formData.room_number}
                    onChange={handleInputChange}
                    placeholder="e.g., Room 201"
                    className="w-full px-4 py-2 rounded-xl border"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Days of Week</label>
                  <input
                    type="text"
                    name="days_of_week"
                    value={formData.days_of_week}
                    onChange={handleInputChange}
                    placeholder="e.g., Monday, Wednesday"
                    className="w-full px-4 py-2 rounded-xl border"
                  />
                </div>
                <div className="pt-2">
                  <button
                    onClick={addSubject}
                    className="w-full px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
                  >
                    Create Subject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}