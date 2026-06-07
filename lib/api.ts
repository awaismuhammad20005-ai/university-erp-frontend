const API_BASE = 'http://localhost/university_erp'

export async function apiCall(endpoint: string, options?: RequestInit) {
  try {
    const url = `${API_BASE}/${endpoint}`
    console.log('📡 Calling API:', url)
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options?.headers,
      },
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const data = await response.json()
    console.log('✅ API Response:', data)
    return data
  } catch (error: any) {
    console.error('❌ API Error:', error)
    return { success: false, error: error.message, isOffline: true }
  }
}

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    const result = await apiCall('api.php?action=dashboard_stats')
    return result
  },
}

// Student API
export const studentAPI = {
  getAll: async () => {
    const result = await apiCall('api.php?action=students')
    return result
  },
  getById: async (id: number) => {
    const result = await apiCall(`api.php?action=get_student&id=${id}`)
    return result
  },
  create: (data: any) => apiCall('api.php?action=save_student', { 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
  delete: (id: number) => apiCall(`api.php?action=delete_student&id=${id}`),
}

// Get student by Student ID (string like S20265504)
export const getStudentByStudentId = async (studentId: string) => {
  const result = await apiCall(`api.php?action=get_student_by_id&student_id=${studentId}`)
  return result
}

// Get student courses (enrollments)
export const getStudentCourses = async (studentId: string) => {
  const result = await apiCall(`api.php?action=get_student_courses&student_id=${studentId}`)
  return result
}

// Get student attendance records
export const getStudentAttendanceRecords = async (studentId: string) => {
  const result = await apiCall(`api.php?action=get_student_attendance_records&student_id=${studentId}`)
  return result
}

// Get student marks (results)
export const getStudentMarks = async (studentId: string) => {
  const result = await apiCall(`api.php?action=get_student_marks&student_id=${studentId}`)
  return result
}

// Get student results (alias)
export const getStudentResults = async (studentId: string) => {
  const result = await apiCall(`api.php?action=get_student_marks&student_id=${studentId}`)
  return result
}

// Teacher API
export const teacherAPI = {
  getAll: async () => {
    const result = await apiCall('api.php?action=teachers')
    return result
  },
}

// Course API
export const courseAPI = {
  getAll: async () => {
    const result = await apiCall('api.php?action=courses')
    return result
  },
}

// Attendance API
export const attendanceAPI = {
  getAll: async () => {
    const result = await apiCall('api.php?action=get_attendance_records')
    return result
  },
  getByStudent: async (studentId: string) => {
    const result = await apiCall(`api.php?action=get_student_attendance&student_id=${studentId}`)
    return result
  },
  save: async (data: any) => apiCall('api.php?action=save_attendance', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
}