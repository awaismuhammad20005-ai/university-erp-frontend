"use client"

import { motion } from "framer-motion"
import { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  color: string
}

export function StatsCard({ title, value, icon: Icon, trend, trendUp, color }: StatsCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="relative overflow-hidden rounded-2xl bg-card border border-border p-6 group"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${color} bg-opacity-10`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {trend && (
            <span className={`text-sm ${trendUp ? "text-green-500" : "text-red-500"} bg-${trendUp ? "green" : "red"}-100 dark:bg-${trendUp ? "green" : "red"}-900/30 px-2 py-1 rounded-full`}>
              {trend}
            </span>
          )}
        </div>
        <h3 className="text-3xl font-bold">{value}</h3>
        <p className="text-muted-foreground text-sm mt-1">{title}</p>
      </div>
    </motion.div>
  )
}