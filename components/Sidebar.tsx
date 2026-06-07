"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  BarChart3,
  LogOut,
  Menu,
  X,
  Sparkles,
  UserCircle,
} from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"

// Different menu items for different roles
const adminMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["admin", "teacher", "student"] },
  { icon: GraduationCap, label: "Students", href: "/students", roles: ["admin"] },
  { icon: Users, label: "Teachers", href: "/teachers", roles: ["admin"] },
  { icon: BookOpen, label: "Courses", href: "/courses", roles: ["admin", "student"] },
  { icon: Calendar, label: "Attendance", href: "/attendance", roles: ["admin", "teacher"] },
  { icon: BarChart3, label: "Reports", href: "/reports", roles: ["admin", "teacher", "student"] },
]

// Student specific menu items
const studentMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["student"] },
  { icon: BookOpen, label: "My Courses", href: "/my-courses", roles: ["student"] },
  { icon: Calendar, label: "My Attendance", href: "/my-attendance", roles: ["student"] },
  { icon: BarChart3, label: "My Reports", href: "/reports", roles: ["student"] },
]

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const [userRole, setUserRole] = useState<string>("student")
  const [userName, setUserName] = useState<string>("Student")
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const checkScreen = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth < 1024) setIsOpen(false)
      else setIsOpen(true)
    }
    checkScreen()
    window.addEventListener("resize", checkScreen)
    
    // Get user info from localStorage or session
    const role = localStorage.getItem("userRole") || "student"
    const name = localStorage.getItem("userName") || "Student User"
    setUserRole(role)
    setUserName(name)
    
    return () => window.removeEventListener("resize", checkScreen)
  }, [])

  const handleLogout = () => {
    localStorage.clear()
    sessionStorage.clear()
    router.push("/")
  }

  // Select menu items based on role
  const getMenuItems = () => {
    if (userRole === "admin") {
      return adminMenuItems
    } else if (userRole === "teacher") {
      return adminMenuItems.filter(item => item.roles.includes("teacher"))
    } else {
      return studentMenuItems
    }
  }

  const menuItems = getMenuItems()
  
  // Get user display name and role display
  const getRoleDisplay = () => {
    switch(userRole) {
      case "admin": return "Administrator"
      case "teacher": return "Faculty Member"
      default: return "Student"
    }
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-card border border-border shadow-lg"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {(isOpen || !isMobile) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 z-40 h-screen w-72 bg-card/80 backdrop-blur-xl border-r border-border shadow-2xl"
          >
            {/* Logo */}
            <div className="p-6 border-b border-border">
              <Link href="/dashboard" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold gradient-text">UniPro</h1>
                  <p className="text-xs text-muted-foreground">ERP System</p>
                </div>
              </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto h-[calc(100vh-220px)]">
              {menuItems.map((item, index) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                        isActive
                          ? "bg-gradient-to-r from-primary/20 to-primary/10 text-primary"
                          : "hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute left-0 w-1 h-8 bg-gradient-to-b from-primary to-primary/60 rounded-r-full"
                          transition={{ type: "spring", damping: 30 }}
                        />
                      )}
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </motion.div>
                )
              })}
            </nav>

            {/* Footer with User Info and Logout */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border space-y-4 bg-card/50 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                    <UserCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{userName}</p>
                    <p className="text-xs text-muted-foreground">{getRoleDisplay()}</p>
                  </div>
                </div>
                <ThemeToggle />
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl w-full hover:bg-red-500/10 text-red-500 transition-all duration-300"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}