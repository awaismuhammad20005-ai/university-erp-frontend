"use client"

import { useState, useEffect } from "react"
import { StaffSidebar } from "@/app/staff/components/StaffSidebar"
import { motion } from "framer-motion"
import { 
  BookOpen, Loader2, RefreshCw, Save, UserCheck, 
  TrendingUp, AlertCircle, Search, ChevronDown 
} from "lucide-react"
import toast from "react-hot-toast"

interface Subject {
  id: number
  subject_name: string
  subject_code: string
  program: string
  semester: number
}

interface Student {
  id: number
  student_id: string
  full_name: string
  email: string
}

interface MarksData {
  student_id: number
  student_name: string
  exam_type: string
  marks_obtained: number
  total_marks: number
  is_saved?: boolean
}

export default function EnterMarksPage() {
  const [loading, setLoading] = useState(true)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [marksData, setMarksData] = useState<Map<number, Map<string, MarksData>>>(new Map())
  const [saving, setSaving] = useState(false)
  const [examType, setExamType] = useState("Midterm")
  const [teacherId, setTeacherId] = useState("")

  const examTypes = ["Midterm", "Final", "Assignment", "Quiz", "Project", "Lab"]

  useEffect(() => {
    loadTeacherSubjects()
  }, [])

  const loadTeacherSubjects = async () => {
    try {
      // Get teacher ID
      let storedTeacherId = localStorage.getItem("teacherId") || "1"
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

      // Get teacher's subjects
      const subjectsRes = await fetch(`http://localhost/university_erp/api.php?action=get_teacher_subjects&teacher_id=${storedTeacherId}`)
      const subjectsData = await subjectsRes.json()
      
      if (subjectsData.success && subjectsData.subjects) {
        setSubjects(subjectsData.subjects)
      }
    } catch (error) {
      console.error("Error loading subjects:", error)
      toast.error("Failed to load subjects")
    } finally {
      setLoading(false)
    }
  }

  const loadStudentsForSubject = async (subject: Subject) => {
    setLoading(true)
    try {
      // Get students enrolled in this subject
      const response = await fetch(`http://localhost/university_erp/api.php?action=get_subject_students&subject_id=${subject.id}`)
      const data = await response.json()
      
      if (data.success && data.students) {
        setStudents(data.students)
        
        // Initialize marks data structure
        const newMarksData = new Map()
        data.students.forEach((student: Student) => {
          const examMarks = new Map()
          examTypes.forEach(exam => {
            examMarks.set(exam, {
              student_id: student.id,
              student_name: student.full_name,
              exam_type: exam,
              marks_obtained: 0,
              total_marks: exam === "Final" ? 100 : exam === "Midterm" ? 50 : 20,
              is_saved: false
            })
          })
          newMarksData.set(student.id, examMarks)
        })
        setMarksData(newMarksData)
      } else {
        setStudents([])
        toast.error("No students found for this subject")
      }
    } catch (error) {
      console.error("Error loading students:", error)
      toast.error("Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject)
    loadStudentsForSubject(subject)
  }

  const handleMarksChange = (studentId: number, examType: string, marks: number, totalMarks: number) => {
    const updatedMarksData = new Map(marksData)
    const studentMarks = updatedMarksData.get(studentId)
    
    if (studentMarks) {
      const examData = studentMarks.get(examType)
      if (examData) {
        examData.marks_obtained = marks
        examData.total_marks = totalMarks
        examData.is_saved = false
        studentMarks.set(examType, examData)
        updatedMarksData.set(studentId, studentMarks)
        setMarksData(updatedMarksData)
      }
    }
  }

  const saveMarks = async (studentId: number, examType: string) => {
    const studentMarks = marksData.get(studentId)
    if (!studentMarks) return

    const marks = studentMarks.get(examType)
    if (!marks) return

    try {
      const response = await fetch("http://localhost/university_erp/api.php?action=save_marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: studentId,
          course_id: selectedSubject?.id,
          exam_type: examType,
          marks_obtained: marks.marks_obtained,
          total_marks: marks.total_marks
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // Update saved status
        const updatedMarksData = new Map(marksData)
        const updatedStudentMarks = updatedMarksData.get(studentId)
        if (updatedStudentMarks) {
          const updatedExamData = updatedStudentMarks.get(examType)
          if (updatedExamData) {
            updatedExamData.is_saved = true
            updatedStudentMarks.set(examType, updatedExamData)
            updatedMarksData.set(studentId, updatedStudentMarks)
            setMarksData(updatedMarksData)
          }
        }
        toast.success(`Marks saved for ${marks.student_name} - ${examType}`)
      } else {
        toast.error(result.message || "Failed to save marks")
      }
    } catch (error) {
      console.error("Error saving marks:", error)
      toast.error("Error saving marks")
    }
  }

  const saveAllMarks = async () => {
    setSaving(true)
    const savePromises = []
    
    for (const [studentId, studentMarks] of marksData) {
      for (const [examType, marks] of studentMarks) {
        if (!marks.is_saved && marks.marks_obtained > 0) {
          savePromises.push(saveMarks(studentId, examType))
        }
      }
    }
    
    await Promise.all(savePromises)
    setSaving(false)
    toast.success("All marks saved successfully!")
  }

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
          <h1 className="text-3xl font-bold gradient-text">Enter Student Marks</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Record and manage student grades</p>
        </div>

        {/* Subject Selection */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-6">
          <label className="block text-sm font-medium mb-2">Select Subject</label>
          <select
            className="w-full md:w-96 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
            onChange={(e) => {
              const subject = subjects.find(s => s.id === parseInt(e.target.value))
              if (subject) handleSubjectSelect(subject)
            }}
            value={selectedSubject?.id || ""}
          >
            <option value="">Choose a subject...</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>
                {subject.subject_name} ({subject.subject_code}) - Semester {subject.semester}
              </option>
            ))}
          </select>
        </div>

        {/* Marks Entry Table */}
        {selectedSubject && students.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">{selectedSubject.subject_name}</h2>
                <p className="text-sm text-gray-500">{selectedSubject.subject_code} - {selectedSubject.program} Semester {selectedSubject.semester}</p>
              </div>
              <button
                onClick={saveAllMarks}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save All Marks
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Student ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Student Name</th>
                    {examTypes.map(exam => (
                      <th key={exam} className="px-4 py-3 text-center text-sm font-semibold">{exam}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => {
                    const studentMarks = marksData.get(student.id)
                    return (
                      <tr key={student.id} className="border-t border-gray-200 dark:border-gray-800">
                        <td className="px-4 py-3 text-sm">{student.student_id}</td>
                        <td className="px-4 py-3 text-sm font-medium">{student.full_name}</td>
                        {examTypes.map(exam => {
                          const marks = studentMarks?.get(exam)
                          return (
                            <td key={exam} className="px-4 py-3">
                              <div className="flex flex-col items-center gap-2">
                                <input
                                  type="number"
                                  value={marks?.marks_obtained || 0}
                                  onChange={(e) => handleMarksChange(student.id, exam, parseInt(e.target.value) || 0, marks?.total_marks || 100)}
                                  className="w-20 px-2 py-1 text-center rounded-lg border border-gray-300 dark:border-gray-600"
                                  min="0"
                                  max={marks?.total_marks}
                                />
                                <span className="text-xs text-gray-500">/ {marks?.total_marks}</span>
                                <button
                                  onClick={() => saveMarks(student.id, exam)}
                                  disabled={marks?.is_saved}
                                  className={`text-xs px-2 py-1 rounded ${
                                    marks?.is_saved 
                                      ? "bg-green-100 text-green-700" 
                                      : "bg-blue-500 text-white hover:bg-blue-600"
                                  }`}
                                >
                                  {marks?.is_saved ? "Saved" : "Save"}
                                </button>
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {selectedSubject && students.length === 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Students Enrolled</h3>
            <p className="text-gray-500">No students are currently enrolled in this subject.</p>
          </div>
        )}
      </main>
    </div>
  )
}