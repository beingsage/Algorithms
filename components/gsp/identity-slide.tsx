"use client"

import { motion } from "framer-motion"

export default function IdentitySlide() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl p-8 backdrop-blur-xl bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-slate-700/50">
      <h3 className="text-xl font-bold text-white mb-4">Seven-Layer ID Generation Pipeline</h3>
      <ol className="list-decimal list-inside space-y-4 text-sm text-slate-300">
        <li><strong>Legal Identity Proof</strong> — Verify Aadhaar proof signature (no Aadhaar stored)</li>
        <li><strong>Biometric Presence</strong> — Live face embedding → cancelable transform → BioHash (SHA3-512)</li>
        <li><strong>CIV</strong> — SHA3-512(AadhaarProof||DOB||Gender||BioHash||IssuerSalt) — irreversible anchor (never exposed)</li>
        <li><strong>Sovereign Root Key</strong> — HMAC-SHA3(CIV, NationalRootKey) (HSM-held)</li>
        <li><strong>Time-Evolving Salt</strong> — HMAC-SHA3(H1, TimeSalt_t) (epoch-based HKDF-derived salts)</li>
        <li><strong>Namespace Binding</strong> — SHA3-256(H2||Role||Region) prevents cross-domain misuse</li>
        <li><strong>Human-Safe ID</strong> — Truncate to 40 bits, CRC16(Entropy||Role||Region) → GSP-ID (ROLE-REGION-ENTROPY-CHECKSUM)</li>
      </ol>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded bg-slate-800/30 border border-slate-700/30">
          <p className="text-xs text-slate-400">Thesis</p>
          <p className="text-sm text-white mt-1">“We designed a national worker identity where the ID is derived through a seven-layer cryptographic pipeline, binding Aadhaar proof, face biometrics, time-evolving salts, and a sovereign root key — making replication computationally infeasible for centuries under classical computing.”</p>
        </div>

        <div className="p-4 rounded bg-slate-800/30 border border-slate-700/30">
          <p className="text-xs text-slate-400">Jury-safe closing</p>
          <p className="text-sm text-white mt-1">“Aadhaar proves existence. Face proves presence. Cryptography proves continuity. The ID is the final interface — the security lives in the layers.”</p>
        </div>
      </div>
    </motion.div>
  )
}
