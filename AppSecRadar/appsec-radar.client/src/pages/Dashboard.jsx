import { Globe, Shield, Key, FileText } from 'lucide-react';
import useAppStore from '../store/useAppStore';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import SwaggerScanner from '../components/SwaggerScanner/SwaggerScanner';
import HeadersAnalyzer from '../components/HeadersAnalyzer/HeadersAnalyzer';
import JwtAnalyzer from '../components/JwtAnalyzer/JwtAnalyzer';
import OWASPReport from '../components/OWASPReport/OWASPReport';

const MOBILE_TABS = [
  { id: 'swagger', label: 'Swagger', icon: Globe },
  { id: 'headers', label: 'Headers', icon: Shield },
  { id: 'jwt',     label: 'JWT',     icon: Key },
  { id: 'report',  label: 'Report',  icon: FileText },
];

const COMPONENTS = {
  swagger: SwaggerScanner,
  headers: HeadersAnalyzer,
  jwt:     JwtAnalyzer,
  report:  OWASPReport,
};

export default function Dashboard() {
  const { activeTab, setActiveTab } = useAppStore();
  const ActiveComponent = COMPONENTS[activeTab];

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-[260px] min-h-screen">
        <TopBar />

        <main className="flex-1 px-6 py-6 md:px-8 md:py-8 max-w-4xl w-full mx-auto pb-24 lg:pb-8">
          <div className="fade-in-up">
            <ActiveComponent />
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-30">
        <div className="flex">
          {MOBILE_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                  active ? 'text-accent' : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
