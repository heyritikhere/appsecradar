export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 mt-6">
      <div className="h-5 shimmer rounded-lg w-1/3" />
      <div className="h-4 shimmer rounded-lg w-full" />
      <div className="h-4 shimmer rounded-lg w-5/6" />
      <div className="h-4 shimmer rounded-lg w-4/6" />
      <div className="h-24 shimmer rounded-xl w-full mt-4" />
      <div className="h-4 shimmer rounded-lg w-3/4" />
      <div className="h-4 shimmer rounded-lg w-2/3" />
    </div>
  );
}
