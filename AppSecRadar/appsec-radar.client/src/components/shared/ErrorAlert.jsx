import { AlertTriangle } from 'lucide-react';

export default function ErrorAlert({ message }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-[10px] p-3.5 mt-4">
      <AlertTriangle className="shrink-0 mt-0.5 text-red-500" size={16} />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
