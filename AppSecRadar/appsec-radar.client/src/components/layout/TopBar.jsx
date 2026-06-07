import { Globe, Shield, Key, FileText } from 'lucide-react';
import useAppStore from '../../store/useAppStore';

const PAGE_META = {
  swagger: { label: 'Swagger Scanner',   icon: Globe,     desc: 'OpenAPI / Swagger security scan' },
  headers: { label: 'Headers Analyzer',  icon: Shield,    desc: 'HTTP security headers check' },
  jwt:     { label: 'JWT Analyzer',      icon: Key,       desc: 'JWT token decode & audit' },
  report:  { label: 'Security Report',   icon: FileText,  desc: 'Aggregated OWASP findings' },
};

export default function TopBar() {
  const { activeTab } = useAppStore();
  const meta = PAGE_META[activeTab] ?? PAGE_META.swagger;
  const Icon = meta.icon;

  return (
    <header className="h-14 border-b border-border bg-surface flex items-center px-6 shrink-0">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-text-muted">AppSec Radar</span>
        <span className="text-border-strong">/</span>
        <span className="flex items-center gap-1.5 text-text-primary font-medium">
          <Icon size={14} className="text-accent" />
          {meta.label}
        </span>
      </div>
    </header>
  );
}
