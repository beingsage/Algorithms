"use client"

import { useState } from "react"
import { runPipelineSteps, STAGES as PIPELINE_STAGES } from "@/lib/pipeline"
import { motion } from "framer-motion"

const STAGES = [
  {
    id: "input",
    name: "Input Processing",
    description: "Validate and sanitize input data",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "civ",
    name: "CIV Generation",
    description: "Create Core Identity Vector",
    color: "from-cyan-500 to-emerald-500",
  },
  {
    id: "hmac",
    name: "HMAC-SHA3",
    description: "Generate authentication token",
    color: "from-emerald-500 to-green-500",
  },
  {
    id: "checksum",
    name: "CRC Checksum",
    description: "Calculate error detection code",
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "output",
    name: "GSP ID Output",
    description: "Final encrypted passport",
    color: "from-pink-500 to-red-500",
  },
]

export default function EncryptionPipeline({ data, onStageComplete, onPipelineUpdate, auditLog = [], highlightStage = null, onStageStatusChange }) {
  const [useRealCrypto, setUseRealCrypto] = useState(false)
  const [useIdentityMode, setUseIdentityMode] = useState(false)
  const [currentStage, setCurrentStage] = useState(0)
  const [stageData, setStageData] = useState({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [runId, setRunId] = useState(null)

  const runPipeline = async () => {
    if (!data) return
    setIsProcessing(true)
    const pipelineRunId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setRunId(pipelineRunId)

    // If using real crypto, compute all outputs upfront via helper
    const computed = useRealCrypto ? await runPipelineSteps(data, true, useIdentityMode) : null

      for (let i = 0; i < STAGES.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 600))
        setCurrentStage(i)

        // notify start
        onStageStatusChange?.({ stageId: STAGES[i].id, status: "running", pipelineId: pipelineRunId })

        const stageOutput = useRealCrypto ? computed?.[STAGES[i].id] : { value: generateStageOutput(STAGES[i].id, i), timestamp: new Date().toISOString(), provenance: { source: "simulated" } }

        setStageData((prev) => {
          const next = { ...prev, [STAGES[i].id]: stageOutput }
          try {
            // Defer parent updates to avoid updating parent state during child render
            Promise.resolve().then(() => onPipelineUpdate?.(next))
          } catch (e) {
            // noop
          }
          return next
        })

        // emit structured stage complete
        onStageComplete?.({
          action: "ENCRYPTION_STAGE",
          stageId: STAGES[i].id,
          name: STAGES[i].name,
          status: "success",
          details: `Completed: ${STAGES[i].name}`,
          pipelineId: pipelineRunId,
          value: stageOutput?.value || null,
          timestamp: stageOutput?.timestamp || new Date().toISOString(),
        })

        // notify complete
        onStageStatusChange?.({ stageId: STAGES[i].id, status: "success", pipelineId: pipelineRunId })
      }

    setIsProcessing(false)
  }

  const generateStageOutput = (stageId, index) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    const length = 20 + index * 5
    let result = ""
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  return (
    <div className="space-y-8">
      {/* Pipeline Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <div className="space-y-6">
          {STAGES.map((stage, index) => (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Stage Container */}
              <div
                className={`p-6 rounded-lg transition-all duration-300 ${
                  index <= currentStage
                    ? `bg-gradient-to-r ${stage.color} shadow-lg`
                    : "bg-slate-800/50 border border-slate-700/50"
                } ${index === currentStage && isProcessing ? "ring-2 ring-white" : ""} ${highlightStage === stage.id ? 'ring-4 ring-yellow-400/40' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-1 ${index <= currentStage ? "text-white" : "text-slate-300"}`}>
                      {stage.name}
                    </h3>
                    <p className={`text-sm ${index <= currentStage ? "text-white/80" : "text-slate-400"}`}>
                      {stage.description}
                    </p>
                  </div>

                  {/* Status Icon */}
                  <div className="ml-4">
                    {index < currentStage ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-lg"
                      >
                        ✓
                      </motion.div>
                    ) : index === currentStage && isProcessing ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                        className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400">
                        {index + 1}
                      </div>
                    )}
                  </div>
                </div>

                {/* Stage Output */}
                {stageData[stage.id] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 pt-4 border-t border-white/10"
                  >
                    <p className="text-xs text-white/70 font-mono break-all">{stageData[stage.id]?.value}</p>
                  </motion.div>
                )}
              </div>

              {/* Connector Line */}
              {index < STAGES.length - 1 && (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: index * 0.1 + 0.2 }}
                  className={`h-4 mx-6 origin-top border-l-2 ${
                    index < currentStage ? "border-emerald-500" : "border-slate-700"
                  }`}
                />
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Control Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex gap-4"
      >
        <div className="flex items-center gap-3 px-2">
          <label className="text-sm text-slate-300">Use real crypto</label>
          <input
            type="checkbox"
            checked={useRealCrypto}
            onChange={(e) => setUseRealCrypto(e.target.checked)}
            className="w-5 h-5"
          />
        </div>
        <div className="flex items-center gap-3 px-2">
          <label className="text-sm text-slate-300">Use 7-layer ID flow (identity mode)</label>
          <input
            type="checkbox"
            checked={useIdentityMode}
            onChange={(e) => setUseIdentityMode(e.target.checked)}
            className="w-5 h-5"
          />
        </div>
        <motion.button
          onClick={runPipeline}
          disabled={!data || isProcessing}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-1 px-6 py-4 rounded-lg font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? "Processing Pipeline..." : "Start Encryption Pipeline"}
        </motion.button>

        <motion.button
          onClick={() => {
            setCurrentStage(0)
            setStageData({})
          }}
          disabled={isProcessing}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-4 rounded-lg font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-all duration-300 disabled:opacity-50"
        >
          Reset
        </motion.button>
      </motion.div>

      {/* Inspector: show raw outputs for each stage when available */}
      <div className="mt-6">
        {Object.keys(stageData).length > 0 && (
          <div className="rounded-lg p-4 bg-slate-900/40 border border-slate-700/50">
            <h4 className="text-sm text-slate-300 font-semibold mb-3">Stage Inspector</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {STAGES.map((s) => {
                  const sd = stageData[s.id]
                  return (
                    <div key={s.id} className="p-3 rounded bg-slate-800/30 border border-slate-700/30">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-slate-400">{s.name}</p>
                          <p className="font-mono text-xs text-slate-200 break-all mt-2">{sd?.value || "—"}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className={`text-xs px-2 py-0.5 rounded ${sd?.provenance?.source === 'derived' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-300 border border-yellow-500/20'}`}>
                              {sd?.provenance?.source === 'derived' ? 'REAL' : 'SIM'}
                            </span>
                            {highlightStage === s.id && <span className="text-xs text-cyan-300">Focused</span>}
                          </div>
                          <p className="text-xs text-slate-400 mt-2">Source: <span className="text-slate-200">{sd?.provenance?.source || "—"}</span></p>
                          <p className="text-xs text-slate-400">Detail: <span className="text-slate-200">{sd?.provenance?.detail || "—"}</span></p>
                          <p className="text-xs text-slate-400">Updated: <span className="text-slate-200">{sd?.timestamp ? new Date(sd.timestamp).toLocaleString() : "—"}</span></p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(sd?.value || "")
                                alert("Copied to clipboard")
                              } catch (e) {
                                console.error(e)
                              }
                            }}
                            className="text-xs px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-slate-300"
                          >
                            Copy
                          </button>
                          <button
                            onClick={() => {
                              // show trace
                              const trace = {
                                stage: s.id,
                                value: sd?.value || null,
                                timestamp: sd?.timestamp || new Date().toISOString(),
                                provenance: sd?.provenance || null,
                              }
                              alert(JSON.stringify(trace, null, 2))
                            }}
                            className="text-xs px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-slate-300"
                          >
                            Trace
                          </button>
                          <button
                            onClick={() => {
                              // find audit entries if any using passed auditLog or window fallback
                              const logs = (auditLog && auditLog.length) ? auditLog : (window.__GSP_AUDIT__ || [])
                              const matches = logs.filter((l) => l.stageId === s.id || (l.details && l.details.includes(s.name)) || l.action === s.id.toUpperCase())
                              alert(matches.length ? JSON.stringify(matches, null, 2) : 'No matching audit logs')
                            }}
                            className="text-xs px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-slate-300"
                          >
                            Provenance
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={async () => {
                    const report = {
                      date: new Date().toISOString(),
                      data,
                      stageData,
                    }
                    try {
                      await navigator.clipboard.writeText(JSON.stringify(report, null, 2))
                      alert('Report copied to clipboard')
                    } catch (e) {
                      console.error(e)
                    }
                  }}
                  className="px-4 py-2 rounded bg-cyan-500 text-white"
                >
                  Copy Report
                </button>

                <button
                  onClick={() => {
                    const report = { date: new Date().toISOString(), data, stageData }
                    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `gsp-report-${Date.now()}.json`
                    a.click()
                    URL.revokeObjectURL(url)
                  }}
                  className="px-4 py-2 rounded bg-emerald-500 text-white"
                >
                  Download Report
                </button>
              </div>
          </div>
        )}
      </div>

      {/* Info */}
      {!data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-6 rounded-xl backdrop-blur-xl bg-amber-500/10 border border-amber-500/30 text-amber-400"
        >
          Please generate input data in the "Input Validator" tab first to run the encryption pipeline.
        </motion.div>
      )}
    </div>
  )
}
