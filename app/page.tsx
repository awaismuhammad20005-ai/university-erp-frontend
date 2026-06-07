"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Eye, EyeOff, LogIn, Sparkles, GraduationCap, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/ThemeToggle"
import toast from "react-hot-toast"

export default function StudentLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [studentId, setStudentId] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  // Check if already logged in as student
  useEffect(() => {
    const role = localStorage.getItem("userRole")
    if (role === "student") {
      router.push("/student/dashboard")
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!studentId || !password) {
      setError("Please enter both Student ID and password")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("http://localhost/university_erp/api.php?action=login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          username: studentId,
          password: password,
          role: "student",
        }),
      })

      const data = await response.json()
      console.log("Login response:", data)

      if (data.success) {
        localStorage.setItem("userRole", "student")
        localStorage.setItem("userName", data.full_name)
        localStorage.setItem("userId", studentId)
        localStorage.setItem("userFullName", data.full_name)
        
        toast.success("Login successful! Redirecting...")
        router.push("/student/dashboard")
      } else {
        setError(data.message || "Invalid Student ID or Password")
        toast.error("Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Connection error. Please make sure XAMPP is running.")
      toast.error("Connection error")
    } finally {
      setLoading(false)
    }
  }

  // Demo login for quick testing
  const demoLogin = (demoStudentId: string, demoPassword: string) => {
    setStudentId(demoStudentId)
    setPassword(demoPassword)
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl animate-float" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Side - Brand */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 flex-col justify-center p-12 text-white"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="mb-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <GraduationCap className="w-10 h-10" />
            </div>
          </motion.div>
          <h1 className="text-5xl font-bold mb-4">Student Portal</h1>
          <p className="text-xl opacity-90 mb-8">Access your academic dashboard</p>
          
          <div className="space-y-4">
            {[
              "View attendance records",
              "Check your grades",
              "Download report cards",
              "Track your progress",
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
                <span>{feature}</span>
              </motion.div>
            ))}
          </div>
          
          {/* System Status */}
          <div className="mt-12 pt-8 border-t border-white/20">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>System Online</span>
            </div>
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full lg:w-1/2 flex items-center justify-center p-8"
        >
          <div className="w-full max-w-md">
            <div className="flex justify-end mb-8">
              <ThemeToggle />
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold gradient-text">Student Login</h2>
              <p className="text-muted-foreground mt-2">Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              {/* Student ID */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Student ID</label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter your Student ID (e.g., S20265504)"
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="text-right">
                <a href="#" className="text-sm text-blue-600 hover:underline">
                  Forgot password?
                </a>
              </div>

              {/* Login Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
                )}
              </motion.button>
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-muted-foreground">
                New student?{" "}
                <Link href="/signup" className="text-blue-600 hover:underline">
                  Create account
                </Link>
              </p>
            </div>

            {/* Demo Credentials */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 p-4 rounded-xl bg-secondary/30"
            >
              <p className="text-xs text-muted-foreground text-center mb-2">Demo Credentials (Click to auto-fill):</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => demoLogin("S20265504", "Awais@20005")}
                  className="text-xs px-2 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
                >
                  Student: S20265504 / Awais@20005
                </button>
                <button
                  type="button"
                  onClick={() => demoLogin("S001", "123456")}
                  className="text-xs px-2 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
                >
                  Student: S001 / 123456
                </button>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Note: Register as student first if you don't have an account
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}