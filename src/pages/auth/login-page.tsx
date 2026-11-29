import { Form, Formik } from "formik";
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  type Location,
} from "react-router-dom";

import { AuthPanel } from "@/components/common/auth-panel";
import { FormikInputField } from "@/components/common/formik-input-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { paths } from "@/routes/paths";
import { useAppDispatch } from "@/store/hooks";
import {
  useLoginMutation,
  useResendCodeMutation,
  useVerifyLoginMutation,
} from "@/store/requests/auth.requests";
import { sessionStarted } from "@/store/slices/auth.slice";
import type { LoginChallenge } from "@/types/pay.types";
import {
  codeSchema,
  loginSchema,
  type CodeValues,
  type LoginValues,
} from "@/validation/auth.schema";

export default function LoginPage() {
  const [challenge, setChallenge] = useState<LoginChallenge | null>(null);
  return challenge ? (
    <CodeStep
      challenge={challenge}
      onChallenge={setChallenge}
      onBack={() => setChallenge(null)}
    />
  ) : (
    <PasswordStep onChallenge={setChallenge} />
  );
}

function PasswordStep({
  onChallenge,
}: {
  onChallenge: (challenge: LoginChallenge) => void;
}) {
  const toast = useToast();
  const [login] = useLoginMutation();

  return (
    <AuthPanel title="Sign in" description="Uperlla Pay staff only.">
      <Formik<LoginValues>
        initialValues={{ email: "", password: "" }}
        validationSchema={loginSchema}
        onSubmit={async (values) => {
          try {
            onChallenge(await login(loginSchema.cast(values)).unwrap());
          } catch (error) {
            toast.error(error, "Could not sign in");
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <FieldGroup>
              <FormikInputField
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                autoFocus
              />
              <FormikInputField
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
              />
              <Link
                to={paths.forgotPassword}
                className="-mt-2 self-end text-sm font-medium text-teal-700 hover:underline"
              >
                Forgot password?
              </Link>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                Continue
              </Button>
            </FieldGroup>
          </Form>
        )}
      </Formik>
    </AuthPanel>
  );
}

function CodeStep({
  challenge,
  onChallenge,
  onBack,
}: {
  challenge: LoginChallenge;
  onChallenge: (challenge: LoginChallenge) => void;
  onBack: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const [verify] = useVerifyLoginMutation();
  const [resend, { isLoading: resending }] = useResendCodeMutation();
  const usesApp = challenge.method === "authenticator";
  const waitSeconds = useSecondsUntil(challenge.resend_available_at);
  const from =
    (location.state as { from?: Location } | null)?.from?.pathname ??
    paths.overview;

  return (
    <AuthPanel
      title={usesApp ? "Enter your app code" : "Check your email"}
      description={
        usesApp
          ? "Open your authenticator app and enter the code for Uperlla Pay."
          : `We sent a 6 digit code to ${challenge.email_hint}.`
      }
      footer={
        <button
          type="button"
          onClick={onBack}
          className="font-medium text-teal-700 hover:underline"
        >
          Use a different account
        </button>
      }
    >
      <Formik<CodeValues>
        initialValues={{ code: "" }}
        validationSchema={codeSchema}
        onSubmit={async (values) => {
          try {
            const session = await verify({
              challenge_id: challenge.challenge_id,
              code: values.code.trim(),
            }).unwrap();
            dispatch(sessionStarted(session));
            navigate(
              session.password_change_required ? paths.changePassword : from,
              { replace: true },
            );
          } catch (error) {
            toast.error(error, "Could not check the code");
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <FieldGroup>
              <FormikInputField
                name="code"
                label="Sign-in code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                description={
                  usesApp
                    ? "The code changes every 30 seconds."
                    : "It works once and expires in 10 minutes."
                }
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                Sign in
              </Button>
              {!usesApp && (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  disabled={waitSeconds > 0 || resending}
                  onClick={async () => {
                    try {
                      onChallenge(
                        await resend({
                          challenge_id: challenge.challenge_id,
                        }).unwrap(),
                      );
                      toast.success("A new code is on its way.");
                    } catch (error) {
                      toast.error(error, "Could not send a new code");
                    }
                  }}
                >
                  {resending && <Spinner />}
                  {waitSeconds > 0
                    ? `Send a new code in ${waitSeconds}s`
                    : "Send a new code"}
                </Button>
              )}
            </FieldGroup>
          </Form>
        )}
      </Formik>
    </AuthPanel>
  );
}

/** Counts down to a moment, for the resend button. */
function useSecondsUntil(iso: string | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!iso) return 0;
  return Math.max(0, Math.ceil((Date.parse(iso) - now) / 1000));
}
