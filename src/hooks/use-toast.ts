import { notify, type Notify } from "@/lib/toast";

/**
 * Shows toasts from any component.
 *
 * const toast = useToast()
 * toast.success("Tracker 352672109851011 assigned")
 * toast.error(error, "Could not assign the tracker")
 * toast.promise(save(), { loading: 'Saving', success: 'Saved' })
 */
export function useToast(): Notify {
  return notify;
}
