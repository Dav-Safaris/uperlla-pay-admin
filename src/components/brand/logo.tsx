import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "dark" | "light";
  className?: string;
};

// Same as the website. Stand-in wordmark built from the brand board until the official SVG lands.
export function Logo({ tone = "dark", className }: LogoProps) {
  return (
    <span
      aria-label="Uperlla"
      className={cn("relative inline-flex flex-col leading-none", className)}
    >
      <Swoosh className="-mb-1 ml-3 h-2.5 w-16" />
      <span
        className={cn(
          "font-heading text-2xl font-extrabold tracking-tight italic",
          tone === "dark" ? "text-navy-900" : "text-white",
        )}
      >
        Uperlla
      </span>
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-lg bg-navy-900",
        className,
      )}
    >
      <Swoosh className="absolute top-2 h-1.5 w-6" />
      <span className="font-heading text-xl font-extrabold text-white italic">
        U
      </span>
    </span>
  );
}

export function Swoosh({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 10"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="uperlla-swoosh" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--color-teal-600)" />
          <stop offset="1" stopColor="var(--color-teal-400)" />
        </linearGradient>
      </defs>
      <path
        d="M1 9C18 2 40 -1 63 3C44 2 24 4 6 9.5Z"
        fill="url(#uperlla-swoosh)"
      />
    </svg>
  );
}
