import { useState } from 'react';
import { Search } from 'lucide-react';
import { jwtApi } from '../../api/client';
import useAppStore from '../../store/useAppStore';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import ErrorAlert from '../shared/ErrorAlert';
import JwtResultCard from './JwtResultCard';

const JWT_REGEX = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;

export default function JwtAnalyzer() {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const { jwtResult, setJwtResult, isLoadingJwt, setLoadingJwt } = useAppStore();

  async function handleAnalyze() {
    setError('');
    if (!token.trim()) { setError('Paste a JWT token to analyze.'); return; }
    if (!JWT_REGEX.test(token.trim())) { setError('Input does not look like a valid JWT (expected header.payload.signature format).'); return; }

    setLoadingJwt(true);
    try {
      const { data } = await jwtApi.analyze(token.trim());
      setJwtResult(data);
    } catch (err) {
      setError(err.response?.data?.error ?? err.message ?? 'Analysis failed.');
    } finally {
      setLoadingJwt(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-text-primary tracking-tight">JWT Analyzer</h2>
        <p className="text-sm text-text-secondary mt-1">Decode and audit JWT tokens for weak algorithms, expiry, and PII leaks</p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm space-y-4">
        <label className="block text-sm font-medium text-text-secondary">JWT Token</label>
        <textarea
          className="w-full bg-subtle border border-border rounded-[10px] px-4 py-3 text-text-primary font-mono text-xs placeholder-text-muted focus:outline-none focus:border-accent resize-none transition-colors"
          rows={5}
          placeholder="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0..."
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoadingJwt}
          className="flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-[10px] text-sm transition-all hover:-translate-y-px"
        >
          <Search size={15} />
          {isLoadingJwt ? 'Analyzing...' : 'Decode & Analyze'}
        </button>
      </div>

      {error && <ErrorAlert message={error} />}
      {isLoadingJwt && <LoadingSkeleton />}
      {!isLoadingJwt && jwtResult && <JwtResultCard result={jwtResult} />}
    </div>
  );
}
