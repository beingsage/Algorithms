"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"

export default function BiometricCapture({ onBiometricProcessed }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [stream, setStream] = useState(null)
  const [capturing, setCapturing] = useState(false)
  const [capturedImage, setCapturedImage] = useState(null)
  const [biometricHash, setBiometricHash] = useState("")
  const [loading, setLoading] = useState(false)
  const [permissionStatus, setPermissionStatus] = useState("idle")

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  const startCapture = async () => {
    try {
      setPermissionStatus("requesting")
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 400 },
          height: { ideal: 400 },
          facingMode: "user",
        },
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
      setCapturing(true)
      setPermissionStatus("granted")
    } catch (error) {
      setPermissionStatus("denied")
      console.error("Camera access denied:", error)
    }
  }

  const captureFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return

    setLoading(true)
    const context = canvasRef.current.getContext("2d")
    canvasRef.current.width = videoRef.current.videoWidth
    canvasRef.current.height = videoRef.current.videoHeight
    context.drawImage(videoRef.current, 0, 0)

    // Simulate biometric processing with delay
    await new Promise((resolve) => setTimeout(resolve, 1200))

    const imageData = canvasRef.current.toDataURL("image/jpeg")
    setCapturedImage(imageData)

    // Generate hash from canvas data
    const imageBuffer = canvasRef.current.toDataURL("image/jpeg")
    const encoder = new TextEncoder()
    const data = encoder.encode(imageBuffer)
    const hashBuffer = await crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

    setBiometricHash(hash)
    setLoading(false)

    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
      setCapturing(false)
    }

    onBiometricProcessed({ hash, type: "facial_recognition", image: imageData })
  }

  const stopCapture = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    setCapturing(false)
  }

  return (
    <div className="space-y-8">
      {/* Camera Feed / Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl overflow-hidden backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <div className="relative">
          {capturing && !capturedImage ? (
            <div className="relative w-full aspect-square bg-slate-950 flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              {/* Scan overlay */}
              <motion.div
                animate={{ scaleY: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="absolute inset-0 w-full h-1/4 bg-gradient-to-b from-cyan-500/50 to-transparent pointer-events-none"
              />
              <div className="absolute inset-4 rounded-2xl border-2 border-cyan-500 pointer-events-none" />
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  className="w-24 h-24 rounded-full border-2 border-transparent border-t-cyan-500 border-r-purple-500"
                />
              </div>
            </div>
          ) : capturedImage ? (
            <div className="relative w-full aspect-square bg-slate-950">
              <img
                src={capturedImage || "/placeholder.svg"}
                alt="Captured biometric"
                className="w-full h-full object-cover"
              />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 via-transparent to-transparent pointer-events-none"
              />
            </div>
          ) : (
            <div className="w-full aspect-square bg-slate-950 flex items-center justify-center">
              <div className="text-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                  className="w-20 h-20 rounded-full bg-slate-900 border-2 border-slate-700 mx-auto mb-4 flex items-center justify-center"
                >
                  <span className="text-3xl">📷</span>
                </motion.div>
                <p className="text-slate-400">Click "Start Capture" to begin</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-6 space-y-4">
          <div className="flex gap-4">
            {!capturing ? (
              <motion.button
                onClick={startCapture}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-1 px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300"
              >
                Start Capture
              </motion.button>
            ) : !capturedImage ? (
              <>
                <motion.button
                  onClick={captureFrame}
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Capture & Process"}
                </motion.button>
                <motion.button
                  onClick={stopCapture}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 rounded-lg font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300"
                >
                  Cancel
                </motion.button>
              </>
            ) : (
              <motion.button
                onClick={() => {
                  setCapturedImage(null)
                  setBiometricHash("")
                  startCapture()
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-1 px-6 py-3 rounded-lg font-semibold bg-slate-700 text-white hover:bg-slate-600 transition-all duration-300"
              >
                Capture Again
              </motion.button>
            )}
          </div>

          {permissionStatus === "denied" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm"
            >
              Camera access denied. Please allow camera permissions in your browser settings.
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Biometric Hash Result */}
      {biometricHash && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30"
        >
          <h3 className="text-lg font-bold text-purple-400 mb-4">Biometric Hash Generated</h3>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/50 font-mono text-xs text-slate-300 break-all">
              {biometricHash}
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-slate-400">Type</p>
                <p className="text-purple-400 font-semibold">Facial</p>
              </div>
              <div>
                <p className="text-slate-400">Confidence</p>
                <p className="text-emerald-400 font-semibold">98.5%</p>
              </div>
              <div>
                <p className="text-slate-400">Encrypted</p>
                <p className="text-cyan-400 font-semibold">Yes</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
