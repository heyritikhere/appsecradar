import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import SeverityBadge from '../shared/SeverityBadge';

const STATUS_CONFIG = {
  Good:          { icon: CheckCircle,   iconClass: 'text-green-500',  rowClass: 'bg-green-50' },
  Warning:       { icon: AlertTriangle, iconClass: 'text-yellow-500', rowClass: 'bg-yellow-50' },
  Missing:       { icon: XCircle,       iconClass: 'text-red-500',    rowClass: '' },
  Misconfigured: { icon: AlertTriangle, iconClass: 'text-orange-500', rowClass: 'bg-orange-50' },
};

const GRADE_COLOR = {
  'A+': '#16A34A', A: '#16A34A', B: '#D97706',
  C: '#EA580C', D: '#DC2626', F: '#991B1B',
};

const GRADE_BAR = {
  'A+': 'bg-green-500', A: 'bg-green-500', B: 'bg-amber-500',
  C: 'bg-orange-500', D: 'bg-red-500', F: 'bg-red-700',
};

const SEVERITY_BORDER = {
  Critical: '#DC2626', High: '#EA580C', Medium: '#CA8A04', Low: '#2563EB', Info: '#94A3B8',
};

export default function HeadersResultCard({ result }) {
  const gradeColor = GRADE_COLOR[result.grade] ?? '#78716C';
  const barClass = GRADE_BAR[result.grade] ?? 'bg-slate-400';

  return (
    <div className="space-y-6 mt-2 fade-in-up">
      {/* Grade card */}
      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-8">
          <div className="text-center shrink-0">
            <p className="text-6xl font-bold leading-none" style={{ color: gradeColor }}>{result.grade}</p>
            <p className="text-[11px] uppercase tracking-wide text-text-muted mt-2">Grade</p>
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-1.5 mb-2">
              <span className="text-2xl font-bold text-text-primary">{result.score}</span>
              <span className="text-text-muted text-sm">/100</span>
            </div>
            <div className="w-full bg-subtle rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${barClass}`}
                style={{ width: `${result.score}%` }}
              />
            </div>
            <p className="text-text-muted text-xs mt-2 truncate">{result.url}</p>
          </div>
        </div>
      </div>

      {/* Headers checklist */}
      <div>
        <h3 className="text-base font-semibold text-text-primary mb-3">Security Headers</h3>
        <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm divide-y divide-border">
          {Object.entries(result.headers ?? {}).map(([name, h]) => {
            const cfg = STATUS_CONFIG[h.status] ?? STATUS_CONFIG.Missing;
            const Icon = cfg.icon;
            return (
              <div key={name} className={`flex items-start gap-4 px-5 py-4 hover:bg-cream transition-colors ${cfg.rowClass}`}>
                <Icon size={16} className={`${cfg.iconClass} shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs font-medium text-text-primary">{name}</p>
                  <p className="text-xs text-text-muted mt-0.5 truncate">
                    {h.present ? (h.value ?? '—') : (h.recommendation ?? 'Header missing')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!h.present && h.severity && <SeverityBadge severity={h.severity} />}
                  <span className={`text-xs font-medium ${cfg.iconClass}`}>{h.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Findings */}
      {result.findings?.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-text-primary mb-3">
            Findings
            <span className="ml-2 text-sm font-normal text-text-muted">({result.findings.length})</span>
          </h3>
          <div className="space-y-3">
            {result.findings.map((f) => (
              <div
                key={f.id}
                className="bg-surface border border-border rounded-r-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                style={{ borderLeft: `4px solid ${SEVERITY_BORDER[f.severity] ?? '#94A3B8'}` }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <SeverityBadge severity={f.severity} />
                  <span className="text-text-primary font-medium text-sm">{f.title}</span>
                </div>
                <p className="text-text-secondary text-sm">{f.description}</p>
                {f.remediation && <p className="text-green-700 text-xs mt-2 font-medium">Fix: {f.remediation}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
