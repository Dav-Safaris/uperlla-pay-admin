import { useField } from "formik";
import type { ComponentProps } from "react";

import { PasswordInput } from "@/components/common/password-input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FormikInputFieldProps extends Omit<
  ComponentProps<typeof Input>,
  "name"
> {
  name: string;
  label: string;
  description?: string;
}

export function FormikInputField({
  name,
  label,
  description,
  id,
  ...props
}: FormikInputFieldProps) {
  const [field, meta] = useField(name);
  const inputId = id ?? name;
  const invalid = Boolean(meta.touched && meta.error);

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      {props.type === "password" ? (
        <PasswordInput
          id={inputId}
          aria-invalid={invalid || undefined}
          {...field}
          {...props}
        />
      ) : (
        <Input
          id={inputId}
          aria-invalid={invalid || undefined}
          {...field}
          {...props}
        />
      )}
      {description && !invalid && (
        <FieldDescription>{description}</FieldDescription>
      )}
      {invalid && <FieldError>{meta.error}</FieldError>}
    </Field>
  );
}
