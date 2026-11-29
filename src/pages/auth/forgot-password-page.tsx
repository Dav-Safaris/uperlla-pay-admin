import { Form, Formik } from "formik";
import { useState } from "react";
import { Link } from "react-router-dom";

import { AuthPanel } from "@/components/common/auth-panel";
import { FormikInputField } from "@/components/common/formik-input-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { paths } from "@/routes/paths";
import { useForgotPasswordMutation } from "@/store/requests/auth.requests";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/validation/auth.schema";

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [forgotPassword] = useForgotPasswordMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const backToSignIn = (
    <Link
      to={paths.login}
      className="font-medium text-teal-700 hover:underline"
    >
      Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <AuthPanel
        title="Check your email"
        description={`If ${sentTo} has an account, a reset link is on its way. It works once and expires in 30 minutes.`}
        footer={backToSignIn}
      >
        <span />
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Forgot password"
      description="We will email you a link to choose a new one."
      footer={backToSignIn}
    >
      <Formik<ForgotPasswordValues>
        initialValues={{ email: "" }}
        validationSchema={forgotPasswordSchema}
        onSubmit={async (values) => {
          const email = values.email.trim();
          try {
            await forgotPassword({ email }).unwrap();
            setSentTo(email);
          } catch (error) {
            toast.error(error, "Could not send the reset link");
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
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Spinner />}
                Send reset link
              </Button>
            </FieldGroup>
          </Form>
        )}
      </Formik>
    </AuthPanel>
  );
}
