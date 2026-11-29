import { Form, Formik } from "formik";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import * as yup from "yup";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  DataTable,
  EmptyRow,
  LoadingRows,
  Td,
  Th,
} from "@/components/common/data-table";
import { FormSheet } from "@/components/common/form-sheet";
import { FormikInputField } from "@/components/common/formik-input-field";
import { FormikSelectField } from "@/components/common/formik-select-field";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader, Pill } from "@/components/common/panel";
import { RowMenu } from "@/components/common/row-menu";
import { SecretDialog } from "@/components/common/secret-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useErrorToast } from "@/hooks/use-error-toast";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime, formatNumber } from "@/lib/format";
import { roleLabel, roleOptions } from "@/lib/labels";
import { useAppSelector } from "@/store/hooks";
import {
  useCreateStaffMutation,
  useListStaffQuery,
  useResetStaffPasswordMutation,
  useUpdateStaffMutation,
} from "@/store/requests/pay.requests";
import { selectStaff } from "@/store/slices/auth.slice";
import type {
  NewStaffCredentials,
  StaffRole,
  StaffUser,
} from "@/types/pay.types";

const staffSchema = yup.object({
  name: yup
    .string()
    .trim()
    .max(120, "Use 120 characters or fewer")
    .required("Enter their name"),
  email: yup
    .string()
    .trim()
    .email("Enter a valid email")
    .required("Enter their work email"),
  role: yup
    .string()
    .oneOf(["support", "finance", "admin"])
    .required("Choose a role"),
});

type StaffValues = yup.InferType<typeof staffSchema>;

