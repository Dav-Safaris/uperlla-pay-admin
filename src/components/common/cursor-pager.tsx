import { Button } from "@/components/ui/button";

interface CursorPagerProps {
  page: number;
  hasMore: boolean;
  onNext: () => void;
  onPrevious: () => void;
}

export function CursorPager({
  page,
  hasMore,
  onNext,
  onPrevious,
}: CursorPagerProps) {
  if (page === 1 && !hasMore) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
      <span>Page {page}</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={onPrevious}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasMore}
          onClick={onNext}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
