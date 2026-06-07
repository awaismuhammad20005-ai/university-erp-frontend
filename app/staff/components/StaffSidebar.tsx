"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  GraduationCap, 
  Users, 
  BookOpen, 
  Calendar, 
  BarChart3, 
  LogOut,
  Shield,
  ClipboardList,
  Bus,
  Home,
  CreditCard,
  FileText,
  Award,
  UserCheck,
  DollarSign,
  Truck,
  Eye
} from "lucide-react"

// Admin Menu Items - Full Access
const adminMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/staff/dashboard" },
  { icon: GraduationCap, label: "Student Management", href: "/students" },
  { icon: Users, label: "Teacher Management", href: "/teachers" },
  { icon: BookOpen, label: "Course Management", href: "/courses" },
  { icon: Calendar, label: "Attendance", href: "/attendance" },
  { icon: Award, label: "Results Management", href: "/staff/results" },
  { icon: ClipboardList, label: "Evaluations", href: "/staff/evaluations" },
  { icon: CreditCard, label: "Fee Management", href: "/staff/fee-management" },
  { icon: Home, label: "Hostel Management", href: "/staff/hostel" },
  { icon: Bus, label: "Transport Management", href: "/staff/transport" },
  { icon: FileText, label: "Exam Cards", href: "/staff/exam-cards" },
  { icon: BarChart3, label: "Reports", href: "/reports" },
]

// Teacher Menu Items - Full Access (View Only for Management)
const teacherMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/staff/dashboard" },
  { icon: BookOpen, label: "My Subjects", href: "/teacher-subjects" },
  { icon: Calendar, label: "Attendance", href: "/attendance" },
  { icon: Award, label: "Results Management", href: "/staff/results" },
  { icon: ClipboardList, label: "Course Evaluations", href: "/staff/evaluations" },
  { icon: GraduationCap, label: "Student Management", href: "/students" },
  { icon: Users, label: "Teacher Management", href: "/teachers" },
  { icon: BookOpen, label: "Course Management", href: "/courses" },
  { icon: CreditCard, label: "Fee Management", href: "/staff/fee-management" },
  { icon: Home, label: "Hostel Management", href: "/staff/hostel" },
  { icon: Bus, label: "Transport Management", href: "/staff/transport" },
  { icon: FileText, label: "Exam Cards", href: "/staff/exam-cards" },
  { icon: BarChart3, label: "Reports", href: "/reports" },
]

export function StaffSidebar() {
  const [mounted, setMounted] = useState(false)
  const [userRole, setUserRole] = useState<string>("admin")
  const pathname = usePathname()

  useEffect(() => {
    const role = localStorage.getItem("userRole") || "admin"
    console.log("StaffSidebar - User role:", role)
    setUserRole(role)
    setMounted(true)
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    window.location.href = "/staff"
  }

  const menuItems = userRole === "admin" ? adminMenuItems : teacherMenuItems
  const roleDisplay = userRole === "admin" ? "Administrator" : "Faculty Member"

  if (!mounted) {
    return (
      <div className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-50">
        <div className="p-6 border-b">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-purple-600" />
            <div>
              <span className="text-xl font-bold gradient-text">Staff Portal</span>
              <p className="text-xs text-gray-500">Loading...</p>
            </div>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
            <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-50 overflow-y-auto">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-purple-600" />
          <div>
            <span className="text-xl font-bold gradient-text">Staff Portal</span>
            <p className="text-xs text-gray-500">{roleDisplay}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-purple-500/10 text-purple-600 font-medium"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-600" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="mb-3 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs text-gray-500">
          Logged in as: <span className="font-medium capitalize">{userRole}</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-red-500 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}