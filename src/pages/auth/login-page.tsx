import { Form, Formik } from "formik";
import { useLocation, useNavigate, type Location } from "react-router-dom";

import { AuthPanel } from "@/components/common/auth-panel";
import { FormikInputField } from "@/components/common/formik-input-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { paths } from "@/routes/paths";
import { useAppDispatch } from "@/store/hooks";
import { useLoginMutation } from "@/store/requests/auth.requests";
import { sessionStarted } from "@/store/slices/auth.slice";
import { loginSchema, type LoginValues } from "@/validation/auth.schema";

const initialValues: LoginValues = { email: "", password: "", code: "" };

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const [login] = useLoginMutation();
  const from =
    (location.state as { from?: Location } | null)?.from?.pathname ??
    paths.overview;

  const handleSubmit = async (values: LoginValues) => {
    try {
      const session = await login(loginSchema.cast(values)).unwrap();
      dispatch(sessionStarted(session));
      navigate(session.password_change_required ? paths.changePassword : from, {
        replace: true,
      });
    } catch (error) {
      toast.error(error, "Could not sign in");
    }
  };

  return (
    <AuthPanel title="Sign in" description="Uperlla Pay staff only.">
      <Formik
        initialValues={initialValues}
        validationSchema={loginSchema}
        onSubmit={handleSubmit}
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
              <FormikInputField
                name="code"
                label="Authenticator code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                description="The 6 digit code from your authenticator app."
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                Sign in
              </Button>
            </FieldGroup>
          </Form>
        )}
      </Formik>
    </AuthPanel>
  );
}
