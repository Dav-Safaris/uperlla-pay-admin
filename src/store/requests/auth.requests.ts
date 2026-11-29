import type { AppDispatch } from "@/store";
import { baseApi } from "@/store/api/baseApi";
import { sessionEnded } from "@/store/slices/auth.slice";
import type { LoginChallenge, Session } from "@/types/pay.types";

export interface LoginBody {
  email: string;
  password: string;
}

export interface ChangePasswordBody {
  current_password: string;
  new_password: string;
}

const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginChallenge, LoginBody>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    verifyLogin: build.mutation<
      Session,
      { challenge_id: string; code: string }
    >({
      query: (body) => ({ url: "/auth/login/verify", method: "POST", body }),
    }),
    resendCode: build.mutation<LoginChallenge, { challenge_id: string }>({
      query: (body) => ({ url: "/auth/login/resend", method: "POST", body }),
    }),
    changePassword: build.mutation<
      { password_changed: boolean },
      ChangePasswordBody
    >({
      query: (body) => ({ url: "/auth/password", method: "POST", body }),
    }),
    setupAuthenticator: build.mutation<
      { secret: string; otpauth_uri: string },
      void
    >({
      query: () => ({ url: "/auth/authenticator/setup", method: "POST" }),
    }),
    confirmAuthenticator: build.mutation<
      { sign_in_method: string },
      { code: string }
    >({
      query: (body) => ({
        url: "/auth/authenticator/confirm",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Staff"],
    }),
    disableAuthenticator: build.mutation<
      { sign_in_method: string },
      { password: string; code: string }
    >({
      query: (body) => ({
        url: "/auth/authenticator/disable",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Staff"],
    }),
    forgotPassword: build.mutation<{ sent: boolean }, { email: string }>({
      query: (body) => ({ url: "/auth/password/forgot", method: "POST", body }),
    }),
    resetPassword: build.mutation<
      { password_changed: boolean },
      { token: string; new_password: string }
    >({
      query: (body) => ({ url: "/auth/password/reset", method: "POST", body }),
    }),
    logout: build.mutation<{ signed_out: boolean }, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
  }),
});

export const {
  useLoginMutation,
  useVerifyLoginMutation,
  useResendCodeMutation,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useSetupAuthenticatorMutation,
  useConfirmAuthenticatorMutation,
  useDisableAuthenticatorMutation,
} = authApi;

/** Ends the session on the server, then clears it here even if the server is unreachable. */
export const signOut = () => async (dispatch: AppDispatch) => {
  await dispatch(authApi.endpoints.logout.initiate()).catch(() => undefined);
  dispatch(sessionEnded());
  dispatch(baseApi.util.resetApiState());
};
