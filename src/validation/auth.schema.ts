import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email")
    .required("Enter your email"),
  password: yup.string().required("Enter your password"),
  code: yup
    .string()
    .trim()
    .matches(/^\d{6}$/, "Enter the 6 digit code from your authenticator app")
    .required("Enter the 6 digit code from your authenticator app"),
});

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required("Enter your current password"),
  newPassword: yup
    .string()
    .min(12, "Use at least 12 characters")
    .notOneOf([yup.ref("currentPassword")], "Choose a new password")
    .required("Choose a new password"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword")], "The passwords do not match")
    .required("Type the new password again"),
});

export type LoginValues = yup.InferType<typeof loginSchema>;
export type ChangePasswordValues = yup.InferType<typeof changePasswordSchema>;
