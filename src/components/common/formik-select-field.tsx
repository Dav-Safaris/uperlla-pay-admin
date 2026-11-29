import { useField } from "formik";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Option {
  value: string;
  label: string;
}

interface FormikSelectFieldProps {
  name: string;
  label: string;
  options: Option[];
  placeholder?: string;
  /** Adds a choice that clears the value. */
  noneLabel?: string;
}

const NONE = "__none__";

export function FormikSelectField({
  name,
  label,
  options,
  placeholder = "Choose",
  noneLabel,
}: FormikSelectFieldProps) {
  const [field, meta, helpers] = useField<string | null>(name);
  const invalid = Boolean(meta.touched && meta.error);
  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Select
        value={field.value || (noneLabel ? NONE : undefined)}
        onValueChange={(value) => {
          void helpers.setValue(value === NONE ? null : value);
          void helpers.setTouched(true, false);
        }}
      >
        <SelectTrigger
          id={name}
          className="w-full"
          aria-invalid={invalid || undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {noneLabel && <SelectItem value={NONE}>{noneLabel}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {invalid && <FieldError>{meta.error}</FieldError>}
    </Field>
  );
}