export default function StaffPage() {
  const toast = useToast();
  const me = useAppSelector(selectStaff);
  const { data, isLoading, error } = useListStaffQuery();
  useErrorToast(error, "Could not load staff");
  const [createStaff] = useCreateStaffMutation();
  const [updateStaff] = useUpdateStaffMutation();
  const [adding, setAdding] = useState(false);
  const [resetStaffPassword] = useResetStaffPasswordMutation();
  const [credentials, setCredentials] = useState<{
    result: NewStaffCredentials;
    reset: boolean;
  } | null>(null);
  const [disabling, setDisabling] = useState<StaffUser | null>(null);
  const [resetting, setResetting] = useState<StaffUser | null>(null);

  const update = async (
    user: StaffUser,
    change: { role?: StaffRole; disabled?: boolean },
    done: string,
  ) => {
    try {
      await updateStaff({ id: user.id, ...change }).unwrap();
      toast.success(done);
    } catch (failure) {
      toast.error(failure, "Could not update this staff member");
    }
  };

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Staff"
        actions={
          <Button size="sm" onClick={() => setAdding(true)}>
            <PlusIcon />
            Add staff
          </Button>
        }
      />
      <Panel>
        <PanelBody>
          <PanelHeader
            label="Staff with admin access"
            value={isLoading ? undefined : formatNumber(data?.data.length)}
          />
          <DataTable>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th className="hidden md:table-cell">Last sign in</Th>
                <Th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {isLoading && <LoadingRows columns={4} rows={3} />}
              {data?.data.map((user) => {
                const isMe = user.id === me?.id;
                return (
                  <tr
                    key={user.id}
                    className={user.disabled ? "opacity-60" : undefined}
                  >
                    <Td>
                      <p className="font-medium text-navy-900">
                        {user.name}
                        {isMe && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Pill tone={user.role === "admin" ? "teal" : "navy"}>
                          {roleLabel[user.role]}
                        </Pill>
                        {user.disabled && <Pill tone="red">Disabled</Pill>}
                        {user.sign_in_method === "authenticator" && (
                          <Pill>Authenticator</Pill>
                        )}
                        {!user.disabled && user.must_change_password && (
                          <Pill tone="amber">Invited</Pill>
                        )}
                      </div>
                    </Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                      {formatDateTime(user.last_login_at)}
                    </Td>
                    <Td>
                      {!isMe && (
                        <RowMenu label={user.name}>
                          {roleOptions
                            .filter((option) => option.value !== user.role)
                            .map((option) => (
                              <DropdownMenuItem
                                key={option.value}
                                onSelect={() =>
                                  update(
                                    user,
                                    { role: option.value as StaffRole },
                                    `${user.name} is now ${option.label.toLowerCase()}.`,
                                  )
                                }
                              >
                                Make {option.label.toLowerCase()}
                              </DropdownMenuItem>
                            ))}
                          <DropdownMenuSeparator />
                          {!user.disabled && (
                            <DropdownMenuItem
                              onSelect={() => setResetting(user)}
                            >
                              Reset password
                            </DropdownMenuItem>
                          )}
                          {user.disabled ? (
                            <DropdownMenuItem
                              onSelect={() =>
                                update(
                                  user,
                                  { disabled: false },
                                  `${user.name} can sign in again.`,
                                )
                              }
                            >
                              Enable access
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => setDisabling(user)}
                            >
                              Disable access
                            </DropdownMenuItem>
                          )}
                        </RowMenu>
                      )}
                    </Td>
                  </tr>
                );
              })}
              {!isLoading && data?.data.length === 0 && (
                <EmptyRow columns={4}>No staff yet.</EmptyRow>
              )}
            </tbody>
          </DataTable>
        </PanelBody>
      </Panel>

      <FormSheet
        open={adding}
        onOpenChange={setAdding}
        title="Add staff"
        description="They get a temporary password. Sign-in codes go to their email."
      >
        <Formik<StaffValues>
          initialValues={{ name: "", email: "", role: "support" }}
          validationSchema={staffSchema}
          onSubmit={async (values) => {
            try {
              const result = await createStaff({
                name: values.name.trim(),
                email: values.email.trim().toLowerCase(),
                role: values.role as StaffRole,
              }).unwrap();
              setAdding(false);
              setCredentials({ result, reset: false });
            } catch (failure) {
              toast.error(failure, "Could not add this staff member");
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form noValidate>
              <FieldGroup>
                <FormikInputField
                  name="name"
                  label="Full name"
                  autoComplete="off"
                />
                <FormikInputField
                  name="email"
                  label="Work email"
                  type="email"
                  autoComplete="off"
                />
                <FormikSelectField
                  name="role"
                  label="Role"
                  options={roleOptions}
                />
                <p className="text-xs text-muted-foreground">
                  Support handles payments and customers. Finance reads
                  everything and the audit log. Admins also manage merchants,
                  keys and staff.
                </p>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner />}
                  Add staff
                </Button>
              </FieldGroup>
            </Form>
          )}
        </Formik>
      </FormSheet>

      <SecretDialog
        open={Boolean(credentials)}
        onClose={() => setCredentials(null)}
        title={
          credentials?.reset
            ? `New password for ${credentials.result.staff.name}`
            : `${credentials?.result.staff.name ?? "Staff member"} added`
        }
        description="Share it with them in person or over a secure channel. It is shown only once, and they choose their own password at sign in."
        secrets={
          credentials
            ? [
                {
                  label: "Temporary password",
                  value: credentials.result.temporary_password,
                },
              ]
            : []
        }
      />

      <ConfirmDialog
        open={Boolean(resetting)}
        onOpenChange={(open) => !open && setResetting(null)}
        title={`Reset ${resetting?.name}'s password?`}
        description="They are signed out everywhere and get a temporary password to share with them."
        confirmLabel="Reset password"
        destructive={false}
        onConfirm={async () => {
          if (!resetting) return;
          try {
            const result = await resetStaffPassword(resetting.id).unwrap();
            setCredentials({ result, reset: true });
          } catch (failure) {
            toast.error(failure, "Could not reset the password");
          }
          setResetting(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(disabling)}
        onOpenChange={(open) => !open && setDisabling(null)}
        title={`Disable ${disabling?.name}?`}
        description="They are signed out at once and cannot sign in until enabled again."
        confirmLabel="Disable access"
        onConfirm={async () => {
          if (disabling)
            await update(
              disabling,
              { disabled: true },
              `${disabling.name} can no longer sign in.`,
            );
          setDisabling(null);
        }}
      />
    </div>
  );
}
