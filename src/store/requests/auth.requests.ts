import type { AppDispatch } from "@/store";
import { baseApi } from "@/store/api/baseApi";
import { sessionEnded } from "@/store/slices/auth.slice";
import type { Session } from "@/types/pay.types";

export interface LoginBody {
  email: string;
  password: string;
  code: string;
}

export interface ChangePasswordBody {
  current_password: string;
  new_password: string;
}

const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<Session, LoginBody>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    changePassword: build.mutation<
      { password_changed: boolean },
      ChangePasswordBody
    >({
      query: (body) => ({ url: "/auth/password", method: "POST", body }),
    }),
    logout: build.mutation<{ signed_out: boolean }, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
  }),
});

export const { useLoginMutation, useChangePasswordMutation } = authApi;

/** Ends the session on the server, then clears it here even if the server is unreachable. */
export const signOut = () => async (dispatch: AppDispatch) => {
  await dispatch(authApi.endpoints.logout.initiate()).catch(() => undefined);
  dispatch(sessionEnded());
  dispatch(baseApi.util.resetApiState());
};
