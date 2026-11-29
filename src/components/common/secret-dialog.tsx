import { CheckIcon, CopyIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SecretValue {
  label: string;
  value: string;
}

interface SecretDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  secrets: SecretValue[];
  children?: ReactNode;
}

/** Shows values the API returns only once, such as a new API key, with a copy button for each. */
export function SecretDialog({
  open,
  onClose,
  title,
  description,
  secrets,
  children,
}: SecretDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="sm:max-w-lg"
        // Closing by accident would lose the secret, so only the button closes it.
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-navy-900">
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          {children}
          {secrets.map((secret) => (
            <CopyField key={secret.label} {...secret} />
          ))}
        </div>
        <DialogFooter>
          <Button onClick={onClose}>I have saved it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CopyField({ label, value }: SecretValue) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="grid gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2 rounded-lg border bg-navy-50/40 p-2">
        <code className="min-w-0 flex-1 font-mono text-sm break-all text-navy-900">
          {value}
        </code>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Copy ${label.toLowerCase()}`}
          onClick={async () => {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      </div>
    </div>
  );
}
