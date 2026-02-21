const ResultsTableSkeleton = () => {
  const rows = Array.from({ length: 8 });

  return (
    <div className="glass-surface rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <div className="h-4 w-4 rounded-full bg-secondary animate-pulse" />
        <div className="h-8 flex-1 rounded-md bg-secondary animate-pulse" />
        <div className="h-4 w-20 rounded-md bg-secondary animate-pulse" />
      </div>

      <div className="px-4 py-3 border-b border-border flex gap-4">
        <div className="h-4 w-10 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-28 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-20 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-16 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-24 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-20 rounded-md bg-secondary/80 animate-pulse" />
        <div className="h-4 w-24 rounded-md bg-secondary/80 animate-pulse" />
      </div>

      <div>
        {rows.map((_, index) => (
          <div
            key={`skeleton-row-${index}`}
            className="px-4 py-4 border-b border-border flex items-center gap-4"
          >
            <div className="h-4 w-4 rounded-sm bg-secondary animate-pulse" />
            <div className="h-4 w-48 rounded-md bg-secondary animate-pulse" />
            <div className="h-4 w-24 rounded-md bg-secondary/80 animate-pulse" />
            <div className="h-4 w-16 rounded-md bg-secondary/80 animate-pulse" />
            <div className="h-4 w-28 rounded-md bg-secondary/80 animate-pulse" />
            <div className="h-4 w-20 rounded-md bg-secondary/80 animate-pulse" />
            <div className="h-4 w-24 rounded-md bg-secondary/80 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsTableSkeleton;
