"use client"

import { jsPDF } from "jspdf"

export default function MentorReport({ pipelineOutputs, auditLog, gspData }) {
  const buildChecklist = () => {
    const items = []
    items.push({ name: "Input hash present", ok: !!pipelineOutputs?.input?.value })
    items.push({ name: "CIV derived", ok: !!pipelineOutputs?.civ?.value })
    items.push({ name: "HMAC computed", ok: !!pipelineOutputs?.hmac?.value })
    items.push({ name: "Checksum computed", ok: !!pipelineOutputs?.checksum?.value })
    items.push({ name: "Final output", ok: !!pipelineOutputs?.output?.value })
    items.push({ name: "Biometric linked", ok: !!gspData?.biometricHash })
    items.push({ name: "Audit entries", ok: (auditLog || []).length > 0 })
    return items
  }

  const downloadPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(14)
    doc.text("GSP Mentor Checklist", 10, 20)
    const items = buildChecklist()
    doc.setFontSize(11)
    items.forEach((it, i) => {
      doc.text(`${i + 1}. ${it.name} — ${it.ok ? "OK" : "MISSING"}`, 10, 30 + i * 8)
    })
    doc.save(`gsp-checklist-${Date.now()}.pdf`)
  }

  const downloadJSON = () => {
    const report = { date: new Date().toISOString(), pipelineOutputs, auditLog, gspData }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `gsp-report-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const items = buildChecklist()

  return (
    <div className="rounded-xl p-6 backdrop-blur-xl bg-gradient-to-r from-slate-900/40 to-slate-900/20 border border-slate-700/40">
      <h3 className="text-lg font-bold text-white mb-4">Mentor Checklist</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        {items.map((it, i) => (
          <div key={i} className={`p-3 rounded border ${it.ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5"}`}>
            <p className="text-sm">{it.name}</p>
            <p className={`text-xs font-semibold ${it.ok ? "text-emerald-400" : "text-red-400"}`}>{it.ok ? "OK" : "Missing"}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <button onClick={downloadPDF} className="px-4 py-2 rounded bg-cyan-500 text-white">Download PDF</button>
        <button onClick={downloadJSON} className="px-4 py-2 rounded bg-emerald-500 text-white">Download JSON</button>
      </div>
    </div>
  )
}
