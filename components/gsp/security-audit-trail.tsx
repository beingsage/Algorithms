"use client"

import { motion } from "framer-motion"
import { useMemo } from "react"

export default function SecurityAuditTrail({ logs }) {
  const groupedLogs = useMemo(() => {
    const grouped = {}
    logs.forEach((log) => {
      const action = log.action
      if (!grouped[action]) {
        grouped[action] = []
      }
      grouped[action].push(log)
    })
    return grouped
  }, [logs])

  const actionColors = {
    INPUT_VALIDATION: { bg: "from-blue-500/10", border: "border-blue-500/30", text: "text-blue-400" },
    BIOMETRIC_CAPTURE: { bg: "from-purple-500/10", border: "border-purple-500/30", text: "text-purple-400" },
    ENCRYPTION_STAGE: { bg: "from-cyan-500/10", border: "border-cyan-500/30", text: "text-cyan-400" },
    QR_GENERATION: { bg: "from-pink-500/10", border: "border-pink-500/30", text: "text-pink-400" },
  }

  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {[
          { label: "Total Events", value: logs.length, color: "cyan" },
          { label: "Successful", value: logs.filter((l) => l.status === "success").length, color: "emerald" },
          { label: "Unique Actions", value: Object.keys(groupedLogs).length, color: "purple" },
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-6 rounded-lg backdrop-blur-xl bg-gradient-to-br from-${stat.color}-500/10 border border-${stat.color}-500/30`}
          >
            <p className={`text-${stat.color}-400 text-sm font-medium mb-2`}>{stat.label}</p>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Audit Log Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <h3 className="text-xl font-bold text-white mb-6">Activity Timeline</h3>

        {logs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400">No activity logged yet. Start using the platform to generate logs.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log, index) => {
              const colors = actionColors[log.action] || {
                bg: "from-slate-500/10",
                border: "border-slate-500/30",
                text: "text-slate-400",
              }

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg backdrop-blur-xl bg-gradient-to-r ${colors.bg} border ${colors.border} hover:border-opacity-100 transition-all`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`${colors.text} font-semibold text-sm uppercase tracking-wider`}>
                          {log.action.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            log.status === "success"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {log.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm mb-2">{log.details}</p>
                      <div className="flex gap-3 items-center mb-2">
                        {log.stageId && <span className="text-xs px-2 py-1 rounded bg-slate-800/20 border border-slate-700 text-slate-300">Stage: {log.stageId}</span>}
                        {log.pipelineId && <span className="text-xs px-2 py-1 rounded bg-slate-800/20 border border-slate-700 text-slate-300">Pipeline: {log.pipelineId}</span>}
                      </div>
                      <p className="text-xs text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</p>
                    </div>
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                      className={`w-3 h-3 rounded-full ${log.status === "success" ? "bg-emerald-500" : "bg-red-500"}`}
                    />
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>
    </div>
  )
}
