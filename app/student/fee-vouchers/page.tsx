"use client"

import { useState } from "react"
import { StudentSidebar } from "../components/StudentSidebar"
import { CreditCard, Download, Printer, Eye, Loader2, CheckCircle, Clock } from "lucide-react"
import toast from "react-hot-toast"

export default function StudentFeeVouchersPage() {
  const [generating, setGenerating] = useState(false)
  const [vouchers, setVouchers] = useState([
    { id: 1, type: "Tuition Fee", amount: 85000, dueDate: "2025-03-15", status: "Pending", semester: "Spring 2025" },
    { id: 2, type: "Examination Fee", amount: 5000, dueDate: "2025-03-20", status: "Pending", semester: "Spring 2025" },
    { id: 3, type: "Library Fee", amount: 2000, dueDate: "2025-02-28", status: "Paid", semester: "Spring 2025" },
    { id: 4, type: "Sports Fee", amount: 1500, dueDate: "2025-03-10", status: "Pending", semester: "Spring 2025" },
  ])

  const generateVoucher = (voucher: any) => {
    setGenerating(true)
    setTimeout(() => {
      const voucherHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Fee Voucher - ${voucher.type}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
            .header h1 { color: #2563eb; margin: 0; }
            .voucher-details { background: #f3f4f6; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #2563eb; color: white; }
            .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { text-align: center; margin-top: 40px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>UNIVERSITY ERP SYSTEM</h1>
            <p>Fee Voucher</p>
          </div>
          <div class="voucher-details">
            <p><strong>Student Name:</strong> ${localStorage.getItem("userName") || "Student"}</p>
            <p><strong>Student ID:</strong> ${localStorage.getItem("userId") || "S001"}</p>
            <p><strong>Semester:</strong> ${voucher.semester}</p>
            <p><strong>Voucher Type:</strong> ${voucher.type}</p>
            <p><strong>Due Date:</strong> ${voucher.dueDate}</p>
          </div>
          <table>
            <thead><tr><th>Description</th><th>Amount (PKR)</th></tr></thead>
            <tbody><tr><td>${voucher.type}</td><td>${voucher.amount.toLocaleString()}</td></tr></tbody>
          </table>
          <div class="total">Total Amount: PKR ${voucher.amount.toLocaleString()}</div>
          <div class="footer"><p>Generated on ${new Date().toLocaleDateString()}</p></div>
          <script>window.print();</script>
        </body>
        </html>
      `
      const win = window.open()
      win?.document.write(voucherHtml)
      setGenerating(false)
      toast.success("Voucher generated!")
    }, 500)
  }

  const totalPending = vouchers.filter(v => v.status === "Pending").reduce((sum, v) => sum + v.amount, 0)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <StudentSidebar />
      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text">Fee Vouchers</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View and download fee vouchers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <CreditCard className="w-8 h-8 text-blue-600 mb-2" />
            <p className="text-2xl font-bold">PKR {totalPending.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Total Pending</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
            <p className="text-2xl font-bold">{vouchers.filter(v => v.status === "Paid").length}</p>
            <p className="text-sm text-gray-500">Paid Vouchers</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <Clock className="w-8 h-8 text-yellow-600 mb-2" />
            <p className="text-2xl font-bold">{vouchers.filter(v => v.status === "Pending").length}</p>
            <p className="text-sm text-gray-500">Pending Vouchers</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left">Voucher Type</th>
                  <th className="px-6 py-3 text-left">Semester</th>
                  <th className="px-6 py-3 text-left">Amount (PKR)</th>
                  <th className="px-6 py-3 text-left">Due Date</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.map((voucher) => (
                  <tr key={voucher.id} className="border-t border-gray-200 dark:border-gray-800">
                    <td className="px-6 py-4 font-medium">{voucher.type}</td>
                    <td className="px-6 py-4">{voucher.semester}</td>
                    <td className="px-6 py-4">PKR {voucher.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">{voucher.dueDate}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${voucher.status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {voucher.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => generateVoucher(voucher)}
                        disabled={generating}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700"
                      >
                        {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Printer className="w-3 h-3" />}
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}