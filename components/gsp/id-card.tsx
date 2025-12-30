"use client"

import { QRCodeCanvas } from "qrcode.react"

export function formatGspId(pipelineOutputs) {
  return pipelineOutputs?.output?.value || "AAAA-BBBB-CCCC"
}

export default function IDCard({ data = {}, pipelineOutputs = {} }) {
  const gspId = formatGspId(pipelineOutputs)
  const name = data.name || "FULL NAME"
  const role = data.role || "ROLE"
  const region = data.region || "REGION"
  const validFrom = data.validFrom || "DD MMM YYYY"
  const validTo = data.validTo || "DD MMM YYYY"
  const company = data.company || "COMPANY"

  return (
    <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-gradient-to-br from-slate-100/5 to-slate-900/10 border border-slate-700/30 shadow-lg">
      {/* Card mockup */}
      <div className="rounded-xl overflow-hidden bg-[url('/card-watermark.png')] bg-cover bg-center">
        <div className="p-6 bg-white/5">
          {/* Header stripe */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-44">
                <div className="h-6 rounded-tl-md rounded-tr-md overflow-hidden flex">
                  <div className="w-1/3 h-full bg-orange-500" />
                  <div className="w-1/3 h-full bg-white" />
                  <div className="w-1/3 h-full bg-green-600" />
                </div>
                <div className="text-lg font-bold text-slate-50 mt-2">Gig Security Passport</div>
              </div>

              <div className="ml-4 text-sm text-slate-300">{company}</div>
            </div>

            <div className="bg-white rounded p-2 shadow-md">
              <QRCodeCanvas value={JSON.stringify({ id: gspId })} size={88} level="H" includeMargin={false} />
            </div>
          </div>

          <div className="flex gap-6">
            {/* Photo */}
            <div className="w-48">
              <div className="w-44 h-56 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shadow-inner">
                {data.capturedImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.capturedImage} alt="photo" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">No photo</div>
                )}
              </div>
            </div>

            {/* Middle info */}
            <div className="flex-1">
              <div className="text-2xl font-bold text-slate-50">{name}</div>
              <div className="text-sm text-slate-300 mt-1 font-medium">{role} • {region}</div>

              <div className="mt-4 grid grid-cols-3 gap-3 items-start">
                <div className="p-3 rounded bg-slate-800/20 border border-slate-700/20 text-xs text-slate-300">
                  <div className="text-xxs text-slate-400">Valid</div>
                  <div className="text-sm text-white font-medium mt-1">{validFrom} - {validTo}</div>
                </div>

                <div className="col-span-2 p-3 rounded bg-slate-800/10 border border-slate-700/10">
                  <div className="text-xs text-slate-400">GSP ID</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="px-4 py-2 bg-white/10 border border-slate-700/20 rounded-md font-mono text-lg tracking-wider text-slate-50">{gspId}</div>
                    <div className="w-10 h-8 bg-yellow-400 rounded shadow-inner border border-slate-600" />
                  </div>
                </div>
              </div>

              <div className="mt-6 text-sm text-slate-400">Aadhaar-like: <span className="font-mono text-slate-200">{data.aadhaar || 'AAAA AAAA AAAA'}</span></div>
            </div>

            {/* Right small column - chip & logo */}
            <div className="w-44 flex flex-col items-end gap-4">
              <div className="w-28 h-20 rounded bg-slate-50/10 flex items-center justify-center text-xs text-slate-300">Coat of Arms</div>
            </div>
          </div>

          <div className="mt-6 p-3 rounded bg-slate-900/20 border border-slate-700/20 text-xs text-slate-400">
            <p><strong>Notes:</strong> Fields are shown only if provided. Missing fields show alphabetic placeholders as requested.</p>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              className="px-4 py-2 rounded bg-cyan-500 text-white text-sm"
              onClick={() => { try { window.print() } catch (e) {} }}
            >
              Print / Download
            </button>
            <button
              className="px-4 py-2 rounded bg-slate-700 text-white text-sm"
              onClick={() => {
                const payload = { id: gspId, name, role, region, validFrom, validTo, company }
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `${gspId}_id.json`
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              Download JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
