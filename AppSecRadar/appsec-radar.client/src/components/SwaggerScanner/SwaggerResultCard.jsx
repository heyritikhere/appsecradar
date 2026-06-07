import SeverityBadge from '../shared/SeverityBadge';

const METHOD_PILL = {
  GET:    'bg-green-50 text-green-700',
  POST:   'bg-blue-50 text-blue-700',
  PUT:    'bg-yellow-50 text-yellow-700',
  DELETE: 'bg-red-50 text-red-700',
  PATCH:  'bg-purple-50 text-purple-700',
};

const SEVERITY_BORDER = {
  Critical: '#DC2626',
  High:     '#EA580C',
  Medium:   '#CA8A04',
  Low:      '#2563EB',
  Info:     '#94A3B8',
};

export default function SwaggerResultCard({ result }) {
  const findingsBySeverity = ['Critical', 'High', 'Medium', 'Low', 'Info']
    .flatMap((s) => result.findings?.filter((f) => f.severity === s) ?? []);

  return (
    <div className="space-y-6 mt-2 fade-in-up">
      {/* API overview stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="API NAME" value={result.apiTitle || '—'} />
        <StatCard label="VERSION" value={result.apiVersion || '—'} />
        <StatCard label="ENDPOINTS" value={result.totalEndpoints} />
        <StatCard
          label="VULNERABLE"
          value={result.vulnerableEndpoints}
          valueClass={result.vulnerableEndpoints > 0 ? 'text-red-600' : 'text-green-600'}
        />
      </div>

      {/* Endpoint findings table */}
      {result.endpointFindings?.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-text-primary mb-3">
            Vulnerable Endpoints
            <span className="ml-2 text-sm font-normal text-text-muted">({result.endpointFindings.length})</span>
          </h3>
          <div className="overflow-hidden rounded-xl border border-border shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-subtle">
                  <th className="text-left px-4 py-2.5 text-[11px] uppercase tracking-wide text-text-muted font-semibold w-24">Method</th>
                  <th className="text-left px-4 py-2.5 text-[11px] uppercase tracking-wide text-text-muted font-semibold">Path</th>
                  <th className="text-left px-4 py-2.5 text-[11px] uppercase tracking-wide text-text-muted font-semibold hidden md:table-cell">Issues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.endpointFindings.map((ep, i) => (
                  <tr key={i} className="bg-surface hover:bg-cream transition-colors">
                    <td className="px-4 py-3">
                      <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${METHOD_PILL[ep.method] ?? 'bg-slate-100 text-slate-600'}`}>
                        {ep.method}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-primary">{ep.path}</td>
                    <td className="px-4 py-3 text-text-secondary text-xs hidden md:table-cell">{ep.issues?.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security findings */}
      {findingsBySeverity.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-text-primary mb-3">
            Security Findings
            <span className="ml-2 text-sm font-normal text-text-muted">({findingsBySeverity.length})</span>
          </h3>
          <div className="space-y-3">
            {findingsBySeverity.map((f) => (
              <div
                key={f.id}
                className="bg-surface border border-border rounded-r-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                style={{ borderLeft: `4px solid ${SEVERITY_BORDER[f.severity] ?? '#94A3B8'}` }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <SeverityBadge severity={f.severity} />
                  <span className="text-text-primary font-medium text-sm">{f.title}</span>
                </div>
                {f.owaspCategory && <p className="text-violet-600 text-xs mb-2">{f.owaspCategory}</p>}
                <p className="text-text-secondary text-sm">{f.description}</p>
                {f.remediation && (
                  <p className="text-green-700 text-xs mt-2 font-medium">Fix: {f.remediation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {findingsBySeverity.length === 0 && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm font-medium">
          No security issues found in this API spec.
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, valueClass = 'text-text-primary' }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-4 text-center shadow-sm">
      <p className={`text-2xl font-bold ${valueClass}`}>{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-text-muted mt-1">{label}</p>
    </div>
  );
}
