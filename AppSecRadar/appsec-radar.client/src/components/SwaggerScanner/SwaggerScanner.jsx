import { useState } from 'react';
import { Search, Link, Code } from 'lucide-react';
import { swaggerApi } from '../../api/client';
import useAppStore from '../../store/useAppStore';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import ErrorAlert from '../shared/ErrorAlert';
import SwaggerResultCard from './SwaggerResultCard';

export default function SwaggerScanner() {
  const [mode, setMode] = useState('url');
  const [urlInput, setUrlInput] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState('');
  const { swaggerResult, setSwaggerResult, isLoadingSwagger, setLoadingSwagger } = useAppStore();

  async function handleScan() {
    setError('');
    if (mode === 'url') {
      if (!urlInput.trim()) { setError('Enter a Swagger URL.'); return; }
      if (!urlInput.startsWith('http://') && !urlInput.startsWith('https://')) {
        setError('URL must start with http:// or https://'); return;
      }
    } else {
      if (!jsonInput.trim()) { setError('Paste Swagger JSON content.'); return; }
      try { JSON.parse(jsonInput); } catch { setError('Invalid JSON content.'); return; }
    }

    setLoadingSwagger(true);
    try {
      const payload = mode === 'url'
        ? { url: urlInput.trim() }
        : { jsonContent: jsonInput.trim() };
      const { data } = await swaggerApi.scan(payload);
      setSwaggerResult(data);
    } catch (err) {
      setError(err.response?.data?.error ?? err.message ?? 'Scan failed.');
    } finally {
      setLoadingSwagger(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-text-primary tracking-tight">Swagger / API Scanner</h2>
        <p className="text-sm text-text-secondary mt-1">Scan OpenAPI / Swagger specs for OWASP Top 10 vulnerabilities</p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm space-y-4">
        {/* Mode toggle */}
        <div className="flex gap-1 bg-subtle p-1 rounded-full w-fit">
          {[
            { id: 'url',  label: 'Swagger URL', icon: Link },
            { id: 'json', label: 'Paste JSON',  icon: Code },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                mode === id
                  ? 'bg-surface text-text-primary shadow-sm'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {mode === 'url' ? (
          <div className="flex gap-3">
            <input
              type="url"
              className="flex-1 bg-surface border border-border rounded-[10px] px-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors"
              placeholder="https://petstore.swagger.io/v2/swagger.json"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            />
            <button
              onClick={handleScan}
              disabled={isLoadingSwagger}
              className="flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-[10px] text-sm transition-all hover:-translate-y-px whitespace-nowrap"
            >
              <Search size={15} />
              {isLoadingSwagger ? 'Scanning...' : 'Scan Now'}
            </button>
          </div>
        ) : (
          <div>
            <textarea
              className="w-full bg-subtle border border-border rounded-[10px] px-4 py-3 text-text-primary font-mono text-xs placeholder-text-muted focus:outline-none focus:border-accent resize-none transition-colors"
              rows={8}
              placeholder={'{\n  "openapi": "3.0.0",\n  "info": {...},\n  "paths": {...}\n}'}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            <button
              onClick={handleScan}
              disabled={isLoadingSwagger}
              className="mt-3 flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-[10px] text-sm transition-all hover:-translate-y-px"
            >
              <Search size={15} />
              {isLoadingSwagger ? 'Scanning...' : 'Scan Now'}
            </button>
          </div>
        )}
      </div>

      {error && <ErrorAlert message={error} />}
      {isLoadingSwagger && <LoadingSkeleton />}
      {!isLoadingSwagger && swaggerResult && <SwaggerResultCard result={swaggerResult} />}
    </div>
  );
}
