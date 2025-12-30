"use client"

import { useState, useCallback, useMemo } from "react"
import { motion } from "framer-motion"

const VALIDATORS = {
  aadhaar: {
    pattern: /^\d{12}$/,
    label: "Aadhaar (12 digits)",
    validate: (value) => {
      if (!/^\d{12}$/.test(value)) return { valid: false, error: "Must be exactly 12 digits" }

      const digits = value.split("").map(Number)
      let sum = 0
      for (let i = 0; i < 11; i++) {
        sum += digits[i] * ((i % 2) + 2)
      }
      const checksum = (10 - (sum % 10)) % 10
      if (checksum !== digits[11]) return { valid: false, error: "Invalid checksum" }

      return { valid: true }
    },
  },
  pan: {
    pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    label: "PAN (Format: AAAAA9999A)",
    validate: (value) => {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) {
        return { valid: false, error: "Invalid PAN format" }
      }
      return { valid: true }
    },
  },
  dob: {
    pattern: /^\d{4}-\d{2}-\d{2}$/,
    label: "Date of Birth (YYYY-MM-DD)",
    validate: (value) => {
      const date = new Date(value)
      if (isNaN(date.getTime())) {
        return { valid: false, error: "Invalid date format" }
      }
      const age = new Date().getFullYear() - date.getFullYear()
      if (age < 18) return { valid: false, error: "Must be 18+ years old" }
      if (age > 120) return { valid: false, error: "Invalid age" }
      return { valid: true }
    },
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    label: "Email Address",
    validate: (value) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return { valid: false, error: "Invalid email format" }
      }
      if (value.length > 254) return { valid: false, error: "Email too long" }
      return { valid: true }
    },
  },
  phone: {
    pattern: /^\d{10}$/,
    label: "Phone Number (10 digits)",
    validate: (value) => {
      if (!/^\d{10}$/.test(value)) {
        return { valid: false, error: "Must be exactly 10 digits" }
      }
      if (!/^[6-9]/.test(value)) return { valid: false, error: "Invalid phone number" }
      return { valid: true }
    },
  },
}

export default function InputValidator({ onDataGenerated }) {
  const [inputType, setInputType] = useState("aadhaar")
  const [value, setValue] = useState("")
  const [validationResult, setValidationResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [generatedHash, setGeneratedHash] = useState("")

  const currentValidator = VALIDATORS[inputType]

  const validation = useMemo(() => {
    if (!value) return null
    return currentValidator.validate(value)
  }, [value, inputType, currentValidator])

  const handleValidate = useCallback(async () => {
    if (!validation?.valid) {
      setValidationResult(validation)
      return
    }

    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 800))

    const encoder = new TextEncoder()
    const data = encoder.encode(value)

    // Access the Web Crypto API's SubtleCrypto interface
    if (!globalThis.crypto?.subtle) {
      console.error("[v0] Web Crypto API not available")
      setLoading(false)
      return
    }

    const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

    setGeneratedHash(hash)
    setValidationResult({ valid: true, hash })

    onDataGenerated({
      inputType,
      value: value.substring(0, 4) + "****" + value.substring(value.length - 2),
      hash,
      timestamp: new Date().toISOString(),
    })

    setLoading(false)
  }, [validation, value, inputType, onDataGenerated])

  return (
    <div className="space-y-8">
      {/* Input Type Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <h3 className="text-xl font-bold text-white mb-6">Select Input Type</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(VALIDATORS).map(([key, validator]) => (
            <motion.button
              key={key}
              onClick={() => {
                setInputType(key)
                setValue("")
                setValidationResult(null)
                setGeneratedHash("")
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-3 rounded-lg font-medium transition-all duration-300 ${
                inputType === key
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 border border-cyan-400"
                  : "bg-slate-800/50 text-slate-300 border border-slate-700 hover:border-cyan-500/50"
              }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Input Field */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50"
      >
        <label className="block text-sm font-medium text-slate-300 mb-4">{currentValidator.label}</label>
        <div className="relative mb-4">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value.trim())}
            placeholder={`Enter ${currentValidator.label.toLowerCase()}`}
            className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all duration-300"
          />
          {validation && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`absolute right-4 top-1/2 -translate-y-1/2 text-lg ${
                validation.valid ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {validation.valid ? "✓" : "✗"}
            </motion.div>
          )}
        </div>

        {validation && !validation.valid && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm mb-4"
          >
            {validation.error}
          </motion.p>
        )}

        <motion.button
          onClick={handleValidate}
          disabled={!validation?.valid || loading}
          whileHover={validation?.valid ? { scale: 1.02 } : {}}
          whileTap={validation?.valid ? { scale: 0.98 } : {}}
          className="w-full px-6 py-3 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/50"
        >
          {loading ? "Generating Hash..." : "Validate & Generate Hash"}
        </motion.button>
      </motion.div>

      {/* Hash Result */}
      {generatedHash && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30"
        >
          <h3 className="text-lg font-bold text-emerald-400 mb-4">Generated Hash</h3>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/50 font-mono text-xs text-slate-300 break-all">
              {generatedHash}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400">Algorithm</p>
                <p className="text-cyan-400 font-semibold">SHA-256</p>
              </div>
              <div>
                <p className="text-slate-400">Status</p>
                <p className="text-emerald-400 font-semibold">Verified</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
