import { Form, Formik } from "formik";
import { Link, useNavigate } from "react-router-dom";

import { AuthPanel } from "@/components/common/auth-panel";
import { FormikInputField } from "@/components/common/formik-input-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { paths } from "@/routes/paths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  signOut,
  useChangePasswordMutation,
} from "@/store/requests/auth.requests";
import {
  passwordChanged,
  selectMustChangePassword,
} from "@/store/slices/auth.slice";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/validation/auth.schema";

const initialValues: ChangePasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const mustChange = useAppSelector(selectMustChangePassword);
  const [changePassword] = useChangePasswordMutation();

  const handleSubmit = async (values: ChangePasswordValues) => {
    try {
      await changePassword({
        current_password: values.currentPassword,
        new_password: values.newPassword,
      }).unwrap();
      dispatch(passwordChanged());
      toast.success("Password changed. Other sessions were signed out.");
      navigate(paths.overview, { replace: true });
    } catch (error) {
      toast.error(error, "Could not change your password");
    }
  };

  return (
    <AuthPanel
      title={mustChange ? "Choose your password" : "Change password"}
      description={
        mustChange
          ? "Replace your temporary password to continue."
          : "Other sessions are signed out when you change it."
      }
      footer={
        mustChange ? (
          <button
            type="button"
            onClick={() => dispatch(signOut())}
            className="font-medium text-teal-700 hover:underline"
          >
            Sign out instead
          </button>
        ) : (
          <Link
            to={paths.overview}
            className="font-medium text-teal-700 hover:underline"
          >
            Back to overview
          </Link>
        )
      }
    >
      <Formik
        initialValues={initialValues}
        validationSchema={changePasswordSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <FieldGroup>
              <FormikInputField
                name="currentPassword"
                label={mustChange ? "Temporary password" : "Current password"}
                type="password"
                autoComplete="current-password"
                autoFocus
              />
              <FormikInputField
                name="newPassword"
                label="New password"
                type="password"
                autoComplete="new-password"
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
