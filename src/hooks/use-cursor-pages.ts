import { useState } from "react";

/**
 * Keeps the cursor of each page seen so far, so Previous works with the API's
 * "starting after this item" paging.
 */
export function useCursorPages<Cursor>() {
  const [stack, setStack] = useState<Cursor[]>([]);
  return {
    cursor: stack.at(-1),
    page: stack.length + 1,
    next: (cursor: Cursor) => setStack((current) => [...current, cursor]),
    previous: () => setStack((current) => current.slice(0, -1)),
    reset: () => setStack([]),
  };
}
