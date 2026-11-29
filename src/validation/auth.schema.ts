import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email")
    .required("Enter your email"),
  password: yup.string().required("Enter your password"),
});

export const codeSchema = yup.object({
  code: yup
    .string()
    .trim()
    .matches(/^\d{6}$/, "Enter the 6 digit code")
    .required("Enter the 6 digit code"),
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

export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email")
    .required("Enter your email"),
});

export const resetPasswordSchema = yup.object({
  newPassword: yup
    .string()
    .min(12, "Use at least 12 characters")
    .required("Choose a new password"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword")], "The passwords do not match")
    .required("Type the new password again"),
});

export type ForgotPasswordValues = yup.InferType<typeof forgotPasswordSchema>;
export type ResetPasswordValues = yup.InferType<typeof resetPasswordSchema>;
export type LoginValues = yup.InferType<typeof loginSchema>;
export type CodeValues = yup.InferType<typeof codeSchema>;
export type ChangePasswordValues = yup.InferType<typeof changePasswordSchema>;
