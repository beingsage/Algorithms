"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import SecurityDashboard from "@/components/gsp/security-dashboard"
import InputValidator from "@/components/gsp/input-validator"
import BiometricCapture from "@/components/gsp/biometric-capture"
import EncryptionPipeline from "@/components/gsp/encryption-pipeline"
import QRGenerator from "@/components/gsp/qr-generator"
import SecurityAuditTrail from "@/components/gsp/security-audit-trail"
import MentorReport from "@/components/gsp/mentor-report"
import IDCard from "@/components/gsp/id-card"
import IdentitySlide from "@/components/gsp/identity-slide"
import { useEffect } from "react"

export default function GSPPage() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [gspData, setGspData] = useState(null)
  const [auditLog, setAuditLog] = useState([])
  const [biometricData, setBiometricData] = useState(null)
  const [pipelineOutputs, setPipelineOutputs] = useState(null)
  const [stageStatuses, setStageStatuses] = useState({})
  const [highlightStage, setHighlightStage] = useState(null)

  const tabs = [
    { id: "dashboard", label: "Security Dashboard" },
    { id: "input", label: "Input Validator" },
    { id: "biometric", label: "Biometric Capture" },
    { id: "pipeline", label: "Encryption Pipeline" },
    { id: "id", label: "ID Design" },
    { id: "qr", label: "QR Generator" },
    { id: "audit", label: "Audit Trail" },
  ]

  const handleAddLog = (log) => {
    setAuditLog((prev) => [
      {
        id: Date.now(),
        timestamp: log.timestamp || new Date().toISOString(),
        ...log,
      },
      ...prev,
    ])
  }

  useEffect(() => {
    // expose audit logs to window for quick provenance lookups in inspector (fallback)
    try {
      // eslint-disable-next-line no-undef
      window.__GSP_AUDIT__ = auditLog
    } catch (e) {
      // noop
    }
  }, [auditLog])

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated background grid */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.1)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      {/* Cyberpunk accent lines */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />
      <div className="fixed bottom-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-purple-500 to-transparent opacity-30" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                GSP Security Platform
              </h1>
              <p className="text-slate-400 text-lg">Military-grade encryption & biometric verification</p>
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              className="w-16 h-16 rounded-full border-2 border-cyan-500 border-t-transparent"
            />
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8 flex flex-wrap gap-2 p-4 backdrop-blur-xl bg-white/5 rounded-2xl border border-cyan-500/20"
        >
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50"
                  : "text-slate-300 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/50"
              }`}
            >
              {tab.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Content Area */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "dashboard" && <SecurityDashboard gspData={gspData} auditLog={auditLog} />}
          {activeTab === "input" && (
            <InputValidator
              onDataGenerated={(data) => {
                setGspData(data)
                handleAddLog({
                  action: "INPUT_VALIDATION",
                  status: "success",
                  details: `Validated: ${data.inputType}`,
                })
              }}
            />
          )}
          {activeTab === "biometric" && (
            <BiometricCapture
              onBiometricProcessed={(bio) => {
                handleAddLog({
                  action: "BIOMETRIC_CAPTURE",
                  status: "success",
                  details: `Captured and hashed biometric data`,
                })
                setBiometricData(bio)
                // attach to gspData if existing
                setGspData((prev) => (prev ? { ...prev, biometricHash: bio.hash } : prev))
              }}
            />
          )}
          {activeTab === "pipeline" && (
            <EncryptionPipeline
              data={gspData}
              onPipelineUpdate={(outputs) => setPipelineOutputs(outputs)}
              auditLog={auditLog}
              highlightStage={highlightStage}
              onStageStatusChange={({ stageId, status, pipelineId }) => {
                setStageStatuses((prev) => ({ ...prev, [stageId]: status }))
                // also add a log entry for status change
                handleAddLog({ action: 'ENCRYPTION_STAGE', status: status, details: `${stageId} ${status}`, pipelineId })
              }}
              onStageComplete={(stage) => {
                handleAddLog({
                  action: stage.action || "ENCRYPTION_STAGE",
                  stageId: stage.stageId,
                  status: stage.status || "success",
                  details: stage.details || `Completed: ${stage}`,
                  pipelineId: stage.pipelineId,
                  value: stage.value,
                  timestamp: stage.timestamp,
                })
              }}
            />
          )}
          {activeTab === "dashboard" && <div className="mt-6"><MentorReport pipelineOutputs={pipelineOutputs} auditLog={auditLog} gspData={gspData} /></div>}
          {activeTab === "id" && (
            <div className="grid grid-cols-2 gap-6">
              <div>
                {typeof IdentitySlide !== 'undefined' ? (
                  <IdentitySlide />
                ) : (
                  <div className="rounded-xl p-6 bg-slate-900/40 border border-slate-700/40 text-sm text-slate-400">Identity Slide is unavailable.</div>
                )}
              </div>
              <div>
                <IDCard data={{ ...gspData, capturedImage: biometricData?.image || biometricData?.capturedImage }} pipelineOutputs={pipelineOutputs} />
              </div>
            </div>
          )}
          {activeTab === "qr" && (
            <QRGenerator
              gspData={gspData}
              onQRGenerated={() => {
                handleAddLog({
                  action: "QR_GENERATION",
                  status: "success",
                  details: "QR code generated and verified",
                })
              }}
            />
          )}
          {activeTab === "audit" && <SecurityAuditTrail logs={auditLog} />}
        </motion.div>
      </div>
    </main>
  )
}
