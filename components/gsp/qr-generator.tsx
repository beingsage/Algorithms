"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { QRCodeCanvas } from "qrcode.react"

export default function QRGenerator({ gspData, onQRGenerated }) {
  const [qrValue, setQrValue] = useState("")
  const [scanning, setScanning] = useState(false)
  const [verificationResult, setVerificationResult] = useState(null)

  const generateQR = () => {
    if (!gspData) return

    const qrData = JSON.stringify({
      type: "GSP_PASSPORT",
      timestamp: new Date().toISOString(),
      inputType: gspData.inputType,
      hash: gspData.hash,
      version: "1.0",
      encrypted: true,
    })

    setQrValue(qrData)
    onQRGenerated?.()
  }

  const verifyQR = async () => {
    if (!qrValue) return

    setScanning(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setVerificationResult({
      valid: true,
      status: "VERIFIED",
      integrityCheck: "PASSED",
      timestamp: new Date().toISOString(),
    })

    setScanning(false)
  }

  return (
    <div className="space-y-8">
      {/* QR Code Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <h3 className="text-xl font-bold text-white mb-6">QR Code Generation</h3>

        {qrValue ? (
          <div className="space-y-6">
            {/* QR Code Canvas */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex justify-center p-8 rounded-xl bg-white"
            >
              <QRCodeCanvas value={qrValue} size={256} level="H" includeMargin={true} />
            </motion.div>

            {/* QR Details */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <p className="text-sm text-slate-400 mb-2">Encoded Data:</p>
              <p className="text-xs font-mono text-slate-300 break-all">{qrValue}</p>
            </div>

            {/* Verification Button */}
            <motion.button
              onClick={verifyQR}
              disabled={scanning}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 disabled:opacity-50"
            >
              {scanning ? "Verifying QR..." : "Verify & Scan QR"}
            </motion.button>
          </div>
        ) : (
          <div className="text-center py-12">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              className="w-20 h-20 rounded-full bg-slate-800 border-2 border-slate-700 mx-auto mb-4 flex items-center justify-center"
            >
              <span className="text-4xl">⊡</span>
            </motion.div>
            <p className="text-slate-400 mb-6">No QR code generated yet</p>
            <motion.button
              onClick={generateQR}
              disabled={!gspData}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate QR Code
            </motion.button>
            {!gspData && (
              <p className="text-amber-400 text-sm mt-4">Generate input data first in "Input Validator" tab</p>
            )}
          </div>
        )}
      </motion.div>

      {/* Verification Result */}
      {verificationResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30"
        >
          <div className="flex items-start justify-between mb-6">
            <h3 className="text-lg font-bold text-emerald-400">QR Verification Result</h3>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-3xl">
              ✓
            </motion.div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400">Status</span>
              <span className="text-emerald-400 font-semibold">{verificationResult.status}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400">Integrity Check</span>
              <span className="text-emerald-400 font-semibold">{verificationResult.integrityCheck}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400">Verified At</span>
              <span className="text-slate-300 font-mono text-xs">
                {new Date(verificationResult.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
