import { Clock } from 'lucide-react';
import SeverityBadge from '../shared/SeverityBadge';

const ALG_COLOR = {
  none:  '#DC2626',
  hs256: '#EA580C', hs384: '#EA580C', hs512: '#EA580C',
};

const SEVERITY_BORDER = {
  Critical: '#DC2626', High: '#EA580C', Medium: '#CA8A04', Low: '#2563EB', Info: '#94A3B8',
};

export default function JwtResultCard({ result }) {
  const alg = (result.header?.algorithm ?? '').toLowerCase();
  const algColor = ALG_COLOR[alg] ?? '#16A34A';
  const findingsBySeverity = ['Critical', 'High', 'Medium', 'Low', 'Info']
    .flatMap((s) => result.findings?.filter((f) => f.severity === s) ?? []);

  return (
    <div className="space-y-5 mt-2 fade-in-up">
      {/* Expiry banner */}
      {result.isExpired && (
        <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-[10px] px-4 py-3 text-sm font-semibold">
          <Clock size={15} />
          Token Expired
        </div>
      )}
      {!result.isExpired && result.expiresIn && (
        <div className="flex items-center gap-2.5 bg-green-50 border border-green-200 text-green-700 rounded-[10px] px-4 py-3 text-sm">
          <Clock size={15} />
          Expires in: <span className="font-semibold ml-1">{result.expiresIn}</span>
        </div>
      )}

      {/* 3-panel layout */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Header panel */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-3">Header</p>
          <div className="space-y-2 text-sm">
            <KeyVal label="Algorithm" value={result.header?.algorithm ?? '—'} valueStyle={{ color: algColor, fontWeight: 600 }} />
            <KeyVal label="Type" value={result.header?.type ?? '—'} />
            {result.header?.keyId && <KeyVal label="Key ID" value={result.header.keyId} />}
          </div>
        </div>

        {/* Claims panel */}
        <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 md:col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-400 mb-3">Payload Claims</p>
          {result.claims && Object.keys(result.claims).length > 0 ? (
            <div className="space-y-1 max-h-52 overflow-y-auto">
              {Object.entries(result.claims).map(([key, val]) => (
                <div key={key} className="flex gap-2 text-xs">
                  <span className="text-violet-600 font-mono font-medium shrink-0">{key}:</span>
                  <span className="text-text-primary font-mono break-all">
                    {key === 'exp' || key === 'iat' || key === 'nbf'
                      ? `${val} (${new Date(Number(val) * 1000).toUTCString()})`
                      : String(val)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-muted text-sm">No claims found</p>
          )}
        </div>
      </div>

      {/* Signature panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-400 mb-2">Signature</p>
        <p className="text-sm text-blue-700">
          {result.header?.algorithm?.toLowerCase() === 'none'
            ? 'No signature — token is unsigned and completely untrusted.'
            : 'Signature present. Cannot verify without the signing key.'}
        </p>
      </div>

      {/* Findings */}
      {findingsBySeverity.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-text-primary mb-3">
            Security Issues
            <span className="ml-2 text-sm font-normal text-text-muted">({findingsBySeverity.length})</span>
          </h3>
          <div className="space-y-3">
            {findingsBySeverity.map((f) => (
              <div
                key={f.id}
                className="bg-surface border border-border rounded-r-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                style={{ borderLeft: `4px solid ${SEVERITY_BORDER[f.severity] ?? '#94A3B8'}` }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <SeverityBadge severity={f.severity} />
                  <span className="text-text-primary font-medium text-sm">{f.title}</span>
                </div>
                {f.owaspCategory && <p className="text-violet-600 text-xs mb-1">{f.owaspCategory}</p>}
                <p className="text-text-secondary text-sm">{f.description}</p>
                {f.remediation && <p className="text-green-700 text-xs mt-2 font-medium">Fix: {f.remediation}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {findingsBySeverity.length === 0 && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm font-medium">
          No security issues found in this token.
        </div>
      )}
    </div>
  );
}

function KeyVal({ label, value, valueStyle }) {
  return (
    <div className="flex justify-between items-center gap-2">
      <span className="text-text-muted text-xs">{label}</span>
      <span className="font-mono text-xs text-text-primary" style={valueStyle}>{value}</span>
    </div>
  );
}
