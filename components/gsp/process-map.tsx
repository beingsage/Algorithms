"use client"

import React from "react"
import ReactFlow, { MiniMap, Controls, Background } from "reactflow"
import "reactflow/dist/style.css"

export default function ProcessMap({ stages, onNodeClick, statuses = {}, pipelineOutputs = {} }) {
  const nodes = stages.map((s, idx) => {
    const st = statuses[s.id] || "idle"
    const provenance = pipelineOutputs?.[s.id]?.provenance?.source || "simulated"
    const bg = st === "running" ? "#035f9e" : st === "success" ? "#064e3b" : provenance === "derived" ? "#07203a" : "#1f2937"

    return {
      id: s.id,
      position: { x: 220 * idx, y: 100 },
      data: {
        label: (
          <div className="p-2">
            <div className="font-semibold text-sm">{s.name}</div>
            <div className="text-xs text-slate-300 mt-1">Status: <span className="font-mono">{st}</span></div>
            <div className="text-xs text-slate-300 mt-1">Mode: <span className="font-mono">{provenance === 'derived' ? 'REAL' : 'SIM'}</span></div>
          </div>
        ),
      },
      style: { width: 200, padding: 8, background: bg, color: "white", borderRadius: 8 },
    }
  })

  const edges = stages.slice(0, stages.length - 1).map((s, idx) => ({
    id: `e-${s.id}-${stages[idx + 1].id}`,
    source: s.id,
    target: stages[idx + 1].id,
    animated: true,
  }))

  return (
    <div style={{ height: 320 }} className="rounded-xl p-4 bg-slate-900/40 border border-slate-700/50">
      <ReactFlow nodes={nodes} edges={edges} fitView onNodeClick={(e, node) => onNodeClick(node.id)}>
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  )
}
