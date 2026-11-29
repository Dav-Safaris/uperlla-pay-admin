import { Form, Formik } from "formik";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { AuthPanel } from "@/components/common/auth-panel";
import { FormikInputField } from "@/components/common/formik-input-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { paths } from "@/routes/paths";
import { useResetPasswordMutation } from "@/store/requests/auth.requests";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/validation/auth.schema";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();
  const toast = useToast();
  const [resetPassword] = useResetPasswordMutation();
  const askAgain = (
    <Link
      to={paths.forgotPassword}
      className="font-medium text-teal-700 hover:underline"
    >
      Ask for a new link
    </Link>
  );

  if (!token) {
    return (
      <AuthPanel
        title="Link not valid"
        description="This reset link is incomplete. Open the link from the email again."
        footer={askAgain}
      >
        <span />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Choose a new password"
      description="You will sign in with it and a code, as usual."
      footer={askAgain}
    >
      <Formik<ResetPasswordValues>
        initialValues={{ newPassword: "", confirmPassword: "" }}
        validationSchema={resetPasswordSchema}
        onSubmit={async (values) => {
          try {
            await resetPassword({
              token,
              new_password: values.newPassword,
            }).unwrap();
            toast.success("Password changed. Sign in with your new password.");
            navigate(paths.login, { replace: true });
          } catch (error) {
            toast.error(error, "Could not change your password");
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <FieldGroup>
              <FormikInputField
                name="newPassword"
                label="New password"
                type="password"
                autoComplete="new-password"
                autoFocus
                description="At least 12 characters. A short phrase works well."
              />
              <FormikInputField
                name="confirmPassword"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                Save password
              </Button>
            </FieldGroup>
          </Form>
        )}
      </Formik>
    </AuthPanel>
  );
}
