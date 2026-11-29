import { useEffect } from "react";

import { notify } from "@/lib/toast";

/** Toasts once when a query fails, so a failed list never reads as an empty one. */
export function useErrorToast(error: unknown, fallback: string) {
  useEffect(() => {
    if (!error) return;
    // A 401 already ends the session with its own toast.
    if ((error as { status?: unknown }).status === 401) return;
    notify.error(error, fallback, { id: fallback });
  }, [error, fallback]);
}
