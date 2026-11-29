import { toast as sonner, type ExternalToast } from "sonner";

import { getErrorMessage } from "@/lib/format";

interface PromiseMessages<T> {
  loading: string;
  success: string | ((data: T) => string);
  /** Used when the error carries no message of its own. */
  error?: string;
}

/** The app's toast API. Use useToast() in components and notify elsewhere. */
export const notify = {
  success: (message: string, options?: ExternalToast) =>
    sonner.success(message, options),
  info: (message: string, options?: ExternalToast) =>
    sonner.info(message, options),
  warning: (message: string, options?: ExternalToast) =>
    sonner.warning(message, options),
  /** Accepts a message or any caught error, including RTK Query errors. */
  error: (
    error: unknown,
    fallback = "Something went wrong",
    options?: ExternalToast,
  ) =>
    sonner.error(
      typeof error === "string" ? error : getErrorMessage(error, fallback),
      options,
    ),
  promise: <T>(
    promise: Promise<T>,
    { loading, success, error }: PromiseMessages<T>,
  ) => {
    sonner.promise(promise, {
      loading,
      success,
      error: (err: unknown) => getErrorMessage(err, error),
    });
  },
  dismiss: (id?: string | number) => sonner.dismiss(id),
};

export type Notify = typeof notify;
