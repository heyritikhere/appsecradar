import { useState } from 'react';
import { Search } from 'lucide-react';
import { headersApi } from '../../api/client';
import useAppStore from '../../store/useAppStore';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import ErrorAlert from '../shared/ErrorAlert';
import HeadersResultCard from './HeadersResultCard';

export default function HeadersAnalyzer() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const { headersResult, setHeadersResult, isLoadingHeaders, setLoadingHeaders } = useAppStore();

  async function handleAnalyze() {
    setError('');
    if (!url.trim()) { setError('Enter a URL to analyze.'); return; }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setError('URL must start with http:// or https://'); return;
    }

    setLoadingHeaders(true);
    try {
      const { data } = await headersApi.analyze(url.trim());
      setHeadersResult(data);
    } catch (err) {
      setError(err.response?.data?.error ?? err.message ?? 'Analysis failed.');
    } finally {
      setLoadingHeaders(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-text-primary tracking-tight">Headers Analyzer</h2>
        <p className="text-sm text-text-secondary mt-1">Check HTTP security headers for missing or misconfigured entries</p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
        <div className="flex gap-3">
          <input
            type="url"
            className="flex-1 bg-surface border border-border rounded-[10px] px-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
          />
          <button
            onClick={handleAnalyze}
            disabled={isLoadingHeaders}
            className="flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-[10px] text-sm transition-all hover:-translate-y-px whitespace-nowrap"
          >
            <Search size={15} />
            {isLoadingHeaders ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} />}
      {isLoadingHeaders && <LoadingSkeleton />}
      {!isLoadingHeaders && headersResult && <HeadersResultCard result={headersResult} />}
    </div>
  );
}
