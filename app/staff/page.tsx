"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Eye, EyeOff, LogIn, Shield, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/ThemeToggle"
import toast from "react-hot-toast"

export default function StaffLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState("admin")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  // Check if already logged in as admin or teacher
  useEffect(() => {
    try {
      const userRole = localStorage.getItem("userRole")
      console.log("Already logged in as:", userRole)
      if (userRole === "admin" || userRole === "teacher") {
        router.push("/staff/dashboard")
      }
    } catch (error) {
      console.error("Error reading localStorage:", error)
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!username || !password) {
      setError("Please enter both username and password")
      setLoading(false)
      return
    }

    try {
      console.log("Attempting login for:", username, "as", role)
      
      const response = await fetch("http://localhost/university_erp/api.php?action=login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          username: username,
          password: password,
          role: role,
        }),
      })

      const data = await response.json()
      console.log("Login response:", data)

      if (data.success) {
        // Store user info in localStorage
        localStorage.setItem("userRole", data.role)
        localStorage.setItem("userName", data.full_name)
        localStorage.setItem("userId", data.user_id)
        
        console.log("Stored role in localStorage:", data.role)
        console.log("Stored name:", data.full_name)
        
        toast.success(`Welcome ${data.full_name}! Redirecting...`)
        
        // Redirect to staff dashboard
        router.push("/staff/dashboard")
      } else {
        setError(data.message || "Invalid username or password")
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
  const demoLogin = (demoRole: string, demoUsername: string, demoPassword: string) => {
    setRole(demoRole)
    setUsername(demoUsername)
    setPassword(demoPassword)
    console.log("Demo login set:", demoRole, demoUsername)
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-full blur-3xl animate-float" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Side - Brand */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-800 to-indigo-900 flex-col justify-center p-12 text-white"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="mb-8"
          >
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Shield className="w-10 h-10" />
            </div>
          </motion.div>
          <h1 className="text-5xl font-bold mb-4">Staff Portal</h1>
          <p className="text-xl opacity-90 mb-8">Admin & Faculty Access</p>
          
          <div className="space-y-4">
            {[
              "Manage students and teachers",
              "Track attendance records",
              "Enter and manage grades",
              "Generate comprehensive reports",
              "Manage hostel and transport applications",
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
            <p className="text-sm mt-2">
              Student? <a href="/" className="underline hover:text-white/80">Go to Student Portal →</a>
            </p>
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
              <h2 className="text-3xl font-bold text-white">Staff Login</h2>
              <p className="text-gray-400 mt-2">Admin & Faculty Portal</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Login As</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("admin")}
                    className={`py-3 px-4 rounded-xl font-medium transition-all ${
                      role === "admin"
                        ? "bg-purple-600 text-white shadow-lg"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                    }`}
                  >
                    👑 Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("teacher")}
                    className={`py-3 px-4 rounded-xl font-medium transition-all ${
                      role === "teacher"
                        ? "bg-purple-600 text-white shadow-lg"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                    }`}
                  >
                    👩‍🏫 Teacher
                  </button>
                </div>
              </div>

              {/* Username / Teacher ID */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">
                  {role === "admin" ? "Username" : "Teacher ID"}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-700 bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder={role === "admin" ? "Enter username" : "Enter Teacher ID (e.g., T001)"}
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-700 bg-gray-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="text-right">
                <a href="#" className="text-sm text-purple-400 hover:underline">
                  Forgot password?
                </a>
              </div>

              {/* Login Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Access Staff Portal
                  </>
                )}
              </motion.button>
            </form>

            {/* Demo Credentials */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 p-4 rounded-xl bg-gray-800/50"
            >
              <p className="text-xs text-gray-400 text-center mb-2">Demo Credentials (Click to auto-fill):</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => demoLogin("admin", "admin", "admin123")}
                  className="text-xs px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-colors text-purple-300"
                >
                  Admin: admin / admin123
                </button>
                <button
                  type="button"
                  onClick={() => demoLogin("teacher", "T001", "teacher123")}
                  className="text-xs px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-colors text-purple-300"
                >
                  Teacher: T001 / teacher123
                </button>
              </div>
              <p className="text-xs text-gray-500 text-center mt-3">
                After login, your role will determine which menus you see
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}