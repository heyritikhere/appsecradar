import SeverityBadge from '../shared/SeverityBadge';

const SEVERITY_BORDER = {
  Critical: '#DC2626', High: '#EA580C', Medium: '#CA8A04', Low: '#2563EB', Info: '#94A3B8',
};

export default function FindingCard({ finding }) {
  return (
    <div
      className="bg-surface border border-border rounded-r-xl p-4 shadow-sm hover:shadow-md hover:-translate-y-px transition-all"
      style={{ borderLeft: `4px solid ${SEVERITY_BORDER[finding.severity] ?? '#94A3B8'}` }}
    >
      <div className="flex items-center gap-2 mb-1">
        <SeverityBadge severity={finding.severity} />
        <span className="text-text-primary font-medium text-sm">{finding.title}</span>
      </div>
      {finding.owaspCategory && (
        <p className="text-violet-600 text-xs mb-2">{finding.owaspCategory}</p>
      )}
      <p className="text-text-secondary text-sm">{finding.description}</p>
      {finding.remediation && (
        <p className="text-green-700 text-xs mt-2 font-medium">Fix: {finding.remediation}</p>
      )}
    </div>
  );
}
