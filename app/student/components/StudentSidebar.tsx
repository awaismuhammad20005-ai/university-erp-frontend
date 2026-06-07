"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  FileText, 
  Award, 
  ClipboardList,
  Bus,
  Home,
  CreditCard,
  LogOut,
  GraduationCap,
  Users,
  Clock
} from "lucide-react"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/student/dashboard" },
  { icon: BookOpen, label: "My Courses", href: "/student/my-courses" },
  { icon: Calendar, label: "My Attendance", href: "/student/my-attendance" },
  { icon: Award, label: "My Results", href: "/student/results" },
  { icon: Clock, label: "My Timetable", href: "/student/timetable" },
  { icon: ClipboardList, label: "QEC Evaluation", href: "/student/evaluation" },
  { icon: CreditCard, label: "Fee Vouchers", href: "/student/fee-vouchers" },
  { icon: Home, label: "Hostel", href: "/student/hostel" },
  { icon: Bus, label: "Transport", href: "/student/transport" },
  { icon: FileText, label: "Exam Card", href: "/student/exam-card" },
  { icon: Users, label: "My Reports", href: "/student/reports" },
]

export function StudentSidebar() {
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    window.location.href = "/"
  }

  // Don't render anything on server to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-50">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <div>
              <span className="text-xl font-bold gradient-text">Student Portal</span>
              <p className="text-xs text-gray-500">Loading...</p>
            </div>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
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
          <GraduationCap className="w-8 h-8 text-blue-600" />
          <div>
            <span className="text-xl font-bold gradient-text">Student Portal</span>
            <p className="text-xs text-gray-500">Access your academic dashboard</p>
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
                  ? "bg-blue-500/10 text-blue-600 font-medium"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="mb-3 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs text-gray-500">
          Student Portal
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