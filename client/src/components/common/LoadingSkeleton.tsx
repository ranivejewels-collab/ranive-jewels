export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] w-full bg-ranive-cream" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-1/3 bg-ranive-cream" />
        <div className="h-4 w-3/4 bg-ranive-cream" />
        <div className="h-4 w-1/2 bg-ranive-cream" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
