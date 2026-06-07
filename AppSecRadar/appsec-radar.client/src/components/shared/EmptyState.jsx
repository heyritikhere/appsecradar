export default function EmptyState({ icon: Icon, title, description, actions }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-4 fade-in-up">
      <div className="w-16 h-16 rounded-2xl bg-subtle flex items-center justify-center">
        <Icon size={28} className="text-text-muted" />
      </div>
      <div className="space-y-1.5 max-w-sm">
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        {description && <p className="text-sm text-text-secondary">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          {actions}
        </div>
      )}
    </div>
  );
}
