import { useState } from 'react';
import { Bot, ChevronDown, ChevronUp } from 'lucide-react';

export default function AiAnalysisPanel({ aiAnalysis }) {
  const [open, setOpen] = useState(false);

  if (!aiAnalysis) return null;

  let parsed = null;
  try { parsed = JSON.parse(aiAnalysis); } catch { /* raw text fallback */ }

  return (
    <div className="mt-6 border border-purple-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-purple-950 text-purple-300 hover:bg-purple-900 transition-colors"
      >
        <span className="flex items-center gap-2 font-semibold text-sm">
          <Bot size={16} />
          AI Analysis (Claude)
        </span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {open && (
        <div className="p-4 bg-gray-900 space-y-4 text-sm text-gray-300">
          {parsed ? (
            <>
              {parsed.overallRisk && (
                <div>
                  <span className="font-semibold text-white">Overall Risk: </span>
                  <span className="text-red-400">{parsed.overallRisk}</span>
                </div>
              )}
              {parsed.summary && (
                <div>
                  <p className="font-semibold text-white mb-1">Summary</p>
                  <p>{parsed.summary}</p>
                </div>
              )}
              {parsed.businessImpact && (
                <div>
                  <p className="font-semibold text-white mb-1">Business Impact</p>
                  <p>{parsed.businessImpact}</p>
                </div>
              )}
              {parsed.owaspMappings?.length > 0 && (
                <div>
                  <p className="font-semibold text-white mb-2">OWASP Top 10 Mappings</p>
                  <ul className="space-y-1">
                    {parsed.owaspMappings.map((m, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-purple-400 shrink-0">{m.owaspCategory}</span>
                        <span>{m.owaspName} — {m.finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {parsed.remediationSteps?.length > 0 && (
                <div>
                  <p className="font-semibold text-white mb-2">Remediation Steps</p>
                  <ol className="list-decimal list-inside space-y-1">
                    {parsed.remediationSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          ) : (
            <pre className="whitespace-pre-wrap text-xs">{aiAnalysis}</pre>
          )}
        </div>
      )}
    </div>
  );
}
