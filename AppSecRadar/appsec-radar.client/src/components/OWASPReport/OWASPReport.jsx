import { useState } from 'react';
import { FileText, Download, Globe, Shield, Key } from 'lucide-react';
import useAppStore from '../../store/useAppStore';
import { reportApi } from '../../api/client';
import FindingCard from './FindingCard';
import SeverityBadge from '../shared/SeverityBadge';
import ErrorAlert from '../shared/ErrorAlert';
import EmptyState from '../shared/EmptyState';

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low', 'Info'];

export default function OWASPReport() {
  const { headersResult, jwtResult, swaggerResult, setActiveTab } = useAppStore();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const allFindings = [
    ...(swaggerResult?.findings ?? []),
    ...(headersResult?.findings ?? []),
    ...(jwtResult?.findings ?? []),
  ];

  const hasResults = headersResult || jwtResult || swaggerResult;

  async function handleDownload() {
    if (!hasResults) return;
    setError('');
    setDownloading(true);
    try {
      const report = {
        scanType: [
          swaggerResult && 'swagger',
          headersResult && 'headers',
          jwtResult && 'jwt',
        ].filter(Boolean).join('+'),
        target: swaggerResult?.apiTitle ?? headersResult?.url ?? 'JWT Token',
        scannedAt: new Date().toISOString(),
        findings: allFindings,
        aiAnalysis: null,
        overallRisk: deriveOverallRisk(allFindings),
      };

      const response = await reportApi.generate(report);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appsec-report-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.error ?? err.message ?? 'PDF generation failed.');
    } finally {
      setDownloading(false);
    }
  }

  if (!hasResults) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-text-primary tracking-tight">Security Report</h2>
          <p className="text-sm text-text-secondary mt-1">Combined OWASP findings from all your scans</p>
        </div>
        <EmptyState
          icon={FileText}
          title="No scan results yet"
          description="Run a scan from any tool to generate your security report."
          actions={
            <>
              <button
                onClick={() => setActiveTab('swagger')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] border border-border text-sm font-medium text-text-secondary hover:bg-hover transition-colors"
              >
                <Globe size={14} /> Swagger Scanner
              </button>
              <button
                onClick={() => setActiveTab('headers')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] border border-border text-sm font-medium text-text-secondary hover:bg-hover transition-colors"
              >
                <Shield size={14} /> Headers Analyzer
              </button>
              <button
                onClick={() => setActiveTab('jwt')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] border border-border text-sm font-medium text-text-secondary hover:bg-hover transition-colors"
              >
                <Key size={14} /> JWT Analyzer
              </button>
            </>
          }
        />
      </div>
    );
  }

  const severityCounts = SEVERITIES.reduce((acc, s) => {
    acc[s] = allFindings.filter((f) => f.severity === s).length;
    return acc;
  }, {});

  const overallRisk = deriveOverallRisk(allFindings);
  const now = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6 fade-in-up">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-text-primary tracking-tight">Security Report</h2>
          <p className="text-sm text-text-muted mt-1">Generated {now}</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center gap-2 border-[1.5px] border-accent text-accent hover:bg-accent hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-semibold px-4 py-2.5 rounded-[10px] text-sm transition-all whitespace-nowrap"
        >
          <Download size={15} />
          {downloading ? 'Generating...' : 'Download PDF'}
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Overall risk banner */}
      <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4 shadow-sm">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-text-muted font-semibold mb-1">Overall Risk</p>
          <SeverityBadge severity={overallRisk} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs text-text-muted mb-1">
            <span>{allFindings.length} issues found</span>
          </div>
          <div className="bg-subtle rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full bg-red-400 transition-all"
              style={{ width: `${Math.min(100, allFindings.length * 8)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Severity breakdown */}
      <div className="grid grid-cols-5 gap-2">
        {SEVERITIES.map((s) => (
          <div key={s} className="bg-surface border border-border rounded-xl p-3 text-center shadow-sm">
            <p className="text-xl font-bold text-text-primary">{severityCounts[s]}</p>
            <div className="flex justify-center mt-1.5"><SeverityBadge severity={s} /></div>
          </div>
        ))}
      </div>

      {/* Findings by scan type */}
      {swaggerResult?.findings?.length > 0 && (
        <Section title="Swagger / API Scanner" icon={Globe} count={swaggerResult.findings.length} findings={swaggerResult.findings} />
      )}
      {headersResult?.findings?.length > 0 && (
        <Section title="Headers Analyzer" icon={Shield} count={headersResult.findings.length} findings={headersResult.findings} />
      )}
      {jwtResult?.findings?.length > 0 && (
        <Section title="JWT Analyzer" icon={Key} count={jwtResult.findings.length} findings={jwtResult.findings} />
      )}

      {allFindings.length === 0 && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm font-medium">
          No security issues found across all scans.
        </div>
      )}
    </div>
  );
}

function Section({ title, icon: Icon, count, findings }) {
  const sorted = ['Critical', 'High', 'Medium', 'Low', 'Info']
    .flatMap((s) => findings.filter((f) => f.severity === s));
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={16} className="text-accent" />
        <h3 className="text-base font-semibold text-text-primary">
          {title}
          <span className="ml-2 text-sm font-normal text-text-muted">({count})</span>
        </h3>
      </div>
      <div className="space-y-3">
        {sorted.map((f, i) => <FindingCard key={f.id ?? i} finding={f} />)}
      </div>
    </div>
  );
}

function deriveOverallRisk(findings) {
  if (findings.some((f) => f.severity === 'Critical')) return 'Critical';
  if (findings.some((f) => f.severity === 'High')) return 'High';
  if (findings.some((f) => f.severity === 'Medium')) return 'Medium';
  if (findings.some((f) => f.severity === 'Low')) return 'Low';
  return 'Info';
}
