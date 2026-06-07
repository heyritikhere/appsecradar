const SEVERITY_CLASSES = {
  Critical: 'bg-red-50 text-red-600 border border-red-200',
  High:     'bg-orange-50 text-orange-600 border border-orange-200',
  Medium:   'bg-yellow-50 text-yellow-600 border border-yellow-200',
  Low:      'bg-blue-50 text-blue-600 border border-blue-200',
  Info:     'bg-slate-100 text-slate-500 border border-slate-200',
};

export default function SeverityBadge({ severity }) {
  const cls = SEVERITY_CLASSES[severity] ?? 'bg-slate-100 text-slate-500 border border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ${cls}`}>
      {severity}
    </span>
  );
}
