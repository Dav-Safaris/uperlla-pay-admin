import { KeyRoundIcon, MailIcon, SmartphoneIcon } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader, Pill } from "@/components/common/panel";
import { PasswordInput } from "@/components/common/password-input";
import { CopyField } from "@/components/common/secret-dialog";
import { Section } from "@/components/common/section";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { roleLabel } from "@/lib/labels";
import { paths } from "@/routes/paths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  useConfirmAuthenticatorMutation,
  useDisableAuthenticatorMutation,
  useSetupAuthenticatorMutation,
} from "@/store/requests/auth.requests";
import { selectStaff, signInMethodChanged } from "@/store/slices/auth.slice";

export default function SettingsPage() {
  const staff = useAppSelector(selectStaff);
  const usesApp = staff?.sign_in_method === "authenticator";
  const [settingUp, setSettingUp] = useState(false);
  const [turningOff, setTurningOff] = useState(false);

  return (
    <div className="grid max-w-3xl gap-5">
      <PageHeader title="Settings" />

      <Section title="Account">
        <Panel>
          <PanelBody>
            <PanelHeader label="Signed in as" value={staff?.name} />
            <dl className="grid gap-2 border-t px-4 py-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="text-navy-900">{staff?.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Role</dt>
                <dd className="text-navy-900">
                  {staff && roleLabel[staff.role]}
                </dd>
              </div>
            </dl>
            <div className="border-t px-4 py-3">
              <Button variant="outline" size="sm" asChild>
                <Link to={paths.changePassword}>
                  <KeyRoundIcon />
                  Change password
                </Link>
              </Button>
            </div>
          </PanelBody>
        </Panel>
      </Section>

      <Section title="Sign-in codes">
        <Panel>
          <div className="flex items-start gap-3 px-4 py-4">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-navy-100 text-teal-600 [&_svg]:size-4">
              {usesApp ? <SmartphoneIcon /> : <MailIcon />}
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-navy-900">
                  {usesApp ? "Authenticator app" : "Email"}
                </p>
                <Pill tone="teal">In use</Pill>
              </div>
              <p className="text-sm text-muted-foreground">
                {usesApp
                  ? "You enter the code from your authenticator app when you sign in."
                  : `Each sign in emails a code to ${staff?.email}.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t px-4 py-3">
            {usesApp ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTurningOff(true)}
              >
                <MailIcon />
                Switch back to email codes
              </Button>
            ) : (
              <>
                <Button size="sm" onClick={() => setSettingUp(true)}>
                  <SmartphoneIcon />
                  Use an authenticator app
                </Button>
                <span className="text-xs text-muted-foreground">
                  Works without email, and codes change every 30 seconds.
                </span>
              </>
            )}
          </div>
        </Panel>
      </Section>

      {settingUp && <SetupDialog onClose={() => setSettingUp(false)} />}
      {turningOff && <TurnOffDialog onClose={() => setTurningOff(false)} />}
    </div>
  );
}

function SetupDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const dispatch = useAppDispatch();
  const [setup, { data: secret, isLoading: starting }] =
    useSetupAuthenticatorMutation();
  const [confirm, { isLoading: confirming }] =
    useConfirmAuthenticatorMutation();
  const [code, setCode] = useState("");

  const start = async () => {
    try {
      await setup().unwrap();
    } catch (error) {
      toast.error(error, "Could not start the setup");
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await confirm({ code: code.trim() }).unwrap();
      dispatch(signInMethodChanged("authenticator"));
      toast.success("Authenticator app is on. Use it at your next sign in.");
      onClose();
    } catch (error) {
      toast.error(error, "Could not confirm the code");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-navy-900">
            Use an authenticator app
          </DialogTitle>
          <DialogDescription>
            Google Authenticator, Microsoft Authenticator, 1Password and Authy
            all work.
          </DialogDescription>
        </DialogHeader>
        {!secret ? (
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={start} disabled={starting}>
              {starting && <Spinner />}
              Show the QR code
            </Button>
          </DialogFooter>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <ol className="grid gap-1 text-sm text-muted-foreground">
              <li>1. In your app, add an account and scan this code.</li>
              <li>2. Enter the 6 digit code the app shows.</li>
            </ol>
            <div className="flex justify-center rounded-lg border p-4">
              <QRCodeSVG value={secret.otpauth_uri} size={168} />
            </div>
            <CopyField label="Or type this key" value={secret.secret} />
            <Field>
              <FieldLabel htmlFor="authenticator-code">
                Code from the app
              </FieldLabel>
              <Input
                id="authenticator-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
              />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={confirming || !/^\d{6}$/.test(code.trim())}
              >
                {confirming && <Spinner />}
                Turn on
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TurnOffDialog({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const dispatch = useAppDispatch();
  const [disable, { isLoading }] = useDisableAuthenticatorMutation();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await disable({ password, code: code.trim() }).unwrap();
      dispatch(signInMethodChanged("email"));
      toast.success("Sign-in codes now come by email.");
      onClose();
    } catch (error) {
      toast.error(error, "Could not switch back to email codes");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-navy-900">
            Switch back to email codes
          </DialogTitle>
          <DialogDescription>
            Confirm with your password and a code from your app.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="current-password">Password</FieldLabel>
            <PasswordInput
              id="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="app-code">Code from the app</FieldLabel>
            <Input
              id="app-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !password || !/^\d{6}$/.test(code.trim())}
            >
              {isLoading && <Spinner />}
              Switch to email
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
