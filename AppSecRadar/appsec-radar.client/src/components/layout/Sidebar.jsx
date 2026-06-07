import { Globe, Shield, Key, FileText, ExternalLink, HelpCircle, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../../store/useAppStore';

const NAV_ITEMS = [
  { id: 'swagger', label: 'Swagger Scanner', icon: Globe },
  { id: 'headers', label: 'Headers Analyzer', icon: Shield },
  { id: 'jwt',     label: 'JWT Analyzer',     icon: Key },
  { id: 'report',  label: 'Report',           icon: FileText },
];

export default function Sidebar() {
  const { activeTab, setActiveTab } = useAppStore();
  const navigate = useNavigate();

  return (
    <aside className="fixed top-0 left-0 h-screen w-[260px] bg-sidebar border-r border-border flex flex-col z-20 hidden lg:flex">
      {/* Logo — click to go back to landing */}
      <div
        className="px-5 py-5 border-b border-border cursor-pointer hover:bg-hover transition-colors group"
        onClick={() => navigate('/')}
        title="Back to home"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <Shield size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-[15px] font-bold text-text-primary tracking-tight leading-none">AppSec Radar</h1>
            <p className="text-[10px] text-text-muted mt-0.5">Security Analysis Tool</p>
          </div>
          <ChevronLeft size={13} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-text-muted px-2 mb-2">Tools</p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                active
                  ? 'bg-accent-light text-amber-800 border-l-[3px] border-accent pl-[9px]'
                  : 'text-text-secondary hover:bg-hover hover:text-text-primary border-l-[3px] border-transparent pl-[9px]'
              }`}
            >
              <Icon size={16} className={active ? 'text-accent' : 'text-text-muted'} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Resources */}
      <div className="px-3 py-3 border-t border-border space-y-0.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-text-muted px-2 mb-2">Resources</p>
        <a
          href="https://owasp.org/www-project-top-ten/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-hover hover:text-text-primary transition-colors"
        >
          <HelpCircle size={15} className="text-text-muted" />
          OWASP Docs
        </a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-hover hover:text-text-primary transition-colors"
        >
          <ExternalLink size={15} className="text-text-muted" />
          GitHub
        </a>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-border">
        <p className="text-[11px] text-text-muted">v1.0.0 · by Ritik Kumar</p>
      </div>
    </aside>
  );
}
