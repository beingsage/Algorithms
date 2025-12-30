"use client"

import { motion } from "framer-motion"
import { useMemo, useEffect, useState } from "react"

export default function SecurityDashboard({ gspData, auditLog }) {
  const stats = useMemo(() => {
    const totalOperations = auditLog.length
    const successfulOps = auditLog.filter((log) => log.status === "success").length
    const successRate = totalOperations > 0 ? ((successfulOps / totalOperations) * 100).toFixed(1) : 0
    return [
      { label: "Total Operations", value: totalOperations, unit: "", trend: "+12%" },
      { label: "Success Rate", value: successRate, unit: "%", trend: "Stable" },
      { label: "Entropy Level", value: null, unit: "bits", trend: "High" },
      { label: "Active Sessions", value: 1, unit: "", trend: "Secure" },
    ]
  }, [auditLog])

  // entropy is client-only (avoid SSR hydration mismatch caused by Math.random)
  const [entropy, setEntropy] = useState(256)
  useEffect(() => {
    const v = Math.floor(Math.random() * 40 + 220)
    setEntropy(v)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className="group relative overflow-hidden rounded-xl p-6 backdrop-blur-xl bg-gradient-to-br from-cyan-500/10 via-slate-900/30 to-purple-500/10 border border-cyan-500/20 hover:border-cyan-400/50 transition-all duration-300"
          >
            {/* Animated border glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-cyan-500/20 via-transparent to-purple-500/20 pointer-events-none" />

            <div className="relative z-10">
              <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">{stat.label}</p>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-bold text-cyan-400">{stat.label === 'Entropy Level' ? entropy : stat.value}</span>
                <span className="text-sm text-slate-500">{stat.unit}</span>
              </div>
              <p className="text-xs text-emerald-400 font-semibold">{stat.trend}</p>
            </div>

            {/* Pulse animation */}
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              className="absolute top-2 right-2 w-2 h-2 bg-cyan-500 rounded-full opacity-60"
            />
          </motion.div>
        ))}
      </motion.div>

      {/* System Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 via-slate-900/30 to-slate-900/20 border border-purple-500/20"
      >
        <h3 className="text-xl font-bold text-white mb-6">System Status</h3>
        <div className="space-y-4">
          {[
            { name: "Encryption Engine", status: "Active", color: "emerald" },
            { name: "Biometric Scanner", status: "Ready", color: "blue" },
            { name: "QR Verification", status: "Online", color: "cyan" },
            { name: "Audit Logger", status: "Recording", color: "purple" },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600/50 transition-all"
            >
              <span className="text-slate-200">{item.name}</span>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                  className={`w-3 h-3 rounded-full bg-${item.color}-500`}
                />
                <span className={`text-sm font-medium text-${item.color}-400`}>{item.status}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Info Box */}
      {gspData && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl p-6 backdrop-blur-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30"
        >
          <h3 className="text-lg font-bold text-cyan-400 mb-3">Current GSP Data</h3>
          <div className="space-y-2 text-sm text-slate-300 font-mono">
            <p>
              Type: <span className="text-cyan-300">{gspData.inputType}</span>
            </p>
            <p>
              Hash: <span className="text-cyan-300">{gspData.hash?.substring(0, 32)}...</span>
            </p>
            <p>
              Status: <span className="text-emerald-400">Verified</span>
            </p>
          </div>
        </motion.div>
      )}
    </div>
  )
}
