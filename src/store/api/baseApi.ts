import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { env } from "@/config/env";
import { getErrorCode } from "@/lib/format";
import { notify } from "@/lib/toast";
import type { RootState } from "@/store";
import {
  passwordChangeRequired,
  sessionEnded,
} from "@/store/slices/auth.slice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const state = api.getState() as RootState;
  if (!state.auth.token || !result.error) return result;
  const url = typeof args === "string" ? args : args.url;
  // A 401 with a token means the session ended. A failed sign in is only a typo.
  if (result.error.status === 401 && !url.startsWith("/auth/login")) {
    api.dispatch(sessionEnded());
    api.dispatch(baseApi.util.resetApiState());
    notify.warning("Your session ended. Sign in again.", {
      id: "session-ended",
    });
  }
  if (getErrorCode(result.error) === "password_change_required") {
    api.dispatch(passwordChangeRequired());
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Overview", "Payment", "Merchant", "Staff", "Audit"],
  endpoints: () => ({}),
});
